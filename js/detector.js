// Nạp và chạy bộ nhận diện của MediaPipe. Dùng được cả trong luồng phụ lẫn luồng chính.
// Khóa bản 0.10.35: từ bản 1.0 thư viện gửi số liệu sử dụng về Google.
const HERE = new URL('../vendor/mediapipe/', import.meta.url).href, LIB = HERE.slice(0, -1); // đặt sẵn trong trang, xem vendor/mediapipe/NGUON.txt

const SAFARI = /AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium/.test(navigator.userAgent); // gồm mọi trình duyệt trên iPhone, iPad

// only: 'face' hoặc 'hand' thì chỉ nạp bộ đó, bỏ trống thì nạp cả hai
export async function createDetector(inWorker, onReady, only) {
  const { FilesetResolver, GestureRecognizer, FaceLandmarker } = await import(HERE + 'vision_bundle.mjs'), files = await FilesetResolver.forVisionTasks(LIB, inWorker);
  const load = async (Task, modelAssetPath, opts) => {
    // Khởi động GPU cho hai mô hình cùng lúc với WebGL dễ làm đứng khung hình đầu tiên. Safari thì luôn thử CPU trước vì bản GPU trên iPhone hay trả kết quả sai.
    const order = SAFARI || inWorker && navigator.hardwareConcurrency >= 6 ? ['CPU', 'GPU'] : ['GPU', 'CPU'];
    for (const delegate of order) try {
      if (inWorker) self.ModuleFactory = (await import(files.wasmLoaderPath)).default; // thư viện xóa biến này sau mỗi lần nạp, không đặt lại thì bộ thứ hai báo lỗi
      const task = await Task.createFromOptions(files, { baseOptions: { modelAssetPath, delegate }, runningMode: 'VIDEO', ...inWorker && { canvas: new OffscreenCanvas(1, 1) } /* Chrome trên iPhone: thư viện tưởng không có OffscreenCanvas rồi báo lỗi */, ...opts }); task.kind = delegate; return task;
    } catch (e) {
      if (delegate === order[order.length - 1]) throw e;
    }
  };
  const tools = {}, pt = p => ({ x: p.x, y: p.y, z: p.z });
  const run = (what, image) => {
    const t = performance.now();
    if (what === 'face') { const r = tools.face.detectForVideo(image, t), like = (i, n) => r.faceBlendshapes?.[i]?.categories.find(c => c.categoryName === n)?.score || 0; return { faces: r.faceLandmarks.map((f, i) => ({ top: pt(f[10]), chin: pt(f[152]), a: pt(f[234]), b: pt(f[454]), lip: pt(f[0]), low: pt(f[17]), nose: pt(f[1]), e1: pt(f[33]), e2: pt(f[263]), smile: Math.min(1, (like(i, 'mouthSmileLeft') + like(i, 'mouthSmileRight')) / 2 + like(i, 'jawOpen') * 0.12) })), ms: performance.now() - t }; }
    const r = tools.hand.recognizeForVideo(image, t);
    return { hands: r.landmarks.map((lm, i) => ({ lm: lm.map(pt), label: r.gestures[i]?.[0]?.categoryName, score: r.gestures[i]?.[0]?.score || 0 })), ms: performance.now() - t };
  };
  const blank = inWorker ? new OffscreenCanvas(64, 64) : Object.assign(document.createElement('canvas'), { width: 64, height: 64 }); blank.getContext('2d').fillRect(0, 0, 64, 64);
  const prep = async (what, ...a) => { tools[what] = await load(...a); run(what, blank); onReady(what, tools[what].kind); }; // chạy nháp một lần vì lần đầu luôn chậm
  const all = (async () => {
  if (only !== 'hand') await prep('face', FaceLandmarker, HERE + 'face_landmarker.task', { numFaces: 1, outputFaceBlendshapes: true });
  if (only !== 'face') await prep('hand', GestureRecognizer, HERE + 'gesture_recognizer.task', { numHands: 2, minHandDetectionConfidence: 0.45, minHandPresenceConfidence: 0.45, minTrackingConfidence: 0.45 });
  })();
  return { run, all, most: (what, n) => tools[what]?.setOptions(what === 'face' ? { numFaces: n } : { numHands: n }) };
}
