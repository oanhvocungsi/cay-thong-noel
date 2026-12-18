// Nạp và chạy bộ nhận diện của MediaPipe. Dùng được cả trong luồng phụ lẫn luồng chính.
// Khóa bản 0.10.35: từ bản 1.0 thư viện gửi số liệu sử dụng về Google.
const HERE = new URL('../vendor/mediapipe/', import.meta.url).href, LIB = HERE.slice(0, -1); // đặt sẵn trong trang, xem vendor/mediapipe/NGUON.txt

export async function createDetector(inWorker, onReady) {
  const { FilesetResolver, GestureRecognizer, FaceLandmarker } = await import(HERE + 'vision_bundle.mjs'), files = await FilesetResolver.forVisionTasks(LIB, inWorker);
  const load = async (Task, modelAssetPath, opts) => {
    for (const delegate of ['GPU', 'CPU']) try {
      if (inWorker) self.ModuleFactory = (await import(files.wasmLoaderPath)).default; // thư viện xóa biến này sau mỗi lần nạp, không đặt lại thì bộ thứ hai báo lỗi
      const task = await Task.createFromOptions(files, { baseOptions: { modelAssetPath, delegate }, runningMode: 'VIDEO', ...opts }); task.kind = delegate; return task;
    } catch (e) { if (delegate === 'CPU') throw e; }
  };
  const tools = {}, pt = p => ({ x: p.x, y: p.y, z: p.z });
  const run = (what, image) => {
    const t = performance.now();
    if (what === 'face') { const all = tools.face.detectForVideo(image, t).faceLandmarks, f = all[0]; return { count: all.length, face: f ? { top: pt(f[10]), chin: pt(f[152]), a: pt(f[234]), b: pt(f[454]), lip: pt(f[0]), low: pt(f[17]) } : null, ms: performance.now() - t }; }
    const r = tools.hand.recognizeForVideo(image, t);
    return { hands: r.landmarks.map((lm, i) => ({ lm: lm.map(pt), label: r.gestures[i]?.[0]?.categoryName, score: r.gestures[i]?.[0]?.score || 0 })), ms: performance.now() - t };
  };
  const blank = inWorker ? new OffscreenCanvas(64, 64) : Object.assign(document.createElement('canvas'), { width: 64, height: 64 }); blank.getContext('2d').fillRect(0, 0, 64, 64);
  const prep = async (what, ...a) => { tools[what] = await load(...a); run(what, blank); onReady(what, tools[what].kind); }; // chạy nháp một lần vì lần đầu luôn chậm
  const all = (async () => {
  await prep('face', FaceLandmarker, HERE + 'face_landmarker.task', { numFaces: 1 });
  await prep('hand', GestureRecognizer, HERE + 'gesture_recognizer.task', { numHands: 2, minHandDetectionConfidence: 0.45, minHandPresenceConfidence: 0.45, minTrackingConfidence: 0.45 });
  })();
  return { run, all, faces: n => tools.face?.setOptions({ numFaces: n }) }; // tìm hai mặt tốn máy hơn nên chỉ bật khi chơi trò rủ người chụp chung
}
