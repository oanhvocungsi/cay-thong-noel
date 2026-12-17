// Cảnh 0: dây đèn trong đêm, video người chạy, vỡ thành hạt rồi thành tuyết
import { dot, cl } from './shapes.js';
import P from './runner-points.js';
const BURST = 4, FORM = 5.2; // giây trong clip đã cắt: tiếng chuông làm vỡ, và nốt chuông cuối
const LED = [[255, 70, 80], [80, 220, 130], [90, 140, 255], [255, 206, 90]];
const WIRES = [[-0.05, 0.13, 1.05, 0.07, 0.13, 8], [-0.05, 0.3, 1.05, 0.2, 0.12, 9], [-0.05, 0.36, 1.05, 0.42, 0.11, 8]]; // đầu trái, đầu phải, độ võng, số bóng
const onWire = ([x0, y0, x1, y1, sag], v) => [x0 + (x1 - x0) * v, y0 + (y1 - y0) * v + sag * 2 * v * (1 - v)];
const FL = Array.from({ length: 70 }, () => [Math.random(), Math.random(), 0.6 + Math.random() * 1.2, Math.random() * 6.28]);

export class Intro {
  constructor(movie, canvas, onForm) {
    Object.assign(this, { movie, canvas, onForm, mode: 'wait', clock: 0 }); this.x = canvas.getContext('2d');
    movie.onerror = () => { if (this.mode === 'play') this.jump(); }; movie.onended = () => this.form();
  }
  resize(w, h, d) { this.w = w; this.h = h; this.canvas.width = w * d; this.canvas.height = h * d; this.x.setTransform(d, 0, 0, d, 0, 0); }
  play() { this.mode = 'play'; this.clock = 0; this.movie.style.opacity = 1; this.movie.volume = 0.8; this.movie.play().catch(() => { if (this.mode === 'play') this.jump(); }); }
  jump() { this.movie.pause(); this.movie.style.opacity = 0; this.clock = 9; this.form(); } // bỏ qua, hoặc máy không phát được video
  form() { if (this.mode === 'form') return; this.mode = 'form'; this.movie.style.opacity = 0; this.onForm(); }
  wires(t) {
    const { x, w, h } = this;
    WIRES.forEach((W, j) => {
      x.strokeStyle = '#23273a'; x.lineWidth = 1.6; x.beginPath(); for (let v = 0; v <= 1.001; v += 0.05) { const p = onWire(W, v); x.lineTo(p[0] * w, p[1] * h); } x.stroke();
      for (let i = 0; i < W[5]; i++) { // bóng tắt, thỉnh thoảng chớp
        const p = onWire(W, (i + 0.7) / (W[5] + 0.4)), X = p[0] * w, Y = p[1] * h + 7, c = LED[(i + j) % 4], on = Math.pow(Math.max(0, Math.sin(t * (0.9 + ((i * 3 + j) % 5) * 0.17) + i * 2.1 + j)), 3);
        x.globalAlpha = 1; x.fillStyle = '#23273a'; x.fillRect(X - 2.5, Y - 8, 5, 6); x.fillStyle = `rgba(${c},.28)`; x.beginPath(); x.ellipse(X, Y + 2, 4.2, 6.2, 0, 0, 7); x.fill();
        dot(x, X, Y + 2, 26, c, on * 0.4); dot(x, X, Y + 2, 9, c, on); x.globalAlpha = 1;
      }
    });
  }
  draw(t, dt) {
    const { x, w, h, movie } = this; x.globalAlpha = 1; x.clearRect(0, 0, w, h); if (this.mode === 'wait') return this.wires(t);
    if (this.mode === 'play') { this.clock = movie.currentTime; if (this.clock >= FORM) this.form(); } else this.clock = Math.max(this.clock + dt, movie.paused ? 0 : movie.currentTime);
    const b = this.clock - BURST; if (b < 0) return;
    const vs = w / h >= 0.8 ? Math.min(w / 9, h / 16) : Math.max(w / 9, h / 16), ox = (w - vs * 9) / 2, oy = (h - vs * 16) / 2, snow = cl((b - 0.7) / 1.1), gone = 1 - cl((b - 1.2) / 1.6); // khớp với cỡ video
    if (b > 0.25) movie.style.opacity = 0;
    if (snow) { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0c0e26'); g.addColorStop(0.6, '#25234a'); g.addColorStop(1, '#4b3a63'); x.globalAlpha = snow; x.fillStyle = g; x.fillRect(0, 0, w, h); }
    if (gone) for (let i = 0; i < P.length; i += 5) { // người chạy vỡ ra thành hạt, ngả trắng rồi rơi
      const a = i * 2.399, sp = (0.25 + ((i * 0.131) % 1)) * vs * 5.6, e = 1 - Math.exp(-b * b * 5 - b * 0.9);
      dot(x, ox + P[i] * vs * 9 + Math.cos(a) * sp * e, oy + P[i + 1] * vs * 16 + Math.sin(a) * sp * e * 1.1 - 46 * e + 34 * b * b, (2 + ((i * 0.07) % 1) * 2.4) * (1 + 0.6 * Math.exp(-b * 4)), [P[i + 2], P[i + 3], P[i + 4]].map(v => v + (250 - v) * snow), gone * 0.95);
    }
    for (const [a, c, s, ph] of FL) dot(x, ((a + Math.sin(t * 0.5 + ph) * 0.03 + 1) % 1) * w, ((c + t * 0.045 * s) % 1) * h, s * 2.4, [240, 245, 255], snow * 0.85);
    x.globalAlpha = 1;
  }
}
