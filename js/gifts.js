// Hộp quà vẽ phẳng: đống quà dưới gốc cây và cảnh lao vào trong hộp
import { cl, eio, dot, TAU } from './shapes.js';
const HUE = [['#ff5b63', '#b81f3c', '#ffd27a'], ['#3fb8a2', '#14695f', '#fff1cf'], ['#8f7ff0', '#4a38a6', '#ffb3d0'], ['#ffb44a', '#c96a18', '#c4243f'], ['#f685b4', '#b8376f', '#fff6f2']];
const bounce = u => { u = cl(u); return u < 0.5 ? 4 * u * u : 1 - 0.22 * Math.sin(Math.PI * (u - 0.5) * 2) * (1 - u) * 2; };
// by là đáy hộp, s là bề rộng. lid 0..1: nắp bật ra
export function drawGift(x, cx, by, s, hue, { lid = 0, tilt = 0, glow = 0, squash = 0, alpha = 1, paint } = {}) {
  const [a, b, r] = HUE[hue % HUE.length], h = s * 0.74, g = paint?.body || x.createLinearGradient(-s / 2, 0, s / 2, 0);
  if (!paint?.body) {
    g.addColorStop(0, a); g.addColorStop(0.62, a); g.addColorStop(1, b);
    if (paint) paint.body = g;
  }
  x.save(); x.globalAlpha = alpha; x.translate(cx, by); if (glow) { x.save(); x.globalCompositeOperation = 'lighter';
    const q = paint?.halo || x.createRadialGradient(0, -h * 0.6, 0, 0, -h * 0.6, s * 1.25);
    if (!paint?.halo) {
      q.addColorStop(0, 'rgba(255, 206, 110, .62)'); q.addColorStop(1, 'rgba(255, 170, 90, 0)');
      if (paint) paint.halo = q;
    }
    x.globalAlpha *= glow; x.fillStyle = q; x.fillRect(-s * 1.3, -h * 0.6 - s * 1.3, s * 2.6, s * 2.6); x.restore(); }
  x.fillStyle = 'rgba(40, 14, 50, .28)'; x.beginPath(); x.ellipse(0, 0, s * 0.6, s * 0.07, 0, 0, TAU); x.fill(); x.rotate(tilt); x.scale(1 + squash, 1 - squash);
  if (lid > 0) { x.fillStyle = '#2b0f2e'; x.beginPath(); x.ellipse(0, -h, s * 0.46, s * 0.12 * cl(lid * 2), 0, 0, TAU); x.fill(); const q = x.createRadialGradient(0, -h, 0, 0, -h, s * 0.46); q.addColorStop(0, `rgba(255, 240, 190, ${0.95 * cl(lid * 1.6)})`); q.addColorStop(1, 'rgba(255, 170, 80, 0)'); x.fillStyle = q; x.beginPath(); x.ellipse(0, -h, s * 0.46, s * 0.12 * cl(lid * 2), 0, 0, TAU); x.fill(); }
  x.fillStyle = g; x.beginPath(); x.moveTo(-s * 0.46, -h); if (lid > 0) x.ellipse(0, -h, s * 0.46, s * 0.12 * cl(lid * 2), 0, Math.PI, 0, true); else x.lineTo(s * 0.46, -h); x.lineTo(s * 0.44, -s * 0.04); x.quadraticCurveTo(s * 0.44, 0, s * 0.4, 0); x.lineTo(-s * 0.4, 0); x.quadraticCurveTo(-s * 0.44, 0, -s * 0.44, -s * 0.04); x.fill(); x.fillStyle = r; const dip = lid > 0 ? s * 0.118 * cl(lid * 2) : 0; x.fillRect(-s * 0.075, -h + dip, s * 0.15, h - dip);
  x.save(); x.translate(lid * s * 0.62, -h - Math.sin(lid * Math.PI * 0.6) * s * 0.75); x.rotate(lid * 1.25); // nắp và nơ
  x.fillStyle = g; x.beginPath(); x.roundRect(-s * 0.52, -s * 0.17, s * 1.04, s * 0.2, s * 0.035); x.fill(); x.fillStyle = 'rgba(255, 255, 255, .16)'; x.fillRect(-s * 0.5, -s * 0.16, s, s * 0.035); x.fillStyle = r; x.fillRect(-s * 0.075, -s * 0.17, s * 0.15, s * 0.2); x.strokeStyle = r; x.lineWidth = s * 0.075; x.lineJoin = 'round';
  for (const d of [-1, 1]) { x.beginPath(); x.moveTo(0, -s * 0.18); x.bezierCurveTo(d * s * 0.08, -s * 0.46, d * s * 0.4, -s * 0.44, d * s * 0.3, -s * 0.27); x.quadraticCurveTo(d * s * 0.2, -s * 0.18, 0, -s * 0.18); x.stroke(); } x.beginPath(); x.arc(0, -s * 0.2, s * 0.06, 0, TAU); x.fill(); x.restore(); x.restore();
}
// [lệch ngang, lệch xuống, cỡ, màu, giờ rơi] tính theo cỡ chuẩn U. Hộp cuối là hộp để mở
const PILE = [[-0.23, 0.012, 0.13, 1, 0], [0.22, 0.01, 0.12, 2, 0.12], [-0.12, 0.0, 0.1, 3, 0.2], [0.34, 0.045, 0.14, 4, 0.3], [-0.35, 0.06, 0.115, 2, 0.4], [0.17, 0.062, 0.105, 1, 0.5], [-0.2, 0.075, 0.12, 4, 0.58], [0.01, 0.1, 0.19, 0, 0.8]];
export class Pile {
  box(i, tree, U) { const [a, b, s, hue] = PILE.at(i); return { x: tree.cx + a * U, y: tree.groundY + b * U, s: s * U, hue }; }
  hot(tree, U) { return this.box(-1, tree, U); }
  // Hộp nào nằm dưới ngón tay, tính cả nắp và nơ. Hộp vẽ sau nằm trên. Hộp nhỏ được nới vùng chạm
  hit(tree, U, x, y) { for (let i = PILE.length - 1; i >= 0; i--) { const g = this.box(i, tree, U), r = Math.max(22, g.s * 0.55); if (Math.abs(x - g.x) < r && y < g.y + 10 && y > g.y - Math.max(44, g.s * 1.2)) return g; } }
  draw(x, t, age, tree, U, calm, taken) { // taken: hộp đang được mở, không vẽ ở chỗ cũ nữa
    const lay = i => taken && Math.abs(taken.x - (tree.cx + PILE[i][0] * U)) < 1 && taken.hue === PILE[i][3], hide = taken && lay(PILE.length - 1); // age: giây từ lúc quà bắt đầu rơi
    // Bảy hộp đã rơi xong đứng yên, chỉ hộp cuối còn rung và phát sáng.
    const settled = calm || age >= PILE.at(-2)[4] + 0.62;
    if (settled) {
      const d = x.getTransform().a;
      if (this.u !== U || this.d !== d || taken && !this.taken) {
        this.u = U; this.d = d; this.paint = {}; this.taken = taken;
        const layer = this.layer = document.createElement('canvas');
        layer.width = Math.ceil(U * d); layer.height = Math.ceil(U * 0.35 * d);
        const g = layer.getContext('2d');
        g.setTransform(d, 0, 0, d, U * d * 0.5, U * d * 0.24);
        PILE.slice(0, -1).forEach(([a, b, s, hue], i) => { if (!lay(i)) drawGift(g, a * U, b * U, s * U, hue); });
      }
      x.globalAlpha = 1;
      x.drawImage(this.layer, tree.cx - U * 0.5, tree.groundY - U * 0.24, this.layer.width / d, this.layer.height / d);
    }
    PILE.forEach(([a, b, s, hue, at], i) => {
      if (settled && i !== PILE.length - 1) return;
      const u = calm ? 1 : (age - at) / 0.62, hot = i === PILE.length - 1; if (u <= 0 || hot && hide) return; const fall = u < 1 ? (1 - bounce(u)) * U * 0.9 : 0, ready = hot && age > at + 0.9, c = (t % 1.7) / 1.7, j = ready && !calm && c < 0.4 ? Math.sin(c * 62) * (0.4 - c) : 0;
      drawGift(x, tree.cx + a * U, tree.groundY + b * U - fall, s * U, hue, { paint: hot && settled ? this.paint : null, tilt: j * 0.28, glow: ready ? 0.7 + 0.3 * Math.sin(t * 3.4) : 0, squash: u > 0.45 && u < 0.75 ? 0.12 * Math.sin((u - 0.45) / 0.3 * Math.PI) : 0, alpha: cl(u * 5) });
      if (ready && !calm) for (let k = 0; k < 6; k++) { const v = (t * 0.6 + k / 6) % 1, n = k * 2.4; dot(x, tree.cx + a * U + Math.cos(n) * s * U * (0.5 + v * 0.4), tree.groundY + b * U - s * U * (0.4 + v * 1.1), U * 0.014 * (1 - v), [255, 226, 140], 1 - v); }
    });
  }
}
export const DIVE = 2.5; // giây: hộp bay ra giữa, nắp bật, rồi lao vào miệng hộp
export function drawDive(x, a, from, w, h, U, t, calm) {
  const k = eio(cl(a / 0.7)), S = U * 0.52, s = from.s + (S - from.s) * k, cx = from.x + (w / 2 - from.x) * k, by = from.y + (h * 0.5 + S * 0.5 - from.y) * k, jolt = calm ? 0 : Math.sin(a * 44) * 0.045 * cl((a - 0.45) * 4) * (1 - cl((a - 0.95) * 8)), lid = eio(cl((a - 0.95) / 0.4)), z = Math.exp(Math.max(0, a - 1.35) ** 2 * 3.4), mouth = by - s * 0.74;
  x.fillStyle = `rgba(30, 12, 46, ${0.72 * k})`; x.fillRect(0, 0, w, h); x.save(); x.translate(w / 2, mouth + (h / 2 - mouth) * cl((z - 1) / 4)); x.scale(z, z); x.translate(-cx, -mouth);
  if (lid) { x.save(); x.globalCompositeOperation = 'lighter'; x.translate(cx, mouth); for (let i = 0; i < 11; i++) { const n = -Math.PI / 2 + (i - 5) * 0.2 + Math.sin(t + i) * 0.04, l = S * 1.9 * lid; x.fillStyle = `rgba(255, 214, 120, ${0.11 + 0.05 * Math.sin(t * 5 + i * 2)})`; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(n - 0.05) * l, Math.sin(n - 0.05) * l); x.lineTo(Math.cos(n + 0.05) * l, Math.sin(n + 0.05) * l); x.fill(); } x.restore(); }
  drawGift(x, cx, by, s, from.hue || 0, { tilt: jolt, lid, glow: 0.8 }); x.restore();
  if (a > 1 && !calm) for (let i = 0; i < 46; i++) { const v = ((a - 1) * 0.8 + i * 0.137) % 1, n = i * 2.399, r = v * v * Math.max(w, h) * 0.7; dot(x, w / 2 + Math.cos(n) * r, h / 2 + Math.sin(n) * r, 2 + v * 9, [255, 224, 150], cl((a - 1) * 2) * (1 - v * 0.6)); }
  const fade = cl((a - 2.05) / 0.4); if (fade) { x.fillStyle = `rgba(255, 232, 178, ${fade})`; x.fillRect(0, 0, w, h); }
}
