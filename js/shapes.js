// Các hình hạt và cách vẽ chúng trên canvas 2D. Đơn vị khoảng -1..1, y hướng xuống, z hướng về người xem.
const TAU = Math.PI * 2;
function rng(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const C = {
  gold: [255, 200, 80], goldHi: [255, 236, 170], goldLo: [226, 146, 38],
  snow: [236, 242, 255], snowLo: [156, 176, 226], red: [236, 52, 62], redLo: [176, 24, 46],
  orange: [255, 140, 44], wood: [168, 96, 52]
};
const pick = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const pt = (x, y, z, c, nx, ny, nz, o) => Object.assign({ x, y, z, c, nx: nx || 0, ny: ny || 0, nz: nz == null ? 1 : nz, s: 1 }, o);
function onSphere(R, cx, cy, cz, r, c, o) {
  const u = R() * 2 - 1, a = R() * TAU, q = Math.sqrt(1 - u * u), nx = q * Math.cos(a), nz = q * Math.sin(a);
  return pt(cx + nx * r, cy + u * r, cz + nz * r, c, nx, u, nz, o);
}

function crown(R) {
  const k = R(), a = R() * TAU, N = 7, rad = y => 0.84 + (0.45 - y) * 0.16, frac = v => v - Math.floor(v);
  const at = (y, c) => { const r = rad(y); return pt(Math.sin(a) * r, y, Math.cos(a) * r, c, Math.sin(a), 0, Math.cos(a)); };
  if (k < 0.34) { const e = R(); return at(e < 0.3 ? 0.46 : e < 0.6 ? 0.18 : 0.18 + R() * 0.28, pick(C.gold, C.goldHi, e < 0.6 ? 0.7 : R() * 0.3)); } // vành
  if (k < 0.82) { // gai nhọn
    const top = 0.14 - Math.pow(1 - Math.abs(frac(a / TAU * N + 0.5) * 2 - 1), 1.15) * 0.86;
    return at(R() < 0.42 ? top + R() * 0.04 : top + R() * (0.18 - top), pick(C.goldLo, C.goldHi, R()));
  }
  const b = Math.floor(R() * N) / N * TAU;
  if (k < 0.93) { const r = rad(-0.8); return onSphere(R, Math.sin(b) * r, -0.8, Math.cos(b) * r, 0.085, C.goldHi, { s: 1.15 }); }
  const r = rad(0.32) + 0.02, b2 = b + TAU / N / 2;
  return Object.assign(onSphere(R, Math.sin(b2) * r, 0.32, Math.cos(b2) * r, 0.065, C.red), { nx: Math.sin(b2), ny: 0, nz: Math.cos(b2) });
}

function star(R) {
  const k = Math.floor(R() * 10), v = i => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.46 : 1.05; return [Math.cos(a) * r, Math.sin(a) * r]; }, A = v(k), B = v(k + 1);
  let u = R(), w = R(); if (u + w > 1) { u = 1 - u; w = 1 - w; }
  if (R() < 0.3) w = 1 - u;
  const sg = R() < 0.5 ? -1 : 1;
  return pt(A[0] * u + B[0] * w, A[1] * u + B[1] * w, sg * 0.34 * (1 - u - w), k % 2 ? pick(C.gold, C.goldHi, 0.75) : pick(C.goldLo, C.gold, 0.45), 0, 0, sg);
}

function heart(R) {
  const t = R() * TAU, u = R() < 0.25 ? 1 : Math.sqrt(R()), sg = R() < 0.5 ? -1 : 1;
  const x = Math.pow(Math.sin(t), 3) * u, y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16 * u;
  const hi = Math.max(0, 1 - Math.hypot(x + 0.42, y + 0.42) * 1.9);
  return pt(x, y, sg * 0.46 * Math.sqrt(1 - u * u), pick(pick(C.redLo, C.red, R() * 0.6 + 0.4), [255, 214, 214], hi), 0, 0, sg);
}

function snowman(R) {
  const k = R();
  const hole = (p, cy) => cy < 0 // chỗ trống làm mắt, miệng, cúc áo
    ? Math.hypot(Math.abs(p.x) - 0.15, p.y + 0.6) < 0.062 || (p.y > -0.42 && p.y < -0.36 && Math.abs(p.x) < 0.17)
    : Math.abs(p.x) < 0.055 && [0.18, 0.42, 0.66].some(b => Math.abs(p.y - b) < 0.05);
  const ball = (cy, r) => { let p, n = 0; do { p = onSphere(R, 0, cy, 0, r, C.snow); n++; } while (n < 12 && p.nz > 0.3 && hole(p, cy)); p.c = pick(C.snow, C.snowLo, Math.max(0, p.ny * 0.6 + p.nx * 0.35)); return p; };
  if (k < 0.52) return ball(0.42, 0.62);
  if (k < 0.78) return ball(-0.5, 0.4);
  if (k < 0.91) { // khăn
    if (R() < 0.68) { const a = R() * TAU, b = R() * TAU, r = 0.36 + Math.cos(b) * 0.075; return pt(Math.sin(a) * r, -0.15 + Math.sin(b) * 0.075, Math.cos(a) * r, pick(C.red, C.redLo, R() * 0.5), Math.sin(a), 0, Math.cos(a), { s: 1.05 }); }
    const v = R(); return pt(0.2 + R() * 0.13 + v * 0.06, -0.12 + v * 0.4, 0.42 + v * 0.14, R() < 0.2 ? C.snow : C.red, 0.2, 0, 1);
  }
  if (k < 0.95) { const v = R(), a = R() * TAU, r = (1 - v) * 0.06; return pt(Math.cos(a) * r + v * 0.06, -0.5 + Math.sin(a) * r, 0.38 + v * 0.3, C.orange, 0, 0, 1, { s: 1.1 }); }
  const v = R(), sg = R() < 0.5 ? -1 : 1; return pt(sg * (0.55 + v * 0.45), 0.2 - v * 0.34 + (v > 0.7 && R() < 0.4 ? -0.08 : 0), 0.08, C.wood, 0, 0, 1);
}

function globe(R) {
  const k = R();
  if (k < 0.36) return onSphere(R, 0, -0.14, 0, 0.94, [196, 222, 255], { fres: 1 });
  if (k < 0.56) { const a = R() * TAU, v = R(), r = 0.62 + v * 0.2; return pt(Math.sin(a) * r, 0.74 + v * 0.36, Math.cos(a) * r, v < 0.14 || v > 0.86 ? C.goldHi : pick(C.red, C.redLo, R()), Math.sin(a), 0, Math.cos(a)); }
  if (k < 0.64) { const a = R() * TAU, r = Math.sqrt(R()) * 0.72; return pt(Math.sin(a) * r, 0.44 + r * r * 0.1, Math.cos(a) * r, C.snow, 0, -1, 0.4); }
  if (k < 0.72) { const p = onSphere(R, 0, -0.14, 0, 0.82 * Math.cbrt(R()), C.snow, { flake: 1, s: 1.2 }); p.nz = 1; return p; }
  const p = snowman(R); p.x *= 0.56; p.y = p.y * 0.56 - 0.12; p.z *= 0.56; return p;
}

function gift(R) {
  const box = (hx, y0, y1, o) => {
    const f = R(), e = R() * 2 - 1, s = R() < 0.2 ? Math.sign(e) : e, y = y0 + (y1 - y0) * R(), c = Math.abs(e) < 0.17 ? pick(C.gold, C.goldHi, R()) : pick(C.red, C.redLo, R() * 0.8);
    if (f < 0.4) return pt(s * hx, y, hx, c, 0, 0, 1, o);
    if (f < 0.66) return pt(hx, y, s * hx, c, 1, 0, 0, o);
    if (f < 0.92) return pt(-hx, y, s * hx, c, -1, 0, 0, o);
    return pt(s * hx, y, -hx, c, 0, 0, -1, o);
  };
  const k = R();
  if (k < 0.6) return box(0.72, -0.3, 0.8);
  if (k < 0.71) return box(0.8, -0.52, -0.3, { lid: 1 });
  if (k < 0.9) { const x = R() * 2 - 1, z = R() * 2 - 1; return pt(x * 0.8, -0.52, z * 0.8, Math.abs(x) < 0.17 || Math.abs(z) < 0.17 ? C.goldHi : C.red, 0, -1, 0, { lid: 1 }); }
  const a = R() * TAU, sg = R() < 0.5 ? -1 : 1; // nơ
  return pt(sg * (0.24 + Math.cos(a) * 0.24), -0.73 - Math.sin(a) * 0.16, (R() - 0.5) * 0.16 + Math.sin(a) * 0.08, pick(C.gold, C.goldHi, R()), 0, 0, 1, { lid: 1, s: 1.1 });
}

function dust(R) { const p = onSphere(R, 0, 0, 0, 0.3 + 1.1 * Math.pow(R(), 1.6), pick(C.snow, C.goldHi, R())); p.nz = 1; return p; }

const gens = { crown, star, heart, snowman, globe, gift, dust }, cache = {};
function make(name, n, seed) {
  const key = `${name}_${n}_${seed || 1}`; if (cache[key]) return cache[key];
  const R = rng((seed || 1) * 7919 + n);
  return (cache[key] = Array.from({ length: n }, () => Object.assign(gens[name](R), { ph: R() * TAU, d: R(), dx: R() * 2 - 1, dy: R() * 2 - 1 })));
}

// Chấm sáng: mọi màu nằm chung một ảnh để card đồ họa vẽ gộp được
const LV = 13, CELL = 24, GAP = 26, COLS = 47, atlas = document.createElement('canvas'); atlas.width = COLS * GAP; atlas.height = Math.ceil(LV ** 3 / COLS) * GAP;
(function () {
  const x = atlas.getContext('2d');
  for (let i = 0; i < LV ** 3; i++) {
    const m = [Math.floor(i / LV / LV), Math.floor(i / LV) % LV, i % LV].map(v => Math.round(v * 255 / (LV - 1))), hi = m.map(v => Math.round(v + (255 - v) * 0.55));
    x.save(); x.translate((i % COLS) * GAP, Math.floor(i / COLS) * GAP); const g = x.createRadialGradient(12, 12, 0, 12, 12, 12);
    g.addColorStop(0, `rgba(${hi},1)`); g.addColorStop(0.22, `rgba(${m},.95)`); g.addColorStop(0.42, `rgba(${m},.26)`); g.addColorStop(1, `rgba(${m},0)`); x.fillStyle = g; x.fillRect(0, 0, CELL, CELL); x.restore();
  }
})();
const lv = v => v <= 0 ? 0 : v >= 255 ? LV - 1 : (v * (LV - 1) / 255 + 0.5) | 0;
function dot(ctx, x, y, size, c, a) {
  if (a <= 0.01) return; const i = (lv(c[0]) * LV + lv(c[1])) * LV + lv(c[2]), d = size * 2.4;
  ctx.globalAlpha = a > 1 ? 1 : a; ctx.drawImage(atlas, (i % COLS) * GAP, ((i / COLS) | 0) * GAP, CELL, CELL, x - d / 2, y - d / 2, d, d);
}

// v: { x, y, scale, ry, rx, rz, open, t }
function project(p, v, o) {
  let { x, y, z, nx, ny, nz } = p, a, b, c, s;
  if (p.flake) { y = ((y + 1.1 + v.t * 0.16 + p.d) % 1.5) - 0.98; const lim = Math.sqrt(Math.max(0, 0.72 - (y + 0.14) ** 2)); x = Math.max(-lim, Math.min(lim, x + Math.sin(v.t + p.ph) * 0.05)); }
  if (p.lid && v.open) { // nắp xoay quanh cạnh sau
    c = Math.cos(v.open * 1.95); s = Math.sin(v.open * 1.95); const dy = y + 0.3, dz = z + 0.8, m = ny;
    y = -0.3 + dy * c - dz * s; z = -0.8 + dy * s + dz * c; ny = m * c - nz * s; nz = m * s + nz * c;
  }
  c = Math.cos(v.ry || 0); s = Math.sin(v.ry || 0); a = x * c + z * s; z = -x * s + z * c; x = a; a = nx * c + nz * s; nz = -nx * s + nz * c; nx = a;
  c = Math.cos(v.rx || 0); s = Math.sin(v.rx || 0); a = y * c - z * s; z = y * s + z * c; y = a; nz = ny * s + nz * c;
  if (v.rz) { c = Math.cos(v.rz); s = Math.sin(v.rz); a = x * c - y * s; y = x * s + y * c; x = a; }
  b = 1 / (1 - z * 0.16); o.x = v.x + x * v.scale * b; o.y = v.y + y * v.scale * b; o.k = b;
  o.a = p.fres ? 0.1 + 0.95 * Math.pow(1 - Math.min(1, Math.abs(nz)), 1.7) : nz > 0.08 ? 1 : nz > -0.1 ? 0.45 : 0.1;
  if (p.lid && v.open) o.a = Math.max(o.a, 0.8 * v.open); // nắp mở thấy cả mặt trong
  return o;
}
const A = {}, B = {};
function cloud(ctx, pts, v, size, alpha) { for (const p of pts) { project(p, v, A); dot(ctx, A.x, A.y, size * p.s * A.k, p.c, alpha * A.a * (0.8 + 0.2 * Math.sin(v.t * 3 + p.ph))); } }
// Như cloud, nhưng lưu sẵn ảnh theo góc xoay: rẻ hơn nhiều khi hình đã đứng yên
const stills = new Map();
function cloudStill(ctx, pts, v, size, alpha) {
  if (alpha <= 0.01) return;
  const q = Math.round((v.ry || 0) * 14), sc = Math.max(4, Math.round(v.scale * 1.08 / 4) * 4), d = v.d || Math.min(2, window.devicePixelRatio || 1), R = sc * 1.75;
  let set = stills.get(pts); if (!set) stills.set(pts, (set = new Map()));
  const key = `${q}_${sc}_${v.rx}_${Math.round(size * 10)}_${d}`; let im = set.get(key);
  if (!im) {
    if (set.size > 60) set.clear();
    im = document.createElement('canvas'); im.width = im.height = Math.ceil(R * 2 * d); const x = im.getContext('2d'); x.scale(d, d);
    cloud(x, pts, { x: R, y: R, scale: sc, ry: q / 14, rx: v.rx, t: 0 }, size * sc / v.scale, 1); set.set(key, im);
  }
  const k = v.scale / sc; ctx.save(); ctx.globalAlpha = Math.min(1, alpha); ctx.translate(v.x, v.y); ctx.rotate(v.rz || 0); ctx.drawImage(im, -R * k, -R * k, R * 2 * k, R * 2 * k); ctx.restore();
  for (let i = 0; i < 12; i++) { // vài hạt lấp lánh để hình không bị chết
    const p = pts[(i * 37) % pts.length], s = Math.sin(v.t * 2.4 + i * 1.9); if (s < 0.5) continue;
    project(p, v, A); if (A.a > 0.5) dot(ctx, A.x, A.y, size * 1.9, [255, 250, 226], (s - 0.5) * 2 * alpha);
  }
}
const eio = u => u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, cl = v => v < 0 ? 0 : v > 1 ? 1 : v;
export { rng, make, cloud, cloudStill, dot, pick, cl, eio, TAU };
