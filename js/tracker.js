// Gửi từng khung camera đi nhận diện, mỗi lúc chỉ một khung. Ưu tiên luồng phụ để hạt không khựng.
export class Tracker {
  constructor() { this.ready = {}; this.kind = {}; this.failed = ''; this.busy = false; this.times = { face: [], hand: [] }; this.where = 'luồng phụ'; this.onFace = this.onHands = () => {}; }
  start() {
    if (this.on) return; this.on = true;
    const usable = typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined' && typeof createImageBitmap !== 'undefined'; if (!usable) return this.local();
    try { this.w = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' }); } catch { return this.local(); }
    this.arm();
    this.w.onmessage = ({ data }) => data.ready ? this.mark(data.ready, data.kind) : data.failed ? this.local(data.failed) : this.done(data); this.w.onerror = e => this.local(e.message);
  }
  // Tải trước các file vào bộ nhớ đệm mà chưa khởi động. Trình duyệt không hỗ trợ (Safari) thì khởi động luôn như cũ
  fetchAhead() {
    if (this.on) return; const link = () => document.createElement('link'); if (!link().relList?.supports?.('prefetch')) return this.start();
    for (const f of ['vision_bundle.mjs', 'vision_wasm_module_internal.js', 'vision_wasm_module_internal.wasm', 'face_landmarker.task', 'gesture_recognizer.task']) document.head.append(Object.assign(link(), { rel: 'prefetch', href: new URL('../vendor/mediapipe/' + f, import.meta.url).href }));
  }
  // Bộ nhận diện nặng khoảng 23 MB, mạng điện thoại có khi tải hơn một phút. Chỉ nạp lại khi 2 phút liền không xong thêm phần nào,
  // chứ không hủy giữa chừng lúc đang tải (hủy là mất phần đã tải, lần sau lại tải từ đầu)
  arm() { clearTimeout(this.dog); if (this.ready.hand || this.failed || !this.w) return; this.dog = setTimeout(() => { if (!this.ready.hand && !this.failed && (this.tries = (this.tries || 0) + 1) < 3) { this.w?.terminate(); this.on = false; this.ready = {}; this.busy = false; this.start(); } }, 120000); }
  async local() { // luồng phụ không chạy được trên máy này
    if (this.where === 'luồng chính') return; this.where = 'luồng chính'; clearTimeout(this.dog); this.w?.terminate(); this.w = null; this.ready = {}; this.busy = false;
    try { const { createDetector } = await import('./detector.js'); const d = await createDetector(false, (a, b) => this.mark(a, b)); this.run = d.run; this.setFaces = d.faces; await d.all; } catch (e) { this.failed = String(e?.message || e); }
  }
  faces(n) { if (n === this.most) return; this.most = n; if (this.w) this.w.postMessage({ faces: n }); else this.setFaces?.(n); }
  mark(what, kind) { this.ready[what] = true; this.kind[what] = kind; this.arm(); if (what === 'face' && this.most > 1) { const n = this.most; this.most = 1; this.faces(n); } }
  done(r) { this.busy = false; if (r.error) { this.error = r.error; return; } const l = this.times[r.what]; l.push(r.ms); if (l.length > 60) l.shift(); r.what === 'face' ? this.onFace(r.faces) : this.onHands(r.hands); }
  ms(what) { const l = [...this.times[what]].sort((a, b) => a - b); return l.length ? Math.round(l[l.length >> 1]) : null; }
  canSend(video) {
    if (this.busy || video.readyState < 2 || !video.videoWidth) return false;
    const frame = video.getVideoPlaybackQuality?.().totalVideoFrames || video.currentTime;
    if (video.srcObject === this.source && frame === this.frame) return false;
    // Giới hạn nhận diện trên luồng chính để còn thời gian vẽ giữa hai lần nhận diện.
    return performance.now() - (this.sentAt ?? -100) >= (this.w ? 28 : 65);
  }
  // Camera quay nét để chụp ảnh đẹp, còn nhận diện chỉ cần bản thu nhỏ (cạnh dài 640) nên không chậm đi
  small(video) {
    const k = 640 / Math.max(video.videoWidth, video.videoHeight), w = Math.round(video.videoWidth * k), h = Math.round(video.videoHeight * k);
    if (k < 1) try {
      const c = this.mini ||= new OffscreenCanvas(w, h), x = this.miniX ||= c.getContext('2d', { alpha: false });
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      x.drawImage(video, 0, 0, w, h); return c.transferToImageBitmap();
    } catch { /* máy cũ thì gửi nguyên cỡ */ }
    return createImageBitmap(video);
  }
  async send(what, video) {
    if (!this.ready[what] || !this.canSend(video)) return false;
    this.source = video.srcObject;
    this.frame = video.getVideoPlaybackQuality?.().totalVideoFrames || video.currentTime;
    this.sentAt = performance.now();
    this.busy = true;
    if (!this.w) { if (!this.run) { this.busy = false; return false; } try { this.done({ what, ...this.run(what, video) }); } catch (e) { this.done({ what, error: String(e) }); } return true; }
    try { const image = await this.small(video); if (this.w) this.w.postMessage({ what, image }, [image]); else { image.close(); this.busy = false; } } catch { this.busy = false; }
    return true;
  }
}
