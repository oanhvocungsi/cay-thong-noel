// Cực quang: vẽ trên tấm rất nhỏ rồi phóng lên, nên nhẹ mà viền vẫn mềm
import { quality } from './quality.js';
import { rng, cl } from './shapes.js';
const BAND = [[[74, 255, 176], [92, 150, 255], 0.3, 0.72, 0.05, 0.9], [[110, 255, 214], [214, 110, 255], 0.16, 0.6, 0.034, 0.7], [[255, 140, 220], [120, 110, 255], 0.42, 0.46, 0.042, 0.5]]; // màu chân, màu ngọn, độ cao, bề cao, nhịp, độ sáng
const TW = 256, TH = 96;
function curtain([low, high], seed) { // một dải màn sáng có các tia dọc
  const c = document.createElement('canvas'); c.width = TW; c.height = TH; const x = c.getContext('2d'), R = rng(seed), rays = Array.from({ length: 9 }, () => [R() * 6.28, 2 + Math.floor(R() * 9), R()]);
  for (let i = 0; i < TW; i++) {
    let v = 0; for (const [ph, f, a] of rays) v += a * Math.sin(i / TW * 6.283 * f + ph); const a = 0.5 + 0.42 * Math.tanh(v * 0.7), top = TH * (0.06 + 0.3 * (1 - a)), g = x.createLinearGradient(0, TH, 0, top);
    g.addColorStop(0, `rgba(${low}, 0)`); g.addColorStop(0.07, `rgba(${low}, ${0.22 * a})`); g.addColorStop(0.2, `rgba(${low}, ${0.8 * a})`); g.addColorStop(0.36, `rgba(${low}, ${0.42 * a})`); g.addColorStop(0.72, `rgba(${high}, ${0.24 * a})`); g.addColorStop(1, `rgba(${high}, 0)`); x.fillStyle = g; x.fillRect(i, top, 1, TH - top);
  }
  return c;
}
// Ba dải có kích thước và hạt giống cố định, dùng chung qua các cảnh.
let curtains;
export class Aurora {
  constructor(w, h) { this.w = w; this.h = h; this.c = document.createElement('canvas'); this.W = this.c.width = Math.max(90, Math.min(150, Math.round(w / 3.2))); this.H = this.c.height = Math.max(60, Math.round(h / 4)); this.x = this.c.getContext('2d'); this.img = curtains ??= BAND.map((b, i) => curtain(b, 17 + i * 9)); }
  draw(ctx, t, a) { // h là độ cao đường chân trời
    if (a <= 0.01) return; const { x, W, H } = this, fresh = Math.abs(t - (this.at ?? -9)) > 0.045; if (fresh) { this.at = t; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); x.globalCompositeOperation = 'lighter';
    const columns = quality.count(W), step = W / columns;
    BAND.forEach(([, , y, tall, sp, al], k) => {
      const im = this.img[k], slide = t * sp * 26 * (k % 2 ? -1 : 1); for (let col = 0; col < columns; col++) {
        const i = col * step;
        const u = i / W, y0 = H * (y + 0.1 * Math.sin(u * 4.2 + t * sp * 5 + k * 2) + 0.045 * Math.sin(u * 11 - t * sp * 8 + k)), z = H * tall * (0.8 + 0.2 * Math.sin(u * 7 + t * sp * 6 + k)), sx = (((u * TW * 0.85 + slide) % TW) + TW) % TW; x.globalAlpha = al * (0.66 + 0.34 * Math.sin(u * 5 - t * sp * 9 + k * 1.7)) * cl(u * 9 + 0.35) * 0.72 * cl((1 - u) * 9 + 0.35);
        x.drawImage(im, Math.min(TW - 2, sx), 0, 2, TH, i, y0 - z * 0.35, step + 0.6, z);
      }
    }); x.globalAlpha = 1; } // trôi chậm nên khoảng 20 lần vẽ mỗi giây là đủ
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; ctx.imageSmoothingEnabled = true; ctx.drawImage(this.c, 0, 0, this.w, this.h); ctx.restore();
  }
}
