import { NHE } from './nhe.js';
// Bàn tay hướng dẫn: hạt tụ lại thành nét sáng, làm cử chỉ, rồi vỡ ra
import { rng, dot, cl } from './shapes.js';
const small = NHE || globalThis.navigator?.deviceMemory <= 4 || globalThis.navigator?.hardwareConcurrency <= 4;
const GOLD = '#ffd98a', S = small ? 240 : 340, LW = small ? 5 : 7;
// gốc x, y, góc, dài, dày: cái, trỏ, giữa, áp út, út
const FING = [[-0.36, 0.5, -0.82, 0.74, 0.24], [-0.32, 0, -0.13, 0.92, 0.215], [-0.1, -0.07, -0.02, 1.04, 0.225], [0.125, -0.03, 0.09, 0.95, 0.215], [0.335, 0.1, 0.24, 0.74, 0.185]];
const UP = { open: [1, 1, 1, 1, 1], v: [0, 1, 1, 0, 0], point: [0, 1, 0, 0, 0] };
const mk = n => { const c = document.createElement('canvas'); c.width = c.height = n; return c; };
const off = mk(S), ox = off.getContext('2d', { willReadFrequently: true }), side = mk(S), sx = side.getContext('2d');

function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
// vẽ hợp các khối rồi khoét lõi: chỉ còn viền ngoài
function union(x, u, items) {
  for (const pass of [0, 1]) {
    x.globalCompositeOperation = pass ? 'destination-out' : 'source-over'; x.strokeStyle = x.fillStyle = GOLD; x.lineCap = x.lineJoin = 'round';
    for (const it of items) {
      if (pass && it.w * u <= LW) continue; // nét mảnh như mắt, miệng thì không khoét lõi
      if (it.box) { const [a, b, w, h, r] = it.box, g = pass ? -LW / 2 : LW / 2; rr(x, a * u - g, b * u - g, w * u + g * 2, h * u + g * 2, Math.max(2, r * u + g)); x.fill(); }
      else { x.lineWidth = it.w * u + (pass ? -LW : LW); x.beginPath(); it.path(x, u); x.stroke(); }
    }
  }
  x.globalCompositeOperation = 'source-over';
}
const seg = (a, b, c, d, w) => ({ w, path: (x, u) => { x.moveTo(a * u, b * u); x.lineTo(c * u + 0.01, d * u); } });

function palm(x, u, up, f) {
  const items = [{ box: [-0.45, -0.1, 0.9, 1.02, 0.3] }, { box: [-0.3, 0.7, 0.6, 0.62, 0.12] }], curl = [];
  FING.forEach(([bx, by, an, len, w], i) => {
    const k = up[i] ? 1 : 1 - f, spread = up === UP.v ? (i === 1 ? -0.1 * f : i === 2 ? 0.16 * f : 0) : 0, a = an + spread;
    if (i === 0 && !up[0]) { // ngón cái gập vào lòng bàn tay
      items.push(seg(bx, by, bx + Math.sin(a) * len * k, by - Math.cos(a) * len * k, w)); if (f > 0.5) curl.push(seg(-0.34, 0.56, 0.12, 0.4, w * 0.95)); return;
    }
    const L = len * (0.12 + 0.88 * k); items.push(seg(bx, by, bx + Math.sin(a) * L, by - Math.cos(a) * L, w));
    if (!up[i] && f > 0.5) curl.unshift(seg(bx, by + 0.02, bx * 0.92, by + 0.34, w * 0.98));
  });
  union(x, u, items); x.globalAlpha = cl((f - 0.5) * 2); curl.forEach(c => union(x, u, [c])); x.globalAlpha = 1;
}
function thumb(x, u, f) {
  union(x, u, [{ box: [-0.46, -0.14, 0.84, 0.92, 0.24] }, { box: [-0.98, 0.04, 0.7, 0.6, 0.1] }, seg(-0.24, 0.02, -0.2 + 0.05 * f, -0.1 - 0.72 * f, 0.27)]);
  for (let i = 0; i < 4; i++) union(x, u, [seg(-0.02, i * 0.213, 0.36 - (i === 3 ? 0.06 : 0), i * 0.213, 0.2)]);
}
function cheek(x, u, f) { // khuôn mặt cười, ngón trỏ chọc vào má
  const arc = (a, b, r, s, e, w) => ({ w, path: (c, k) => { c.moveTo((a + Math.cos(s) * r) * k, (b + Math.sin(s) * r) * k); c.arc(a * k, b * k, r * k, s, e); } });
  x.save(); x.translate(-0.42 * u, 0.5 * u); union(x, u, [{ box: [-0.72, -1.55, 1.44, 1.7, 0.7] }]); for (const d of [-1, 1]) union(x, u, [seg(d * 0.27, -0.94, d * 0.27, -0.86, 0.07)]); union(x, u, [arc(0, -0.62, 0.24, 0.35, Math.PI - 0.35, 0.02)]);
  x.translate((1.13 + (1 - f) * 0.22) * u, (-0.36 + (1 - f) * 0.12) * u); x.rotate(-0.9); palm(x, u * 0.62, UP.point, 1); x.restore();
}
function chin(x, u, f) { // khuôn mặt cười, bàn tay vuốt cằm
  const arc = (a, b, r, s, e, w) => ({ w, path: (c, k) => { c.moveTo((a + Math.cos(s) * r) * k, (b + Math.sin(s) * r) * k); c.arc(a * k, b * k, r * k, s, e); } });
  union(x, u, [{ box: [-0.62, -1.42, 1.24, 1.5, 0.6] }]); for (const d of [-1, 1]) union(x, u, [seg(d * 0.23, -0.86, d * 0.23, -0.8, 0.07)]); union(x, u, [arc(0, -0.62, 0.22, 0.35, Math.PI - 0.35, 0.02)]);
  x.save(); x.translate(0.2 * u, (0.3 + f * 0.3) * u); x.rotate(-0.22); palm(x, u * 0.6, UP.open, 0); x.restore();
}
function okay(x, u) { // ngón cái và ngón trỏ chụm thành vòng tròn
  const items = [{ box: [-0.4, -0.1, 0.85, 1.02, 0.3] }, { box: [-0.28, 0.7, 0.58, 0.62, 0.12] }]; for (const [bx, by, an, len, w] of FING.slice(2)) items.push(seg(bx, by, bx + Math.sin(an + 0.1) * len, by - Math.cos(an + 0.1) * len, w)); union(x, u, items);
  union(x, u, [{ w: 0.18, path: (c, k) => { c.moveTo(-0.16 * k, -0.02 * k); c.arc(-0.53 * k, -0.02 * k, 0.37 * k, 0, Math.PI * 2); } }]);
}
const KINDS = {
  ok: { f: okay, u: 0.27 }, palm: { f: (x, u) => palm(x, u, UP.open, 0), u: 0.27 },
  chin: { f: chin, u: 0.27 },
  v: { f: (x, u, k) => palm(x, u, UP.v, k), u: 0.3 }, point: { f: (x, u, k) => palm(x, u, UP.point, k), u: 0.3 },
  palms: { f: (x, u) => palm(x, u, UP.open, 0), u: 0.215, pair: 1.1, flip: 1 }, thumbs: { f: (x, u, k) => thumb(x, u, k), u: 0.24, pair: 0.86 }, thumb: { f: (x, u, k) => thumb(x, u, k), u: 0.3 },
  cheek: { f: cheek, u: 0.27 }
};
function paint(kind, fold) {
  const K = KINDS[kind], u = K.u * S;
  ox.setTransform(1, 0, 0, 1, 0, 0); ox.globalAlpha = 1; ox.globalCompositeOperation = 'source-over'; ox.clearRect(0, 0, S, S);
  if (K.pair == null) { ox.translate(S / 2, S * 0.53); K.f(ox, u, fold); }
  else for (const m of [1, -1]) {
    sx.setTransform(1, 0, 0, 1, 0, 0); sx.clearRect(0, 0, S, S); sx.translate(S / 2, S * 0.53); sx.scale(m, 1); sx.translate(-K.pair * u, 0); if (K.flip) sx.scale(-1, 1);
    K.f(sx, u, fold); ox.drawImage(side, 0, 0);
  }
  ox.setTransform(1, 0, 0, 1, 0, 0);
  return off;
}
// Bàn tay kèm quầng sáng, lưu sẵn theo từng nấc gập ngón
const G = S + 60, glowCache = {};
function glowing(kind, fold) {
  const q = ['palms', 'palm', 'ok'].includes(kind) ? 0 : Math.round(fold * 16), key = kind + q; if (glowCache[key]) return glowCache[key];
  const c = mk(G), x = c.getContext('2d'), hand = paint(kind, q / 16); x.shadowColor = 'rgba(38,16,52,.9)'; x.shadowBlur = 14; x.drawImage(hand, 30, 30); x.drawImage(hand, 30, 30); /* viền tối để tay vàng vẫn rõ trên mặt sáng */ x.shadowColor = 'rgba(255,186,72,.85)'; x.shadowBlur = 20; x.drawImage(hand, 30, 30); return (glowCache[key] = c);
}
const dustCache = {};
function dustOf(kind) {
  if (dustCache[kind]) return dustCache[kind];
  paint(kind, 1); const d = ox.getImageData(0, 0, S, S).data, pool = [], R = rng(31);
  for (let i = 3, n = 0; i < d.length; i += 4, n++) if (d[i] > 160) pool.push(n);
  return (dustCache[kind] = Array.from({ length: 320 }, () => { const n = pool[Math.floor(R() * pool.length)], a = R() * 6.28, r = 0.35 + R() * 0.5; return [(n % S) / S - 0.5, Math.floor(n / S) / S - 0.5, Math.cos(a) * r, Math.sin(a) * r, R(), R() * 6.28]; }));
}

// gather 0..1: hạt tụ lại. fold 0..1: gập ngón. burst 0..1: vỡ ra khi làm đúng
export function drawGuide(ctx, kind, cx, cy, size, { gather, fold, burst, alpha = 1 }, t) {
  const line = cl((gather - 0.75) * 4) * (1 - cl(burst * 2.4)) * alpha, b = 1 - Math.pow(1 - burst, 3);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const [x, y, dx, dy, d, ph] of dustOf(kind)) {
    const g = 1 - gather, keep = line > 0.5 && !burst ? (d < 0.26 ? 0.9 : 0) : 1;
    dot(ctx, cx + (x + dx * g + dx * b * 0.8) * size, cy + (y + dy * g + (dy - 0.25) * b * 0.8) * size, (1.7 + d * 1.3) * (1 + burst * 0.5), [255, 214, 130], keep * alpha * (0.35 + gather * 0.6) * (1 - burst) * (0.7 + 0.3 * Math.sin(t * 4 + ph)));
  }
  if (line > 0) {
    const z = size * G / S * (1 + 0.04 * fold), im = glowing(kind, fold), put = a => { ctx.globalAlpha = a; ctx.drawImage(im, cx - z / 2, cy - z / 2, z, z); };
    ctx.globalCompositeOperation = 'source-over'; put(line); if (burst) { ctx.globalCompositeOperation = 'lighter'; put(line); }
  }
  ctx.restore();
}
// Vẽ sẵn để lần hiện đầu không khựng
export function* warmGuide(kind) {
  yield () => dustOf(kind);
  const steps = ['palms', 'palm', 'ok'].includes(kind) ? 0 : 16;
  for (let i = 0; i <= steps; i++) yield () => glowing(kind, i / 16);
}
