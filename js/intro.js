import { quality } from './quality.js';
import { Aurora } from './aurora.js';
// Cảnh 0: làng tuyết lên đèn, video người chạy, vỡ thành hạt rồi thành tuyết trên làng
import { dot, cl, eio } from './shapes.js';
import { Village } from './village.js';
import P from './runner-points.js';
const BURST = 4, TOWN = 5.2; // giây trong clip đã cắt: tiếng chuông làm vỡ, và nốt chuông cuối
const DARK = 0.75, STEP = 0.17, REST = 0.75; // sau video: làng tối một lúc, rồi mỗi nhà cách nhau 0,17 giây bật đèn, ngắm một chút rồi mới hỏi tên
const FL = Array.from({ length: 70 }, () => [Math.random(), Math.random(), 0.6 + Math.random() * 1.2, Math.random() * 6.28]);

export class Intro {
  constructor(movie, canvas, back, onForm, onLamp = () => {}) {
    Object.assign(this, { movie, canvas, back, onForm, onLamp, mode: 'wait', clock: 0, town: 0, last: -1, veil: 0.5 }); this.x = canvas.getContext('2d'); this.v = back.getContext('2d');
    movie.onerror = () => { if (this.mode === 'play') this.jump(); }; movie.onended = () => this.street();
  }
  resize(w, h, d) {
    this.w = w; this.h = h; this.d = d;
    this.pending = this.village = this.aurora = null;
  }
  // Vẽ từng nhà khi rảnh. Đổi cỡ màn hoặc bỏ qua sẽ kết thúc lượt chuẩn bị này.
  warm(schedule, done = () => {}) {
    if (this.village || this.pending) return done();
    const village = this.pending = new Village(this.w, this.h, this.d, { progressive: true });
    const next = () => {
      if (this.pending !== village) return done();
      village.prepare(true) ? done() : schedule(next);
    };
    schedule(next);
  }
  prepare() {
    if (this.village) return;
    const { w, h, d } = this;
    for (const c of [this.canvas, this.back]) {
      c.width = Math.floor(w * d); c.height = Math.floor(h * d);
      c.getContext('2d').setTransform(d, 0, 0, d, 0, 0);
    }
    this.village = this.pending || new Village(w, h, d);
    this.village.prepare();
    this.pending = null;
  }
  release() {
    this.pending = this.village = this.aurora = null;
    this.canvas.width = this.back.width = 1;
  }
  play() { this.mode = 'play'; this.clock = 0; this.movie.style.opacity = 1; this.movie.volume = 0.8; this.movie.play().catch(() => { if (this.mode === 'play') this.jump(); }); }
  jump() { this.movie.pause(); this.movie.style.opacity = 0; this.clock = 9; this.town = 99; this.form(); } // bỏ qua, hoặc máy không phát được video
  street() { if (this.mode !== 'play') return; this.mode = 'town'; this.town = 0; this.last = -1; } // hiện làng, đèn sáng dần từ nhà gần về cuối phố
  form() { if (this.mode === 'form') return; this.mode = 'form'; this.movie.style.opacity = 0; this.onForm(); }
  snow(t, a) {
    const { x, w, h } = this;
    for (let i = 0, n = quality.count(FL.length); i < n; i++) {
      const [p, c, s, ph] = FL[i];
      dot(x, ((p + Math.sin(t * 0.5 + ph) * 0.03 + 1) % 1) * w, ((c + t * 0.045 * s) % 1) * h, s * 2.4, [255, 246, 250], a);
    }
    x.globalAlpha = 1;
  }
  // Không còn nút Bỏ qua, nên mạng yếu làm video đứng 6 giây thì tự đi tiếp. Vừa rời trang quay lại thì đếm lại từ đầu
  stalled(now) {
    const at = this.movie.currentTime; if (at !== this.seen || now - this.drawn > 1000) this.since = now;
    this.seen = at; this.drawn = now; return now - this.since > 6000;
  }
  draw(t, dt) {
    if (this.mode === 'wait') return;
    if (this.mode === 'form') { this.acc = (this.acc || 0) + dt; if (this.acc < 1 / 31) return; dt = this.acc; this.acc = 0; } // lúc nhập tên chỉ vẽ nền 30 lần/giây, máy yếu đỡ nửa phần việc
    this.prepare();
    const { x, w, h, movie } = this; x.globalAlpha = 1; x.clearRect(0, 0, w, h); const seen = this.clock > BURST;
    if (this.mode === 'play') { if (this.stalled(performance.now())) return this.jump(); this.clock = movie.currentTime; if (this.clock >= TOWN) this.street(); } else this.clock = Math.max(this.clock + dt, movie.paused ? 0 : movie.currentTime);
    const n = this.village.lights.length; if (this.mode !== 'play') this.town += dt; const age = this.mode === 'play' ? -1 : this.town, on = i => eio(cl((age - DARK - i * STEP) / 0.26));
    if (this.mode === 'town') { const k = Math.min(n - 1, Math.floor((age - DARK) / STEP)); while (this.last < k) this.onLamp(++this.last, n); if (age > DARK + n * STEP + REST) this.form(); }
    if (seen) this.village.draw(this.v, t, on); this.veil += ((this.mode === 'form' ? 0.5 : 0.46 - 0.4 * cl((age - DARK) / (n * STEP))) - this.veil) * (1 - Math.exp(-dt * 5));
    const b = this.clock - BURST; if (b < 0) return;
    const vs = w / h >= 0.8 ? Math.min(w / 9, h / 16) : Math.max(w / 9, h / 16), ox = (w - vs * 9) / 2, oy = (h - vs * 16) / 2, snow = cl((b - 0.7) / 1.1), gone = 1 - cl((b - 1.2) / 1.6); // khớp với cỡ video
    if (b > 0.25) movie.style.opacity = 0;
    const dark = 1 - snow * (1 - this.veil); if (b > 0.2) { x.globalAlpha = eio(cl((b - 0.2) / 0.1)) * dark; x.fillStyle = snow ? '#1d1030' : '#000'; x.fillRect(0, 0, w, h); } // từ nền video tối chuyển sang làng tuyết, vẫn đủ tối để đọc chữ
    if (gone) for (let i = 0; i < P.length; i += 5) { // người chạy vỡ ra thành hạt, ngả trắng rồi rơi
      const a = i * 2.399, sp = (0.25 + ((i * 0.131) % 1)) * vs * 5.6, e = 1 - Math.exp(-b * b * 5 - b * 0.9);
      dot(x, ox + P[i] * vs * 9 + Math.cos(a) * sp * e, oy + P[i + 1] * vs * 16 + Math.sin(a) * sp * e * 1.1 - 46 * e + 34 * b * b, (2 + ((i * 0.07) % 1) * 2.4) * (1 + 0.6 * Math.exp(-b * 4)), [P[i + 2], P[i + 3], P[i + 4]].map(v => v + (250 - v) * snow), gone * 0.95);
    }
    if (this.mode === 'form') {
      this.aurora ||= new Aurora(w, h * 0.7);
      this.aurora.draw(x, this.calm ? 0 : t, 0.85);
    }
    this.snow(this.calm ? 0 : t, snow * 0.85);
    x.globalAlpha = 1;
  }
}
