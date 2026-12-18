// Cảnh 0: làng tuyết lên đèn, video người chạy, vỡ thành hạt rồi thành tuyết trên làng
import { dot, cl, eio } from './shapes.js';
import { Village } from './village.js';
import P from './runner-points.js';
const BURST = 4, FORM = 5.2; // giây trong clip đã cắt: tiếng chuông làm vỡ, và nốt chuông cuối
const FL = Array.from({ length: 70 }, () => [Math.random(), Math.random(), 0.6 + Math.random() * 1.2, Math.random() * 6.28]);

export class Intro {
  constructor(movie, canvas, back, onForm) {
    Object.assign(this, { movie, canvas, back, onForm, mode: 'wait', clock: 0, lit: 0 }); this.x = canvas.getContext('2d'); this.v = back.getContext('2d');
    movie.onerror = () => { if (this.mode === 'play') this.jump(); }; movie.onended = () => this.form();
  }
  resize(w, h, d) { this.w = w; this.h = h; this.canvas.width = w * d; this.canvas.height = h * d; this.x.setTransform(d, 0, 0, d, 0, 0); this.back.width = w * d; this.back.height = h * d; this.v.setTransform(d, 0, 0, d, 0, 0); this.village = new Village(w, h, d); }
  play() { this.mode = 'play'; this.clock = 0; this.movie.style.opacity = 1; this.movie.volume = 0.8; this.movie.play().catch(() => { if (this.mode === 'play') this.jump(); }); }
  jump() { this.movie.pause(); this.movie.style.opacity = 0; this.clock = 9; this.form(); } // bỏ qua, hoặc máy không phát được video
  form() { if (this.mode === 'form') return; this.mode = 'form'; this.movie.style.opacity = 0; this.onForm(); }
  snow(t, a) { const { x, w, h } = this; for (const [p, c, s, ph] of FL) dot(x, ((p + Math.sin(t * 0.5 + ph) * 0.03 + 1) % 1) * w, ((c + t * 0.045 * s) % 1) * h, s * 2.4, [255, 246, 250], a); x.globalAlpha = 1; }
  draw(t, dt) {
    const { x, w, h, movie } = this; x.globalAlpha = 1; x.clearRect(0, 0, w, h); const wait = this.mode === 'wait', seen = wait || this.clock < 1 || this.clock > BURST;
    this.lit += ((wait ? 0.3 + 0.07 * Math.sin(t * 1.7) : 1) - this.lit) * (1 - Math.exp(-dt * (wait ? 3 : 5)));
    if (seen) this.village.draw(this.v, t, this.lit); if (wait) return this.snow(t, 0.8);
    if (this.mode === 'play') { this.clock = movie.currentTime; if (this.clock >= FORM) this.form(); } else this.clock = Math.max(this.clock + dt, movie.paused ? 0 : movie.currentTime);
    const b = this.clock - BURST; if (b < 0) return;
    const vs = w / h >= 0.8 ? Math.min(w / 9, h / 16) : Math.max(w / 9, h / 16), ox = (w - vs * 9) / 2, oy = (h - vs * 16) / 2, snow = cl((b - 0.7) / 1.1), gone = 1 - cl((b - 1.2) / 1.6); // khớp với cỡ video
    if (b > 0.25) movie.style.opacity = 0;
    const dark = 1 - snow * 0.64; if (b > 0.2) { x.globalAlpha = eio(cl((b - 0.2) / 0.1)) * dark; x.fillStyle = snow ? '#1d1030' : '#000'; x.fillRect(0, 0, w, h); } // từ nền video tối chuyển sang làng tuyết, vẫn đủ tối để đọc chữ
    if (gone) for (let i = 0; i < P.length; i += 5) { // người chạy vỡ ra thành hạt, ngả trắng rồi rơi
      const a = i * 2.399, sp = (0.25 + ((i * 0.131) % 1)) * vs * 5.6, e = 1 - Math.exp(-b * b * 5 - b * 0.9);
      dot(x, ox + P[i] * vs * 9 + Math.cos(a) * sp * e, oy + P[i + 1] * vs * 16 + Math.sin(a) * sp * e * 1.1 - 46 * e + 34 * b * b, (2 + ((i * 0.07) % 1) * 2.4) * (1 + 0.6 * Math.exp(-b * 4)), [P[i + 2], P[i + 3], P[i + 4]].map(v => v + (250 - v) * snow), gone * 0.95);
    }
    this.snow(t, snow * 0.85);
    x.globalAlpha = 1;
  }
}
