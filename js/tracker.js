import { NHE } from './nhe.js';
// Gửi từng khung camera đi nhận diện. Mặt và tay chạy trên hai luồng phụ riêng nên không phải chờ nhau, mỗi luồng mỗi lúc một khung.
// Máy không chạy được luồng phụ thì cả hai chạy lần lượt trên luồng chính.
// Máy bỏ sót mặt nhỏ (người đứng xa, đứng sau): thấy chưa đủ người thì xen kẽ soi phóng to nửa trái, nửa phải quanh tầm mặt cy (0..1).
// vis: bề ngang phần camera thấy được trên màn hình (điện thoại dọc chỉ hiện khúc giữa)
export const tiles = (enough, cy, vis = 1) => { const w = Math.max(0.4, vis * 0.55), y = Math.max(0, Math.min(1 - w, cy - w * 0.45)), x = (1 - vis) / 2; return [{ x: 0, y: 0, w: 1, h: 1 }, ...enough ? [] : [{ x, y, w, h: w }, { x: 1 - x - w, y, w, h: w }]]; };
// Số khung camera đã qua, để không nhận diện lại đúng khung cũ. Safari có khi đứng im một trong hai số nên ghép cả hai
const khung = v => `${v.getVideoPlaybackQuality?.().totalVideoFrames}/${v.currentTime}`;
export class Tracker {
  constructor() { this.views = tiles(true, 0); this.turn = 0; this.max = { face: 1, hand: 2 }; this.ready = {}; this.kind = {}; this.failed = ''; this.busy = {}; this.frame = {}; this.source = {}; this.sentAt = {}; this.times = { face: [], hand: [] }; this.where = 'luồng phụ'; this.onFace = this.onHands = () => {}; }
  start() {
    if (this.on) return; this.on = true;
    const usable = typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined' && typeof createImageBitmap !== 'undefined'; if (!usable) return this.local();
    this.w = {}; this.arm(); this.open('face');
  }
  // Bộ tay chỉ mở sau khi bộ mặt xong, vì khởi động hai bộ cùng lúc dễ làm đứng hình
  open(what) {
    let w; try { w = this.w[what] = new Worker(new URL('./worker.js', import.meta.url), { type: 'module', name: what }); } catch { return this.local(); }
    w.onmessage = ({ data }) => { if (this.w?.[what] !== w) return; if (data.ready) { this.mark(what, data.kind); if (what === 'face') this.open('hand'); } else data.failed ? this.local(data.failed) : this.done(data); }; w.onerror = e => { if (this.w?.[what] === w) this.local(e.message); };
  }
  close() { for (const w of Object.values(this.w || {})) w.terminate(); this.w = null; this.ready = {}; this.busy = {}; }
  // Tải trước các file vào bộ nhớ đệm mà chưa khởi động. Trình duyệt không hỗ trợ (Safari) thì khởi động luôn như cũ
  fetchAhead() {
    if (NHE) { this.taiTruoc ||= ['vision_wasm_module_internal.wasm', 'face_landmarker.task', 'gesture_recognizer.task'].map(f => fetch(new URL('../vendor/mediapipe/' + f, import.meta.url).href).then(r => r.blob()).catch(() => {})); return; } // chỉ tải sẵn, để tới màn nhập tên mới khởi động kẻo đứng màn dọa
    if (this.on) return; const link = () => document.createElement('link'); if (!link().relList?.supports?.('prefetch')) return this.start();
    for (const f of ['vision_bundle.mjs', 'vision_wasm_module_internal.js', 'vision_wasm_module_internal.wasm', 'face_landmarker.task', 'gesture_recognizer.task']) document.head.append(Object.assign(link(), { rel: 'prefetch', href: new URL('../vendor/mediapipe/' + f, import.meta.url).href }));
  }
  // Bộ nhận diện nặng khoảng 23 MB, mạng điện thoại có khi tải hơn một phút. Chỉ nạp lại khi 2 phút liền không xong thêm phần nào,
  // chứ không hủy giữa chừng lúc đang tải (hủy là mất phần đã tải, lần sau lại tải từ đầu)
  arm() { clearTimeout(this.dog); if (this.ready.hand || this.failed || !this.w) return; this.dog = setTimeout(() => { if (!this.ready.hand && !this.failed && (this.tries = (this.tries || 0) + 1) < 3) { this.close(); this.on = false; this.start(); } }, 120000); }
  async local() { // luồng phụ không chạy được trên máy này
    if (this.where === 'luồng chính') return; this.where = 'luồng chính'; clearTimeout(this.dog); this.close();
    try { const { createDetector } = await import('./detector.js'); const d = await createDetector(false, (a, b) => this.mark(a, b)); this.run = d.run; this.setMost = d.most; await d.all; } catch (e) { this.failed = String(e?.message || e); }
  }
  faces(n) { this.most('face', n); }
  hands(n) { this.most('hand', n); }
  most(what, n, again) { if (n === this.max[what] && !again) return; this.max[what] = n; if (this.w) this.w[what]?.postMessage({ what, most: n }); else this.setMost?.(what, n); }
  mark(what, kind) { this.ready[what] = true; this.kind[what] = kind; this.arm(); this.most(what, this.max[what], true); }
  done(r) { this.busy[r.what] = false; if (r.error) { this.error = r.error; return; } const l = this.times[r.what]; l.push(this.vuaXong = r.ms); if (r.hands?.length) this.thayTay = performance.now(); if (l.length > 60) l.shift(); r.what === 'face' ? this.onFace(r.faces.map(f => this.whole(f, r.view)), r.view) : this.onHands(r.hands); }
  // Điểm trên phần phóng to đổi về tọa độ cả khung hình
  whole(f, v) { return !v || v.w === 1 ? f : Object.fromEntries(Object.entries(f).map(([k, p]) => [k, p?.x == null ? p : { x: v.x + p.x * v.w, y: v.y + p.y * v.h, z: p.z * v.w }])); }
  ms(what) { const l = [...this.times[what]].sort((a, b) => a - b); return l.length ? Math.round(l[l.length >> 1]) : null; }
  canSend(what, video) {
    if (!this.ready[what] || this.busy[what] || video.readyState < 2 || !video.videoWidth) return false;
    const frame = khung(video);
    if (video.srcObject === this.source[what] && frame === this.frame[what]) return false;
    // Mặt chỉ cần 15 lần mỗi giây, chừa sức máy cho tay. Trên luồng chính thì giãn ra để còn thời gian vẽ giữa hai lần nhận diện.
    return performance.now() - (this.w ? this.sentAt[what] ?? -100 : Math.max(-100, ...Object.values(this.sentAt))) >= (NHE ? Math.min(1500, Math.max(this.w ? 100 : 150, this.w ? 1.6 * (this.times[what].at(-1) || 0) : (performance.now() - (this.thayTay ?? -1e4) < 1500 ? 1.7 /* đang có tay trước camera: quét dồn cho kịp cú vuốt */ : 3.5) * (this.vuaXong || 0))) /* máy yếu: trên luồng chính mỗi lần nhận diện là hình đứng lại, nên chừa khoảng 70% thời gian để vẽ. Nghỉ theo lần vừa xong, chung cho mặt và tay: tính riêng thì mặt nhẹ hơn cứ chen trước, tay không bao giờ tới lượt */ : !this.w ? 65 : what === 'face' ? 62 : 28);
  }
  // Camera quay nét để chụp ảnh đẹp, còn nhận diện chỉ cần bản thu nhỏ (cạnh dài 640) nên không chậm đi
  small(video, v = this.views[0]) {
    const W = video.videoWidth, H = video.videoHeight, k = Math.min(1, (NHE ? 400 : 640) / Math.max(W, H)), w = Math.round(W * k), h = Math.round(H * k);
    if (k < 1 || v.w < 1) try {
      const c = this.mini ||= new OffscreenCanvas(w, h), x = this.miniX ||= c.getContext('2d', { alpha: false });
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      x.drawImage(video, v.x * W, v.y * H, v.w * W, v.h * H, 0, 0, w, h); return c.transferToImageBitmap();
    } catch { /* máy cũ thì gửi nguyên cỡ */ }
    return createImageBitmap(video, v.x * W, v.y * H, v.w * W, v.h * H);
  }
  // Máy yếu chạy nhận diện trên luồng chính: đưa ảnh 400 điểm thay cho cả khung camera
  nho(video, v) {
    const W = video.videoWidth, H = video.videoHeight, k = Math.min(1, 400 / Math.max(W, H)), c = this.be ||= document.createElement('canvas'), x = this.beX ||= c.getContext('2d', { alpha: false }), w = Math.round(W * k), h = Math.round(H * k);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    x.drawImage(video, v.x * W, v.y * H, v.w * W, v.h * H, 0, 0, w, h); return c;
  }
  async send(what, video) {
    if (!this.canSend(what, video)) return false;
    this.source[what] = video.srcObject;
    this.frame[what] = khung(video);
    this.sentAt[what] = performance.now();
    this.busy[what] = true; const view = what === 'face' ? this.views[this.turn++ % this.views.length] : this.views[0];
    if (!this.w) { if (!this.run) { this.busy[what] = false; return false; } try { const part = NHE ? this.nho(video, view) : view.w < 1 && await this.small(video, view); this.done({ what, view, ...this.run(what, part || video) }); part?.close?.(); } catch (e) { this.done({ what, error: String(e) }); } return true; }
    try { const image = await this.small(video, view); if (this.w?.[what]) this.w[what].postMessage({ what, image, view }, [image]); else { image.close(); this.busy[what] = false; } } catch { this.busy[what] = false; }
    return true;
  }
}
