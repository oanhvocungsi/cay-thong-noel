// Chữ cái đầu của tên: tụ trong trái tim, ra một bên chờ, chui vào hộp quà, bay ra rồi leo lên ngọn cây
import { make, cloudStill, dot, rng, cl, eio, TAU } from './shapes.js';
import { cleanName } from './names.js';

export const GIFT = { in: 1.15, open: 1.5, out: 1.75, up: 2.6, look: 3 }; // giây trong pha hộp quà: tim chui vào, nắp mở, chữ bay ra, chữ lên hết
// Chữ cái đầu của tên gọi (chữ cuối): Đại Nam ra N, An Thy ra T
export const firstLetter = name => { const s = cleanName(name).split(' ').pop().toLocaleUpperCase('vi'); return [...(s.match(/\p{L}/u) ? s.slice(s.search(/\p{L}/u)) : s)][0] || ''; };
const S = 220, mix = (a, b, k) => a + (b - a) * k, back = u => { u = cl(u); const c = 1.7; return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2; };

export class Letter {
  constructor() { this.img = document.createElement('canvas'); this.img.width = this.img.height = S * 1.6; this.reset(''); }
  reset(name, calm = false) { Object.assign(this, { ch: firstLetter(name), mode: '', age: 0, calm, p: { x: 0, y: 0, s: 1 }, from: null, trail: [], dust: [] }); if (this.ch) this.paint(); }
  paint() { // chữ kem viền hồng có ánh sáng, và các điểm hạt lấy từ đúng nét chữ
    const x = this.img.getContext('2d', { willReadFrequently: true }), c = S * 0.8, R = rng(9); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, S * 1.6, S * 1.6); x.font = `${S}px "Cherry Bomb One", system-ui, sans-serif`; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
    const m = x.measureText(this.ch), w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, k = Math.min(1, S * 1.05 / Math.max(w, h)); x.translate(c, c); x.scale(k, k); const X = m.actualBoundingBoxLeft - w / 2, Y = m.actualBoundingBoxAscent - h / 2;
    x.fillText(this.ch, X, Y); const d = x.getImageData(0, 0, S * 1.6, S * 1.6).data, pts = []; for (let i = 0; i < S * 1.6; i += 5) for (let j = 0; j < S * 1.6; j += 5) if (d[(Math.floor(j) * this.img.width + Math.floor(i)) * 4 + 3] > 120) pts.push([(i - c) / S, (j - c) / S]);
    this.dust = Array.from({ length: Math.min(260, pts.length) }, () => { const q = pts[Math.floor(R() * pts.length)], a = R() * TAU, r = 0.9 + R() * 1.1; return { x: q[0], y: q[1], fx: Math.cos(a) * r, fy: Math.sin(a) * r, d: R() * 0.35, s: 0.7 + R() * 0.8 }; });
    x.clearRect(-c / k, -c / k, S * 1.6 / k, S * 1.6 / k); x.lineJoin = 'round'; x.shadowColor = 'rgba(120, 10, 50, .75)'; x.shadowBlur = 16; x.shadowOffsetY = 6; x.strokeStyle = '#b81f4c'; x.lineWidth = S * 0.085; x.strokeText(this.ch, X, Y); x.shadowColor = 'transparent';
    const g = x.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#fffdf2'); g.addColorStop(0.6, '#ffefb8'); g.addColorStop(1, '#ffcf78'); x.fillStyle = g; x.fillText(this.ch, X, Y); x.shadowOffsetY = 0;
  }
  go(mode) { if (mode === this.mode) return; this.mode = mode; this.age = 0; this.from = { ...this.p }; this.trail = []; }
  heart(x, p, t, a) { if (a <= 0.01) return; cloudStill(x, this.pts ||= make('heart', 900, 6), { x: p.x, y: p.y, scale: p.s, ry: this.calm ? 0 : Math.sin(t * 1.4) * 0.22, rx: 0, t }, Math.max(2.2, p.s * 0.07), a); }
  glyph(x, X, Y, size, a, glow = 0.4) { if (a <= 0.01 || size < 1) return; dot(x, X, Y, size * 1.5, [255, 214, 130], a * glow); x.globalAlpha = a; const z = size * 1.6; x.drawImage(this.img, X - z / 2, Y - z / 2, z, z); x.globalAlpha = 1; }
  // env: w, h, u (cỡ chuẩn), heart {x, y, scale} của trái tim lớn, gift {x, y, scale}, tree
  draw(x, t, dt, env) {
    if (!this.ch || !this.mode) return; this.age += dt; const { w, h, u, side = 0 } = env, a = this.age, p = this.p, f = this.from, calm = this.calm;
    const rest = { x: Math.min(w * 0.84, w / 2 + u * 0.62), y: h * (w > h ? 0.34 : 0.31) + side * u * 0.23 + (calm ? 0 : Math.sin(t * 1.9) * u * 0.012), s: u * 0.095 }, beat = calm ? 1 : 1 + 0.08 * Math.max(0, Math.sin(t * 6)) ** 4;
    if (this.mode === 'heart') { // hạt bay vào thành chữ, rồi chữ đập theo tim
      const q = env.heart; if (!q) return; Object.assign(p, { x: q.x, y: q.y, s: q.scale }); const z = p.s * 0.92, g = calm ? 1 : cl((a - 0.65) / 0.75), Y = p.y - p.s * 0.06;
      if (g > 0 && g < 1) for (const b of this.dust) { const k = eio(cl((g - b.d) / 0.6)); dot(x, p.x + mix(b.fx, b.x, k) * z, Y + mix(b.fy, b.y, k) * z, u * 0.013 * b.s, [255, 238, 178], cl(g * 5) * cl((1 - g) * 5)); }
      this.glyph(x, p.x, Y, z * (0.9 + 0.1 * back((g - 0.7) / 0.3)), cl((g - 0.7) / 0.25));
    } else if (this.mode === 'wait') { // trái tim nhỏ mang chữ, đứng chờ một bên cho thoáng mặt
      const k = calm ? 1 : eio(cl(a / 0.8)); Object.assign(p, { x: mix(f.x, rest.x, k), y: mix(f.y, rest.y, k) - Math.sin(Math.PI * k) * u * 0.08, s: mix(f.s, rest.s, k) }); this.heart(x, { ...p, s: p.s * beat }, t, cl(a / 0.15)); this.glyph(x, p.x, p.y - p.s * 0.06, p.s * 1.08 * beat, 1);
    } else if (this.mode === 'gift') {
      const B = env.gift; if (!B) return; const mouth = B.y - B.scale * 0.62;
      if (a < GIFT.in + 0.1 && !calm) { // nhảy vòng cung lên trên hộp rồi lọt vào trong
        const k = eio(cl((a - 0.35) / 0.5)), sink = cl((a - 0.85) / (GIFT.in - 0.85)); Object.assign(p, { x: mix(f.x, B.x, k), y: mix(f.y, mouth - B.scale * 0.6, k) - Math.sin(Math.PI * k) * u * 0.12 + sink * sink * B.scale * 0.95, s: f.s * (1 - 0.45 * sink) }); const on = 1 - cl((a - GIFT.in + 0.08) / 0.12); this.heart(x, p, t, on); this.glyph(x, p.x, p.y - p.s * 0.06, p.s * 0.92, on);
      } else if (a >= GIFT.out || calm) { // nắp mở, chữ sáng bay lên
        const k = calm ? 1 : cl((a - GIFT.out) / (GIFT.up - GIFT.out)), e = 1 - (1 - k) ** 3; Object.assign(p, { x: B.x + side * u * 0.24 * e, y: mix(mouth + B.scale * 0.5, B.y - B.scale * 1.3, e) + (calm ? 0 : Math.sin(t * 2.6) * u * 0.01 * k), s: mix(u * 0.05, u * 0.17, back(k)) });
        for (let i = 0; i < 14 && !calm; i++) { const v = (t * 0.7 + i / 14) % 1, n = i * 2.4 + t; dot(x, p.x + Math.cos(n) * p.s * (0.5 + v * 0.5), p.y + Math.sin(n) * p.s * (0.5 + v * 0.5), u * 0.014 * (1 - v), [255, 224, 140], k * (1 - v)); } this.glyph(x, p.x, p.y, p.s, cl(k * 5), 0.75);
      }
    } else if (this.mode === 'climb' && !calm && env.tree) this.climb(x, t, env.tree, u);
  }
  climb(x, t, tree, u) { // theo cây mọc mà lượn vòng quanh tán, tới hàng chữ đầu thì nhập vào
    const a = this.age, f = this.from, p = this.p, top = tree.rows[0], T = tree.T, down = eio(cl(a / 0.95)), k = eio(cl((a - 0.8) / (T.name + 0.05 - 0.8))), low = tree.baseY - tree.fs * 0.6, y = mix(low, top.y, k), ang = k * TAU * 2, near = 1 - cl((k - 0.8) / 0.2), depth = Math.cos(ang), gone = cl((a - T.name - 0.12) / 0.25);
    if (gone >= 1) return; const half = mix(tree.maxHW, top.hw, k) * 0.95; p.x = mix(f.x, tree.cx + Math.sin(ang) * half * near, down); p.y = mix(f.y, y, down); p.s = mix(f.s, mix(tree.fs * 1.5, tree.fs * 1.05, k) * (1 + 0.16 * depth * near), down); const on = (1 - 0.5 * cl(-depth) * near) * (1 - gone);
    this.trail.push([p.x, p.y]); if (this.trail.length > 26) this.trail.shift(); this.trail.forEach(([X, Y], i) => { const v = i / this.trail.length; dot(x, X + Math.sin(i * 2.1 + t * 3) * u * 0.006, Y + (1 - v) * u * 0.02, u * 0.02 * v + 1, [255, 220, 130], 0.7 * v * on); });
    this.glyph(x, p.x, p.y, p.s, on, 0.8); if (gone) for (let i = 0; i < 12; i++) { const n = i / 12 * TAU; dot(x, p.x + Math.cos(n) * p.s * (0.5 + gone), p.y + Math.sin(n) * p.s * (0.5 + gone), u * 0.018, [255, 232, 160], 1 - gone); }
  }
}
