import { NHE } from './nhe.js';
// Các hình hạt và cách vẽ chúng trên canvas 2D. Đơn vị khoảng -1..1, y hướng xuống, z hướng về người xem.
const TAU = Math.PI * 2, eio = u => u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, cl = v => v < 0 ? 0 : v > 1 ? 1 : v;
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
  orange: [255, 140, 44], coal: [34, 26, 48], pink: [255, 112, 164], pinkHi: [255, 206, 224], pinkLo: [214, 52, 118], wood: [168, 96, 52]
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
  if (u > 0.9) return pt(x, y, sg * 0.46 * Math.sqrt(1 - u * u), pick([255, 206, 170], C.goldHi, R()), 0, 0, sg, { s: 1.1 });
  return pt(x, y, sg * 0.46 * Math.sqrt(1 - u * u), pick(pick(C.redLo, C.red, R() * 0.6 + 0.4), [255, 214, 214], hi), 0, 0, sg);
}

function snowman(R) {
  const k = R();
  const hole = (p, cy) => cy < 0 // chỗ trống làm mắt, miệng, cúc áo
    ? Math.hypot(Math.abs(p.x) - 0.15, p.y + 0.6) < 0.062 || (p.y > -0.42 && p.y < -0.36 && Math.abs(p.x) < 0.17)
    : Math.abs(p.x) < 0.055 && [0.18, 0.42, 0.66].some(b => Math.abs(p.y - b) < 0.05);
  const ball = (cy, r) => { let p, n = 0; do { p = onSphere(R, 0, cy, 0, r, C.snow); n++; } while (n < 12 && p.nz > 0.3 && hole(p, cy)); p.c = pick(C.snow, C.snowLo, Math.max(0, p.ny * 0.6 + p.nx * 0.35)); return p; };
  if (k < 0.44) return ball(0.42, 0.62);
  if (k < 0.64) return ball(-0.5, 0.4);
  if (k < 0.74) { // khăn
    if (R() < 0.68) { const a = R() * TAU, b = R() * TAU, r = 0.36 + Math.cos(b) * 0.075; return pt(Math.sin(a) * r, -0.15 + Math.sin(b) * 0.075, Math.cos(a) * r, pick(C.red, C.redLo, R() * 0.5), Math.sin(a), 0, Math.cos(a), { s: 1.05 }); }
    const v = R(); return pt(0.2 + R() * 0.13 + v * 0.06, -0.12 + v * 0.4, 0.42 + v * 0.14, R() < 0.2 ? C.snow : C.red, 0.2, 0, 1);
  }
  if (k < 0.77) { const v = R(), a = R() * TAU, r = (1 - v) * 0.06; return pt(Math.cos(a) * r + v * 0.06, -0.5 + Math.sin(a) * r, 0.38 + v * 0.3, C.orange, 0, 0, 1, { s: 1.1 }); }
  if (k < 0.81) { // mắt, cúc áo bằng than
    const e = Math.floor(R() * 5), a = R() * TAU, r = Math.sqrt(R()) * 0.05, [x, y, z] = e < 2 ? [e ? 0.15 : -0.15, -0.6, 0.38] : [0, 0.18 + (e - 2) * 0.24, e === 2 ? 0.58 : 0.63]; return pt(x + Math.cos(a) * r, y + Math.sin(a) * r, z, C.coal, 0, 0, 1);
  }
  if (k < 0.83) { const a = R() * TAU, r = Math.sqrt(R()) * 0.06; return pt((R() < 0.5 ? -1 : 1) * 0.25 + Math.cos(a) * r, -0.46 + Math.sin(a) * r * 0.6, 0.34, [255, 150, 150], 0, 0, 1); }
  if (k < 0.96) { // mũ len
    const a = R() * TAU, e = R();
    if (e < 0.3) return pt(Math.sin(a) * 0.37, -0.74 + (R() - 0.5) * 0.11, Math.cos(a) * 0.37, C.snow, Math.sin(a), 0, Math.cos(a), { s: 1.1 });
    if (e < 0.42) return onSphere(R, -0.1, -1.1, 0, 0.1, C.snow, { s: 1.1 });
    const v = R(), r = 0.35 * Math.sqrt(1 - v * v); return pt(Math.sin(a) * r - 0.1 * v, -0.76 - v * 0.3, Math.cos(a) * r, pick(C.red, C.redLo, Math.sin(a * 9) * 0.5 + 0.5), Math.sin(a), -v, Math.cos(a));
  }
  const v = R(), sg = R() < 0.5 ? -1 : 1; return pt(sg * (0.55 + v * 0.45), 0.2 - v * 0.34 + (v > 0.7 && R() < 0.4 ? -0.08 : 0), 0.08, C.wood, 0, 0, 1);
}

function globe(R) {
  const k = R();
  if (k < 0.3) return onSphere(R, 0, -0.14, 0, 0.94, [196, 222, 255], { fres: 1 });
  if (k < 0.44) { const a = R() * TAU, v = R(), r = 0.62 + v * 0.2; return pt(Math.sin(a) * r, 0.74 + v * 0.36, Math.cos(a) * r, v < 0.14 || v > 0.86 ? C.goldHi : pick(C.red, C.redLo, R()), Math.sin(a), 0, Math.cos(a)); }
  if (k < 0.5) { const a = R() * TAU, r = Math.sqrt(R()) * 0.72; return pt(Math.sin(a) * r, 0.44 + r * r * 0.1, Math.cos(a) * r, C.snow, 0, -1, 0.4); }
  if (k < 0.6) { const p = onSphere(R, 0, -0.14, 0, 0.82 * Math.cbrt(R()), C.snow, { flake: 1, s: 1.2 }); p.nz = 1; return p; }
  const p = snowman(R); p.x *= 0.56; p.y = p.y * 0.56 - 0.12; p.z *= 0.56; return p;
}

// Nơ nằm quanh gốc tọa độ: hai cánh phồng, nút giữa, hai dải đuôi
function ribbon(R, lo, mid, hi, tail) {
  const k = R(), sg = R() < 0.5 ? -1 : 1;
  if (k < 0.72 - tail * 0.16) {
    const u = Math.pow(R(), 0.8), e = R(), v = e < 0.22 ? Math.sign(R() - 0.5) : R() * 2 - 1, h = 0.1 + 0.36 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.78)), 0.8), fold = Math.sin(v * 7) * (1 - u);
    return pt(sg * (0.1 + u * 0.82), v * h - u * 0.1, 0.26 * Math.sqrt(1 - v * v) * Math.sin(Math.PI * u) + 0.05, e < 0.22 || u > 0.94 ? hi : pick(pick(lo, mid, 0.5 + fold * 0.5), hi, Math.max(0, 0.6 - Math.abs(v + 0.4)) * u), 0, 0, 1, { s: e < 0.22 ? 1.15 : 1 });
  }
  if (k < 0.72 + 0.28 * (1 - tail)) { const p = onSphere(R, 0, 0, 0.08, 1, mid); p.x *= 0.15; p.y *= 0.19; p.z = 0.08 + p.nz * 0.16; p.c = pick(mid, hi, Math.max(0, -p.ny)); return p; }
  const t = R(), w = R() * 2 - 1; return pt(sg * (0.1 + t * 0.34) + w * 0.1, 0.1 + t * 0.52 - (t > 0.8 ? Math.abs(1 - Math.abs(w)) * 0.12 : 0), 0.12 + t * 0.06, Math.abs(w) > 0.8 ? hi : pick(lo, mid, 0.5 + 0.5 * Math.sin(t * 8 + w * 2)), 0, 0, 1);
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
  const p = ribbon(R, C.goldLo, C.gold, C.goldHi, 0); return Object.assign(p, { x: p.x * 0.62, y: p.y * 0.62 - 0.78, z: p.z * 0.62, lid: 1 });
}

function dust(R) { const p = onSphere(R, 0, 0, 0, 0.3 + 1.1 * Math.pow(R(), 1.6), pick(C.snow, C.goldHi, R())); p.nz = 1; return p; }

// ---- Đồ đội đầu: cùng hệ tọa độ với vương miện, vành ngồi ở y 0,2 tới 0,45, bán kính khoảng 0,86
function bow(R) { const p = ribbon(R, C.pinkLo, C.pink, C.pinkHi, 1); p.x *= 1.02; p.y = p.y * 1.02 - 0.12; p.z += 0.42; return p; }
function wreath(R) {
  const k = R(), ring = a => [Math.sin(a) * 0.88, 0.3 - 0.13 * Math.cos(a), Math.cos(a) * 0.88];
  if (k < 0.2) { const p = star(R); return Object.assign(p, { x: p.x * 0.4, y: p.y * 0.4 - 0.2, z: p.z * 0.4 + 0.98, nz: 1, s: 1.15 }); }
  if (k < 0.36) { // chùm quả đỏ
    const i = Math.floor(R() * 8), a = (i + 0.5) / 8 * TAU, [x, y, z] = ring(a), p = onSphere(R, x * 1.1, y, z * 1.1, R() < 0.3 ? 0.05 : 0.1, C.red); if (R() < 0.18) p.c = C.goldHi; return Object.assign(p, { nx: Math.sin(a), nz: Math.cos(a) });
  }
  const a = R() * TAU, [x, y, z] = ring(a), b = R() * TAU, q = 0.05 + Math.sqrt(R()) * 0.15; // lá thông
  return pt(x + Math.sin(a) * Math.cos(b) * q, y + Math.sin(b) * q, z + Math.cos(a) * Math.cos(b) * q, k > 0.95 ? C.goldHi : pick([16, 104, 72], [120, 226, 150], Math.pow(R(), 1.4) * 0.7 + (q > 0.15 ? 0.3 : 0)), Math.sin(a), 0, Math.cos(a), { s: k > 0.95 ? 1.5 : 1 });
}
function santa(R) {
  const k = R(), a = R() * TAU;
  if (k < 0.3) { const b = R() * TAU, r = 0.86 + Math.cos(b) * 0.14; return pt(Math.sin(a) * r, 0.3 + Math.sin(b) * 0.15, Math.cos(a) * r, pick(C.snow, C.snowLo, Math.max(0, Math.sin(b)) * 0.6 * R()), Math.sin(a), 0, Math.cos(a), { s: 1.15 }); }
  const axis = v => [0.98 * v * v, 0.2 - 1.75 * (v - 0.52 * v * v * v)], tip = axis(1);
  if (k < 0.4) return onSphere(R, tip[0] + 0.06, tip[1] + 0.08, 0.06, 0.19, C.snow, { s: 1.1 });
  const v = 1 - Math.sqrt(R()), [x, y] = axis(v), dx = 1.96 * v, dy = -1.75 * (1 - 1.56 * v * v), l = Math.hypot(dx, dy), r = 0.82 * Math.pow(1 - v, 0.85) + 0.07, nx = -dy / l, ny = dx / l, sa = Math.sin(a);
  return pt(x + nx * sa * r, y + ny * sa * r, Math.cos(a) * r, pick(C.red, C.redLo, 0.45 + 0.45 * Math.sin(v * 16 + sa * 2)), nx * sa, ny * sa, Math.cos(a));
}

// Sừng tuần lộc hai bên đầu, và bản có thêm mũi đỏ. Mũi nằm thấp hơn vành mũ khoảng hai lần nửa bề ngang đầu
const TINES = [[0.46, 0.34, 0.74, -0.42, 0.11, 0.085], [0.74, -0.42, 0.66, -1.34, 0.085, 0.045], [0.71, -0.36, 1.2, -0.7, 0.075, 0.05], [1.2, -0.7, 1.24, -1.12, 0.05, 0.03], [0.71, -0.82, 0.34, -1.12, 0.06, 0.03], [0.69, -1.0, 1.0, -1.4, 0.055, 0.03]];
function antler(R) {
  const sg = R() < 0.5 ? -1 : 1, k = R(), [x1, y1, x2, y2, w1, w2] = TINES[k < 0.26 ? 0 : k < 0.52 ? 1 : k < 0.69 ? 2 : k < 0.79 ? 3 : k < 0.9 ? 4 : 5], v = R(), a = R() * TAU, q = R() < 0.4 ? 1 : Math.sqrt(R()), w = (w1 + (w2 - w1) * v) * q, l = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / l, ny = (x2 - x1) / l, bend = Math.sin(Math.PI * v) * 0.05, s = Math.sin(a);
  return pt(sg * (x1 + (x2 - x1) * v + nx * (s * w + bend)), y1 + (y2 - y1) * v + ny * (s * w + bend), 0.12 + Math.cos(a) * w, pick([84, 42, 18], [186, 112, 58], cl(0.5 + 0.35 * Math.cos(a + 0.6) + (R() - 0.5) * 0.35)), nx * s * sg, ny * s, Math.cos(a), { s: 1.15 });
}
function deer(R, noseY = 1.68) {
  if (R() > 0.2) return antler(R); const p = onSphere(R, 0, noseY, 0.98, 0.225 * (R() < 0.75 ? 1 : 0.6 + R() * 0.4), C.red); p.c = -p.ny - p.nx * 0.6 > 1.02 ? [255, 214, 206] : pick([255, 70, 62], [186, 10, 30], cl(0.42 + p.ny * 0.5)); p.nz = 1; p.s = 1.25; return p;
}

// Khăn quàng cổ: cùng gốc với mũ, nằm dưới cằm, có một đuôi vắt trước ngực
function scarf(R) {
  const k = R(), tone = v => Math.sin(v) > 0.25 ? pick(C.snow, C.snowLo, R() * 0.5) : pick(C.red, C.redLo, R() * 0.7);
  if (k < 0.66) { const a = (R() * 2 - 1) * 1.95, b = R() * TAU, q = R() < 0.6 ? 1 : 0.8 + R() * 0.2, r = 0.94 + Math.cos(b) * 0.2 * q, f = Math.cos(a); return pt(Math.sin(a) * r * 1.06, 3.4 + 0.16 * f + Math.sin(b) * 0.23 * q + Math.sin(a * 9) * 0.02, f * r * 0.9, tone(a * 9 + b * 0.5), Math.sin(a) * 0.5 + Math.sin(a) * Math.cos(b), Math.sin(b), f * (0.6 + 0.4 * Math.cos(b)), { s: 1.15 }); }
  const w = R() * 2 - 1; if (k < 0.95) { const v = R(); return pt(0.3 + v * 0.12 + w * 0.21, 3.5 + v * 1.35, 1.02 + 0.06 * Math.cos(w * 1.5) + Math.sin(v * 5) * 0.03, tone(v * 17), w * 0.3, 0, 1, { s: 1.15 }); }
  const i = Math.floor(R() * 6); return pt(0.42 + (i - 2.5) * 0.074 + (R() - 0.5) * 0.02, 4.86 + R() * 0.24, 1.03, pick(C.red, C.redLo, R()), 0, 0, 1);
}

// ---- Râu, ria và má hồng: gốc ở giữa miệng, 1 đơn vị bằng nửa bề ngang mặt. Chừa trống miệng
const deep = x => 0.22 - 0.75 * x * x;
function blush(R, sg) { const i = Math.floor(R() * 3) - 1, v = R() - 0.5; return pt(sg * (0.5 + i * 0.12 + v * 0.13) + (R() - 0.5) * 0.04, -0.56 + v * 0.22, deep(0.5) + 0.12, pick([255, 62, 88], [255, 128, 140], R()), 0, 0, 1, { s: 1.2 }); } // /// và \\\
function moustache(R, sg) { // dày ở giữa, xuôi ra khóe miệng, rồi cong vểnh lên má và móc vào trong
  const u = R(), B = (a, b, c, d, t) => a * (1 - t) ** 3 + 3 * b * t * (1 - t) ** 2 + 3 * c * t * t * (1 - t) + d * t ** 3, at = u => u < 0.55 ? [B(0.03, 0.26, 0.5, 0.76, u / 0.55), B(-0.2, -0.3, -0.08, 0.05, u / 0.55)] : [B(0.76, 1.0, 1.1, 0.84, (u - 0.55) / 0.45), B(0.05, 0.16, -0.46, -0.45, (u - 0.55) / 0.45)];
  const [x, y] = at(u), [x2, y2] = at(Math.min(1, u + 0.01)), l = Math.hypot(x2 - x, y2 - y) || 1, th = u < 0.55 ? 0.055 + 0.07 * Math.sin(Math.PI * (0.18 + u * 1.15)) : 0.075 - 0.048 * (u - 0.55) / 0.45, v = (R() + R() + R() - 1.5) * (R() < 0.12 ? 2.1 : 1.15), nx = -(y2 - y) / l, ny = (x2 - x) / l;
  return pt(sg * (x + nx * v * th), y + ny * v * th - 0.07, deep(Math.min(0.9, x)) + 0.18, pick(C.snow, C.snowLo, 0.25 + 0.3 * Math.sin(v * 6 + u * 14)), 0, 0, 1, { s: 0.5 + R() * R() * 0.9 });
}
function longBeard(R) { // râu dài từ hai bên má xuống cằm, đuôi lượn sóng, bằng bụi tơi
  const x = (R() * 2 - 1) * 0.98, m = Math.abs(x), top = m < 0.4 ? 0.3 + 0.05 * Math.cos(x * 8) : 0.3 - 1.2 * Math.pow(m - 0.4, 0.85), low = 0.55 + 1.35 * Math.pow(Math.max(0, 1 - Math.pow(m, 2)), 0.75) + 0.09 * Math.sin(x * 13) * (1 - m), v = R() < 0.1 ? 1 + R() * 0.08 : Math.pow(R(), 0.85), y = top + (low - top) * v, curl = Math.sin(y * 9 + x * 4) * 0.05 * v;
  return pt(x * (1 - 0.16 * v * v) + curl, y, deep(Math.min(0.95, m)) + 0.06 + 0.16 * Math.sin(Math.PI * Math.min(1, v * 1.2)), pick(C.snow, C.snowLo, 0.3 + 0.45 * Math.sin(x * 17 + y * 6 + Math.sin(y * 11) * 2)), 0, 0, 1, { s: 0.85 + R() * R() * 1.2 });
}
function beard(R) { const k = R(), sg = R() < 0.5 ? -1 : 1; if (k < 0.07) return blush(R, sg); if (k < 0.32) { const p = moustache(R, sg); p.s *= 1.25; return p; } const p = longBeard(R); p.c = pick(p.c, [255, 255, 255], 0.3); return p; } // ria sáng và dày hơn râu để nổi lên
// ---- Đồ treo, tuần lộc và xe quà, nhìn ngang, mặt quay sang phải
function starS(R) { const p = star(R); p.c = pick([176, 186, 214], [255, 255, 255], (p.c[2] - 38) / 132); return p; }
function moon(R) {
  let x, y, n = 0; do { const a = R() * TAU, r = R() < 0.3 ? 1 : Math.sqrt(R()); x = Math.cos(a) * r; y = Math.sin(a) * r; n++; } while (n < 40 && Math.hypot(x - 0.44, y + 0.12) < 0.8);
  return pt(x, y, (R() - 0.5) * 0.3, pick([206, 196, 178], [255, 250, 226], R()), 0, 0, 1, { s: 1.05 });
}
function ball(R) { const p = onSphere(R, 0, 0, 0, 0.62, C.snow); p.c = pick([150, 158, 190], [255, 255, 255], Math.max(0, -p.ny * 0.6 - p.nx * 0.5 + 0.3)); return p; }
const flat = (R, parts) => { // parts: [phần, màu tối, màu sáng, x1, y1, x2, y2, bề dày đầu, bề dày cuối]
  let k = R(), i = 0; while (i < parts.length - 1 && (k -= parts[i][0]) > 0) i++;
  const [, lo, hi, x1, y1, x2, y2, w1, w2 = w1] = parts[i], v = R(), a = R() * TAU, q = R() < 0.25 ? 1 : Math.sqrt(R()), w = (w1 + (w2 - w1) * v) * q;
  return pt(x1 + (x2 - x1) * v + Math.cos(a) * w, y1 + (y2 - y1) * v + Math.sin(a) * w, 0.1, pick(hi, lo, cl(0.5 + Math.sin(a) * q * 0.5)), 0, 0, 1);
};
const FUR = [[122, 70, 40], [206, 140, 88]], HORN = [[190, 150, 100], [246, 220, 170]], leg = (x, d, b) => [[0.045, ...FUR, x, 0.2, x + d * 0.5, 0.5, 0.06, 0.045], [0.03, [70, 40, 30], FUR[0], x + d * 0.5, 0.5, x + d * 0.5 + b, 0.8, 0.04, 0.035]];
const DEER = run => [[0.3, ...FUR, -0.36, 0.04, 0.26, 0.02, 0.22, 0.2], [0.12, ...FUR, 0.28, -0.04, 0.5, -0.42, 0.14, 0.1], [0.09, ...FUR, 0.54, -0.5, 0.78, -0.42, 0.12, 0.07], [0.03, C.redLo, [255, 90, 90], 0.86, -0.42, 0.86, -0.42, 0.06],
  [0.02, ...FUR, 0.46, -0.6, 0.36, -0.68, 0.04], [0.02, C.snowLo, C.snow, -0.56, -0.06, -0.62, -0.12, 0.06], [0.06, C.redLo, C.red, 0.2, -0.2, 0.36, 0.16, 0.05], [0.015, C.gold, C.goldHi, 0.38, 0.18, 0.38, 0.18, 0.05], [0.012, C.coal, C.coal, 0.6, -0.54, 0.6, -0.54, 0.03],
  [0.04, ...HORN, 0.5, -0.6, 0.42, -0.98, 0.025], [0.025, ...HORN, 0.46, -0.78, 0.64, -0.96, 0.022], [0.02, ...HORN, 0.44, -0.86, 0.28, -0.98, 0.02], [0.03, ...HORN, 0.56, -0.6, 0.62, -0.84, 0.022],
  ...(run ? [...leg(-0.4, -0.5, -0.16), ...leg(-0.28, -0.3, -0.2), ...leg(0.22, 0.5, 0.18), ...leg(0.32, 0.34, 0.24)] : [...leg(-0.4, 0.34, -0.1), ...leg(-0.28, 0.5, -0.04), ...leg(0.18, -0.36, 0.06), ...leg(0.3, -0.22, -0.04)])];
const deer1 = R => flat(R, DEER(1)), deer2 = R => flat(R, DEER(0));
const SLED = [[0.2, C.redLo, C.red, -0.72, 0.22, 0.6, 0.24, 0.2], [0.1, C.redLo, C.red, -0.82, -0.28, -0.74, 0.2, 0.1, 0.14], [0.06, C.redLo, C.red, 0.62, 0.2, 0.86, -0.08, 0.12, 0.05], [0.05, C.goldLo, C.goldHi, -0.8, 0, 0.66, 0.06, 0.03],
  [0.06, C.goldLo, C.goldHi, -0.92, 0.66, 0.84, 0.66, 0.03], [0.03, C.goldLo, C.goldHi, 0.84, 0.66, 1.04, 0.42, 0.03], [0.02, C.goldLo, C.goldHi, -0.4, 0.4, -0.46, 0.66, 0.025], [0.02, C.goldLo, C.goldHi, 0.36, 0.4, 0.42, 0.66, 0.025],
  [0.1, [112, 66, 36], [196, 132, 76], -0.5, -0.26, -0.38, 0.02, 0.26, 0.2], [0.03, [30, 120, 84], [96, 214, 142], -0.66, -0.56, -0.5, -0.56, 0.08], [0.03, [214, 72, 132], C.pinkHi, -0.3, -0.58, -0.22, -0.54, 0.08],
  [0.12, C.redLo, C.red, 0.2, -0.2, 0.2, 0.06, 0.2, 0.24], [0.05, C.snowLo, C.snow, 0.28, -0.42, 0.32, -0.24, 0.12, 0.08], [0.03, [226, 160, 130], [255, 214, 186], 0.27, -0.54, 0.31, -0.54, 0.08], [0.03, C.snowLo, C.snow, 0.12, -0.64, 0.38, -0.64, 0.04], [0.05, C.redLo, C.red, 0.22, -0.7, 0.02, -0.92, 0.11, 0.03], [0.02, C.snowLo, C.snow, -0.02, -0.92, -0.02, -0.92, 0.06]];
const sled = R => flat(R, SLED);

const gens = { crown, wreath, santa, bow, deer, antler, scarf, star, starS, moon, ball, heart, snowman, globe, gift, dust, beard, deer1, deer2, sled }, cache = {};
export const HATS = [{ id: 'crown', name: 'Vương miện', sit: 0.42 }, { id: 'wreath', name: 'Vòng lá gắn sao', sit: 0.3 }, { id: 'santa', name: 'Nón ông già Noel', sit: 0.34 }, { id: 'bow', name: 'Nơ hồng', sit: 0.1 }, { id: 'deer', name: 'Tuần lộc mũi đỏ', sit: 0.3, top: 'antler' }]; // top: hình dùng trên ngọn cây
function make(name, n, seed) {
  const key = `${name}_${n}_${seed || 1}`; if (cache[key]) return cache[key];
  const R = rng((seed || 1) * 7919 + n);
  return (cache[key] = Array.from({ length: n }, () => Object.assign(gens[name](R), { ph: R() * TAU, d: R(), dx: R() * 2 - 1, dy: R() * 2 - 1 })));
}

// Chấm sáng: mọi màu nằm chung một ảnh để card đồ họa vẽ gộp được
const LV = 13, CELL = 24, GAP = 26, COLS = 47, atlas = document.createElement('canvas'); atlas.width = COLS * GAP; atlas.height = Math.ceil(LV ** 3 / COLS) * GAP;
// Dựng dần từng phần lúc máy rảnh thay vì chặn trang lúc mở. Cần vẽ chấm mà chưa xong thì dựng nốt ngay
const ALL = LV ** 3, ax = atlas.getContext('2d'); let built = 0;
function buildAtlas(until = ALL) {
  const x = ax;
  for (let i = built; i < until; i++, built = i) {
    const m = [Math.floor(i / LV / LV), Math.floor(i / LV) % LV, i % LV].map(v => Math.round(v * 255 / (LV - 1))), hi = m.map(v => Math.round(v + (255 - v) * 0.55));
    x.save(); x.translate((i % COLS) * GAP, Math.floor(i / COLS) * GAP); const g = x.createRadialGradient(12, 12, 0, 12, 12, 12);
    g.addColorStop(0, `rgba(${hi},1)`); g.addColorStop(0.22, `rgba(${m},.95)`); g.addColorStop(0.42, `rgba(${m},.26)`); g.addColorStop(1, `rgba(${m},0)`); x.fillStyle = g; x.fillRect(0, 0, CELL, CELL); x.restore();
  }
  built = Math.max(built, until);
}
{ const idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 400 }) : f => setTimeout(f, 40), step = () => { buildAtlas(Math.min(ALL, built + 240)); if (built < ALL) idle(step); }; idle(step); }
const lv = v => v <= 0 ? 0 : v >= 255 ? LV - 1 : (v * (LV - 1) / 255 + 0.5) | 0;
function dot(ctx, x, y, size, c, a) {
  if (a <= 0.01) return; if (built < ALL) buildAtlas(); const i = (lv(c[0]) * LV + lv(c[1])) * LV + lv(c[2]), d = size * 2.4;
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
// Như cloud, nhưng lưu sẵn ảnh theo góc xoay: rẻ hơn nhiều khi hình đã đứng yên.
// Mọi ảnh xếp chung vào vài tấm lớn, vì đổi qua lại giữa nhiều ảnh nhỏ làm card đồ họa chậm đi hàng chục lần
const compact = NHE || globalThis.navigator?.deviceMemory <= 4 || globalThis.navigator?.hardwareConcurrency <= 4;
const SHEET = compact ? 1024 : 2048, sheets = [], stills = new Map();
function slot(n, pts, key) { // chỗ trống n x n trên tấm hiện tại, xếp theo hàng
  let s = sheets.at(-1); if (s && s.x + n > SHEET) { s.y += s.row; s.x = s.row = 0; }
  if (!s || s.y + n > SHEET) {
    // Chỉ tái sử dụng tấm cũ nhất. Các góc xoay còn lại vẫn dùng được.
    if (sheets.length >= 5) {
      s = sheets.shift();
      for (const [points, id] of s.entries) stills.get(points).delete(id);
      s.g.setTransform(1, 0, 0, 1, 0, 0);
      s.g.clearRect(0, 0, SHEET, SHEET);
    } else {
      const c = document.createElement('canvas');
      c.width = c.height = SHEET;
      s = { c, g: c.getContext('2d') };
    }
    s.x = s.y = s.row = 0;
    s.entries = [];
    sheets.push(s);
  }
  s.entries.push([pts, key]);
  const at = { c: s.c, g: s.g, x: s.x, y: s.y, n }; s.x += n + 2; s.row = Math.max(s.row, n + 2); return at;
}
function cloudStill(ctx, pts, v, size, alpha) {
  if (alpha <= 0.01) return;
  const st = v.steps || 14, q = Math.round((v.ry || 0) * st), sc = Math.max(4, Math.round((v.cacheScale ?? v.scale) * 1.08 / 4) * 4), d = v.d || Math.min(2, window.devicePixelRatio || 1), R = sc * 1.75;
  const key = `${q}_${sc}_${v.rx}_${Math.round(size / v.scale * 60)}_${st}_${d}`; let im = stills.get(pts)?.get(key);
  if (!im) {
    const n = Math.ceil(R * 2 * d); if (n > SHEET / 2) return cloud(ctx, pts, v, size, alpha); im = slot(n, pts, key); if (!stills.has(pts)) stills.set(pts, new Map()); stills.get(pts).set(key, im);
    im.g.setTransform(d, 0, 0, d, im.x, im.y); cloud(im.g, pts, { x: R, y: R, scale: sc, ry: q / st, rx: v.rx, t: 0 }, size * sc / v.scale, 1);
  }
  const k = v.scale / sc; ctx.save(); ctx.globalAlpha = Math.min(1, alpha); ctx.translate(v.x, v.y); ctx.rotate(v.rz || 0); ctx.drawImage(im.c, im.x, im.y, im.n, im.n, -R * k, -R * k, R * 2 * k, R * 2 * k); ctx.restore();
  if (!v.plain) for (let i = 0; i < 12; i++) { // vài hạt lấp lánh để hình không bị chết
    const p = pts[(i * 37) % pts.length], s = Math.sin(v.t * 2.4 + i * 1.9); if (s < 0.5) continue;
    project(p, v, A); if (A.a > 0.5) dot(ctx, A.x, A.y, size * 1.9, [255, 250, 226], (s - 0.5) * 2 * alpha);
  }
}
// Nơ đỏ lõi vàng, dùng ở khung camera và dải ảnh
function veNo(x, X, Y) {
  x.save(); x.translate(X, Y); const both = (color, f) => { x.fillStyle = color; for (const m of [-1, 1]) { x.beginPath(); f(m); x.fill(); } };
  both('#b3162a', m => { x.moveTo(0, 2); x.lineTo(m * 13, 34); x.lineTo(m * 7, 31); x.lineTo(m * 3, 36); });
  both('#e2343f', m => { x.moveTo(0, 0); x.bezierCurveTo(m * 8, -20, m * 30, -18, m * 27, 1); x.bezierCurveTo(m * 29, 16, m * 10, 14, 0, 0); });
  both('#ff7a80', m => x.ellipse(m * 17, -3, 6, 2.8, m * 0.4, 0, TAU));
  x.fillStyle = '#ffd27a'; x.beginPath(); x.arc(0, 0, 5.5, 0, TAU); x.fill(); x.restore();
}
export { veNo, rng, make, cloud, cloudStill, dot, pick, cl, eio, TAU };
