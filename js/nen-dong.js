// Nền động cho phòng hóa trang: ảnh rơi, tuyết lớn, kẹo ngọt, kim tuyến, cực quang, đèn ấm. Vẽ trước camera nên tránh đè lên mặt
import { Aurora } from './aurora.js';
import { cl, rng, TAU } from './shapes.js';
const to = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; };
const KEO = [
  x => { x.lineCap = 'round'; for (const [c, d] of [['#fff', []], ['#e2343f', [16, 18]]]) { x.strokeStyle = c; x.setLineDash(d); x.lineCap = d.length ? 'butt' : 'round'; x.lineWidth = 19; x.beginPath(); x.moveTo(48, 118); x.lineTo(48, 46); x.arc(70, 46, 22, Math.PI, 0); x.stroke(); } },
  x => { x.strokeStyle = '#fff6ea'; x.lineWidth = 7; x.beginPath(); x.moveTo(64, 74); x.lineTo(64, 126); x.stroke(); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#ff7fa6' : '#fff'; x.beginPath(); x.moveTo(64, 46); x.arc(64, 46, 38, i * TAU / 8, (i + 1) * TAU / 8); x.fill(); } },
  x => { x.fillStyle = '#b5692f'; x.beginPath(); x.arc(64, 34, 24, 0, TAU); x.fill(); x.lineCap = 'round'; x.strokeStyle = '#b5692f'; x.lineWidth = 24; x.beginPath(); x.moveTo(32, 70); x.lineTo(96, 70); x.moveTo(60, 70); x.lineTo(44, 112); x.moveTo(68, 70); x.lineTo(84, 112); x.stroke(); x.fillStyle = '#fff'; for (const [a, b] of [[56, 30], [72, 30], [64, 66], [64, 82]]) { x.beginPath(); x.arc(a, b, 4, 0, TAU); x.fill(); } x.strokeStyle = '#fff'; x.lineWidth = 4; x.beginPath(); x.arc(64, 36, 11, 0.3, Math.PI - 0.3); x.stroke(); },
  x => { x.fillStyle = '#4fc79a'; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(64 + s * 24, 64); x.lineTo(64 + s * 56, 42); x.lineTo(64 + s * 56, 86); x.fill(); } const g = x.createRadialGradient(54, 54, 4, 64, 64, 30); g.addColorStop(0, '#eafff5'); g.addColorStop(1, '#1f9a6c'); x.fillStyle = g; x.beginPath(); x.arc(64, 64, 29, 0, TAU); x.fill(); }
];
const BONG = x => { x.translate(64, 64); x.strokeStyle = '#fff'; x.shadowColor = '#bfe2ff'; x.shadowBlur = 12; x.lineCap = 'round'; x.lineWidth = 6; for (let i = 0; i < 6; i++) { x.rotate(TAU / 6); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -52); for (const [p, q] of [[22, 13], [36, 12]]) for (const s of [-1, 1]) { x.moveTo(0, -p); x.lineTo(s * q, -p - q * 0.8); } x.stroke(); } };
const MEM = x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.5, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); };
const DEN = ['255,190,96', '255,120,120', '255,226,160', '255,150,190'].map(c => x => { const g = x.createRadialGradient(64, 64, 6, 64, 64, 62); g.addColorStop(0, `rgba(${c},.55)`); g.addColorStop(0.8, `rgba(${c},.36)`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });

export class NenDong {
  // kieu: anh, tuyet, keo, kim, cuc, den. shots: ảnh trong hành trình, cho kiểu ảnh rơi
  constructor(kieu, w, h, shots = [], nhe = false) {
    Object.assign(this, { kieu, w, h, tuoi: 0 }); const R = rng(kieu.length * 97 + 5), U = Math.min(w, h * 0.56), rong = w > h ? 1.6 : 1, n = k => Math.round(k * rong * (nhe ? 0.6 : 1));
    const bay = (so, hinh, co, v, xoay = 0.5) => Array.from({ length: n(so) }, (_, i) => ({ im: hinh[i % hinh.length], x: R(), y: R(), s: U * (co[0] + (co[1] - co[0]) * R() ** 1.6), v: v[0] + (v[1] - v[0]) * R(), a: R() * TAU, w: (R() - 0.5) * xoay, ph: R() * TAU, lat: kieu === 'kim' || kieu === 'anh' }));
    if (kieu === 'anh') { const L = (shots.length ? shots : [{ c: to(8, 8, () => {}) }]).slice(0, 8).map(({ c }) => { const r = c.width / c.height, H = 190, W = Math.round(H * Math.max(0.62, Math.min(1.35, r))), k = Math.max(W / c.width, H / c.height); return to(W + 20, H + 44, x => { x.fillStyle = '#fffaf0'; x.fillRect(0, 0, W + 20, H + 44); x.beginPath(); x.rect(10, 10, W, H); x.clip(); x.drawImage(c, 10 + (W - c.width * k) / 2, 10 + (H - c.height * k) / 2, c.width * k, c.height * k); }); }); this.L = bay(9, L, [0.075, 0.12], [0.07, 0.12], 0.7); }
    if (kieu === 'tuyet') this.L = [...bay(70, [to(64, 64, MEM)], [0.008, 0.04], [0.06, 0.16], 0), ...bay(15, [to(128, 128, BONG)], [0.03, 0.065], [0.05, 0.1], 0.8)];
    if (kieu === 'keo') this.L = bay(22, KEO.map(f => to(128, 136, f)), [0.05, 0.095], [0.07, 0.14], 1.4);
    if (kieu === 'kim') this.L = bay(90, ['#ffe28a', '#ffc233', '#fff4cf', '#f29a2e'].map(c => to(20, 32, x => { x.fillStyle = c; x.fillRect(2, 2, 16, 28); })), [0.012, 0.024], [0.1, 0.2], 3);
    if (kieu === 'den') this.L = bay(26, DEN.map(f => to(128, 128, f)), [0.05, 0.14], [-0.02, -0.045], 0);
    if (kieu === 'cuc') { this.troi = new Aurora(w, h * 0.62); this.L = bay(36, [to(64, 64, MEM)], [0.005, 0.02], [0.03, 0.07], 0); }
  }
  // mat: chỗ các khuôn mặt [{x, y, r}], vật rơi ngang mặt thì mờ đi
  draw(x, t, dt, mat, k = 1) {
    this.tuoi += dt; const a0 = cl(this.tuoi * 1.4) * k; if (this.troi) { x.save(); this.troi.draw(x, t, 0.9 * a0); x.restore(); }
    for (const p of this.L) {
      p.y += p.v * dt; p.a += p.w * dt; if (p.y > 1.15) { p.y = -0.15; p.x = Math.random(); } if (p.y < -0.15) { p.y = 1.15; p.x = Math.random(); }
      const X = (p.x + Math.sin(t * 0.7 + p.ph) * 0.03) * this.w, Y = p.y * this.h; let a = a0; for (const m of mat) a *= 0.12 + 0.88 * cl((Math.hypot(X - m.x, Y - m.y) - m.r * 0.8) / (m.r * 0.7)); if (a < 0.02) continue;
      const g = p.lat ? Math.cos(t * 2.1 + p.ph) : 1, r = p.im.height / p.im.width; x.save(); x.globalAlpha = this.kieu === 'den' ? a * (0.6 + 0.4 * Math.sin(t + p.ph)) : a; x.translate(X, Y); x.rotate(this.kieu === 'anh' ? Math.sin(t * 0.8 + p.ph) * 0.35 : p.a); x.scale(this.kieu === 'anh' ? 0.75 + 0.25 * Math.abs(g) : Math.max(0.12, Math.abs(g)), 1); x.drawImage(p.im, -p.s, -p.s * r, p.s * 2, p.s * 2 * r); x.restore();
    }
  }
}
