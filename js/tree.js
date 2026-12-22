// Cảnh 7: cây thông mang tên, vẽ trên canvas 2D
import { quality } from './quality.js';
import { Aurora } from './aurora.js';
import { rng, make, cloudStill, dot, pick, cl, eio, TAU, HATS } from './shapes.js';
import { buildRows, splitNames } from './names.js';
const FONT = '"Cherry Bomb One"';
const SKY = { stops: ['#2a1a40', '#56305f', '#9a4f78', '#e08a92', '#ffd0b4'], cloud: ['#64376b', '#c8718a'], ridge: '#331f48', snow: ['#e9c3d4', '#7c5688'], glow: [255, 196, 130] }; // Hồng tuyết
const eo = u => 1 - Math.pow(1 - cl(u), 3);
const back = u => { u = cl(u); const c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };

const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

function heartPath(x, cx, cy, r) {
  x.beginPath(); x.moveTo(cx, cy + r * 0.9);
  x.bezierCurveTo(cx - r * 1.5, cy - r * 0.1, cx - r * 0.8, cy - r * 1.1, cx, cy - r * 0.35);
  x.bezierCurveTo(cx + r * 0.8, cy - r * 1.1, cx + r * 1.5, cy - r * 0.1, cx, cy + r * 0.9);
}

function paintSky(w, h, d, sky, horizon) {
  const c = canvas(w * d, h * d), x = c.getContext('2d'); x.scale(d, d);
  const g = x.createLinearGradient(0, 0, 0, horizon);
  sky.stops.forEach((s, i) => g.addColorStop([0, 0.34, 0.62, 0.86, 1][i], s)); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const R = rng(12);
  for (let i = 0; i < 26; i++) { // mây vệt ngang
    const cy = horizon * (0.12 + R() * 0.72), rw = w * (0.25 + R() * 0.5), rh = h * (0.006 + R() * 0.017);
    x.save(); x.translate(R() * w, cy); x.scale(rw, rh);
    const q = x.createRadialGradient(0, 0, 0, 0, 0, 1), col = sky.cloud[cy > horizon * 0.5 ? 1 : 0];
    q.addColorStop(0, col + '88'); q.addColorStop(1, col + '00'); x.fillStyle = q; x.fillRect(-1, -1, 2, 2); x.restore();
  }
  for (const [amp, base, al] of [[0.05, 0, 0.55], [0.028, 0.012, 1]]) { // hàng cây xa
    x.globalAlpha = al; x.fillStyle = sky.ridge; x.beginPath(); x.moveTo(0, horizon + 4);
    for (let px = 0; px <= w; px += 3) { const edge = Math.abs(px / w - 0.5) * 2; x.lineTo(px, horizon + base * h - h * amp * (0.2 + 0.8 * R()) * (0.35 + edge)); }
    x.lineTo(w, horizon + 10); x.lineTo(w, h); x.lineTo(0, h); x.fill();
  }
  x.globalAlpha = 1;
  const s = x.createLinearGradient(0, horizon, 0, h); s.addColorStop(0, sky.snow[0]); s.addColorStop(1, sky.snow[1]); x.fillStyle = s;
  x.beginPath(); x.moveTo(0, horizon + 6); x.quadraticCurveTo(w * 0.3, horizon - 5, w * 0.55, horizon + 4); x.quadraticCurveTo(w * 0.8, horizon + 11, w, horizon + 1);
  x.lineTo(w, h); x.lineTo(0, h); x.fill();
  return c;
}

function Tree(opts) {
  Object.assign(this, { hat: HATS[0], name: 'Noel', wish: '', w: 390, h: 780, d: 2, scale: 1, foot: 0 }, opts);
  this.cay = [this]; this.front = this;
  this.buildSteps = this.build();
  if (!opts?.progressive) this.prepare();
}

// Chia việc vẽ hàng nghìn lá thông thành các lượt ngắn xen kẽ khung hình.
// Khi cần vẽ ngay (xoay máy), gọi prepare() để hoàn thành phần còn lại.
Tree.prototype.prepare = function (budget = Infinity) {
  const deadline = performance.now() + budget;
  while (this.buildSteps) {
    if (this.buildSteps.next().done) this.buildSteps = null;
    else if (performance.now() >= deadline) return false;
  }
  return true;
};

Tree.prototype.build = function* () {
  const { w, h, d } = this, H = h - this.foot, rows = buildRows(this.name), R = rng(77);
  const mx = canvas(1, 1).getContext('2d'); mx.font = `400 100px ${FONT}`;
  rows.forEach(r => { r.em = mx.measureText(r.text).width / 100; r.full = r.em + r.hearts * 1.06; });
  const widest = Math.max(...rows.map(r => r.full), 0.1), top = H * 0.175, bottom = H * (this.foot ? 0.8 : 0.765);
  const o = this.o, tall = o ? o.base - o.top : bottom - top; // o: ô đất của cây này khi chơi nhóm { cx, w, top, base }, gốc cây nằm đúng base
  const fs = o ? Math.min(o.w * 0.96 / (widest + 1), tall / (rows.length * 1.1 + 0.4), w * 0.125) : Math.min(w * 0.64 / widest, tall / (rows.length * 1.1), w * 0.125);
  const line = Math.min(tall / rows.length, fs * 1.36), total = line * rows.length, y0 = o ? o.base - total - line * 0.25 : top + (tall - total) * 0.55;
  Object.assign(this, { fs, line, rows, cx: o ? o.cx : w / 2, room: o ? o.w : w, topY: y0 - line * 0.15, baseY: y0 + total + line * 0.25 });
  this.groundY = this.baseY + (o ? line * 0.9 : H * 0.035); this.horizon = o ? o.horizon : this.baseY - H * 0.03; this.floor = H;
  let prev = 0;
  rows.forEach((r, i) => { r.y = y0 + line * (i + 0.5); r.hw = Math.max(r.full * fs / 2 + fs * 0.5, prev + fs * 0.06); prev = r.hw; });
  this.maxHW = prev;
  const half = this.half = y => { // bề rộng tán theo từng dòng chữ
    const i = (y - y0) / line - 0.5;
    if (i <= 0) return rows[0].hw * Math.max(0.05, (y - this.topY) / (rows[0].y - this.topY));
    const a = Math.min(rows.length - 1, Math.floor(i)), b = Math.min(rows.length - 1, a + 1);
    return rows[a].hw + (rows[b].hw - rows[a].hw) * (i - a);
  };
  if (!this.bare) { this.skyImg = paintSky(w, h, d, SKY, this.horizon); this.aurora = new Aurora(w, this.horizon); }
  yield;
  yield* this.paintTree(R, half);
  yield;
  this.paintName();
  yield;
  this.paintExtras();
  yield;

  const k = Math.min(1, this.scale + 0.2);
  this.crownPts = make(this.hat.top || this.hat.id, Math.round(1500 * k), 3); this.crownR = Math.min(fs * 0.95, w * 0.092);
  const kinds = ['heart', 'gift', 'star', 'heart', 'star', 'gift', 'star', 'heart', 'gift'].slice(0, o ? 5 : 9);
  this.icons = kinds.map((n, i) => ({ pts: make(n, Math.round(340 * (0.5 + this.scale / 2)), 20 + i), ring: i % 2, a: (Math.floor(i / 2) / (i % 2 ? 4 : 5)) * TAU + (i % 2 ? 0.6 : 0), per: i % 2 ? 14.5 : 13 }));
  this.man = make('snowman', Math.round(1100 * k), 5);
  this.flakes = Array.from({ length: Math.round(110 * Math.max(0.5, this.scale)) }, () => [R(), R(), 0.5 + R() * 1.3, R() * TAU]);
  this.swirl = Array.from({ length: Math.round(900 * this.scale) }, () => [R(), R() * TAU, R(), R()]);
  const n = rows.length, T = this.T = { grow: 0.9, grown: 2.8, name: 2.7, step: Math.min(0.24, 2.4 / n) };
  T.nameEnd = T.name + n * T.step + 0.35; T.crown = T.nameEnd; T.land = T.crown + 1.1; T.icons = T.land + 0.1; T.greet = T.land + 1.9; T.end = T.greet + 1;
};

Tree.prototype.paintTree = function* (R, half) {
  // Chỉ lưu vùng có tán cây. Trên màn hình ngang, hai bên gần như trong suốt.
  const { w, h, d, fs, line, cx } = this;
  const reach = this.maxHW * 1.1 + fs + 12, margin = Math.max(0, Math.floor((cx - reach) * d));
  const tc = canvas(Math.min(w * d, Math.ceil((cx + reach) * d)) - margin, h * d), x = tc.getContext('2d');
  this.treeLeft = margin / d;
  x.setTransform(d, 0, 0, d, -margin, 0);
  x.lineCap = 'round';
  const tw = fs * 0.5, tg = x.createLinearGradient(cx - tw / 2, 0, cx + tw / 2, 0); tg.addColorStop(0, '#38211c'); tg.addColorStop(0.5, '#6d4430'); tg.addColorStop(1, '#2c1916');
  x.fillStyle = tg; x.fillRect(cx - tw / 2, this.baseY - line * 0.6, tw, this.groundY - this.baseY + line * 0.6 + 2);
  const hT = this.baseY - this.topY, n = Math.round(Math.min(15000, this.maxHW * hT / 3.4)), len = Math.max(5, fs * 0.2);
  x.fillStyle = '#0c2422'; x.beginPath(); x.moveTo(cx, this.topY);
  for (let y = this.topY; y <= this.baseY; y += 4) x.lineTo(cx + half(y) * 0.86, y);
  for (let y = this.baseY; y >= this.topY; y -= 4) x.lineTo(cx - half(y) * 0.86, y);
  x.fill();
  const strokes = Array.from({ length: n }, () => [this.topY + Math.sqrt(R()) * hT, R() * 2 - 1, R(), R()]).sort((a, b) => b[0] - a[0]), tier = line * 1.5;
  yield;
  let index = 0;
  for (const [y, s, r1, r2] of strokes) {
    if (++index % 400 === 0) yield;
    const ph = ((y - this.topY) % tier) / tier, hw = half(y) * (0.84 + 0.24 * ph), px = cx + s * hw, a = Math.PI / 2 - s * (0.95 + r1 * 0.35), l = len * (0.7 + r2 * 0.8);
    const c = pick([14, 44, 40], [70, 138, 96], 0.25 + 0.5 * ph * r1 + 0.25 * Math.abs(s) * r2);
    x.strokeStyle = `rgb(${c.map(Math.round)})`; x.lineWidth = 0.8 + r2 * 0.9; x.beginPath(); x.moveTo(px, y); x.lineTo(px + Math.cos(a) * l, y + Math.sin(a) * l); x.stroke();
    if (r1 > 0.95) { x.fillStyle = 'rgba(232,240,255,.75)'; x.beginPath(); x.arc(px, y, 0.6 + r2 * 0.9, 0, TAU); x.fill(); }
  }
  for (let i = 0; i < 9; i++) { // quả châu ở mép tán
    const y = this.topY + (0.2 + 0.76 * (i + 0.5) / 9) * hT, px = cx + (i % 2 ? 1 : -1) * half(y) * (0.84 + R() * 0.12), r = fs * 0.135;
    const q = x.createRadialGradient(px - r * 0.35, y - r * 0.4, 0, px, y, r); q.addColorStop(0, '#ffb3a6'); q.addColorStop(0.3, '#e2343f'); q.addColorStop(1, '#7c1024');
    x.fillStyle = q; x.beginPath(); x.arc(px, y, r, 0, TAU); x.fill();
  }
  this.treeImg = tc;
  this.lights = Array.from({ length: 96 }, (_, i) => {
    const v = 0.06 + 0.92 * Math.sqrt((i + R()) / 96), y = this.topY + v * hT, s = (R() < 0.5 ? -1 : 1) * Math.pow(R(), 0.55);
    return { x: cx + s * half(y) * 0.94, y, v, ph: R() * TAU, sp: 1 + R() * 2, s: 1.3 + R() * 1.1, c: R() < 0.82 ? [255, 206, 112] : [255, 238, 200] };
  });
};

// Chữ tên: font thật, mặt trắng, cạnh dưới phải tối nhẹ cho phồng
Tree.prototype.paintName = function () {
  const { d, fs } = this, pad = fs * 0.5, up = fs * 1.15, dn = fs * 0.6, e = fs * 0.035;
  this.rows.forEach(r => {
    const W = r.full * fs + pad * 2, H = up + dn, X = W / 2, font = `400 ${fs}px ${FONT}`;
    const t = canvas(W * d, H * d), z = t.getContext('2d'); z.scale(d, d); z.font = font; z.textAlign = 'center';
    z.fillStyle = '#b9bfe6'; z.fillText(r.text, X, up);
    z.globalCompositeOperation = 'source-atop'; z.fillStyle = '#fff'; z.fillText(r.text, X - e * 0.8, up - e * 1.15); z.globalCompositeOperation = 'source-over';
    for (let i = 0; i < r.hearts; i++) for (const s of [-1, 1]) {
      const hx = X + s * (r.em * fs / 2 + fs * (0.3 + i * 0.52)), hy = up - fs * 0.33, hr = fs * 0.2;
      heartPath(z, hx, hy, hr); z.fillStyle = '#ff4f5e'; z.fill(); z.fillStyle = 'rgba(255,255,255,.8)'; z.beginPath(); z.ellipse(hx - hr * 0.42, hy - hr * 0.3, hr * 0.2, hr * 0.13, -0.7, 0, TAU); z.fill();
    }
    const c = canvas(W * d, H * d), q = c.getContext('2d'); q.scale(d, d);
    q.shadowColor = 'rgba(6,14,24,.85)'; q.shadowBlur = fs * 0.2 * d; q.shadowOffsetY = fs * 0.05 * d; q.drawImage(t, 0, 0, W, H);
    q.shadowBlur = fs * 0.06 * d; q.shadowOffsetY = 0; q.drawImage(t, 0, 0, W, H);
    Object.assign(r, { img: c, W, H, up, base: r.y + fs * 0.34 });
  });
};

// Má hồng và lời chúc: vẽ sẵn một lần
Tree.prototype.paintExtras = function () {
  const { w, h, d, fs, cx } = this;
  // Má và lời chúc chỉ cần hai dải ngang, kể cả trên thiệp PNG.
  const strip = (cy, radius) => {
    const y = Math.floor((cy - radius) * d);
    const img = canvas(w * d, Math.ceil(radius * 2 * d) + 2);
    const ctx = img.getContext('2d');
    ctx.setTransform(d, 0, 0, d, 0, -y);
    return { img, ctx, y: y / d };
  };
  const r = this.rows[Math.floor(this.rows.length * 0.46)], s = fs * 0.2;
  this.blush = strip(r.y, fs + 2);
  const x = this.blush.ctx; x.lineCap = 'round'; x.strokeStyle = x.shadowColor = '#ff5b63'; x.lineWidth = s; x.shadowBlur = s * 1.6 * d; x.globalAlpha = 0.72;
  for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const bx = cx + sd * (r.hw * 1.1 + fs * 0.2 + i * s * 1.75); x.beginPath(); x.moveTo(bx + s * 0.75, r.y - s * 1.15); x.lineTo(bx - s * 0.75, r.y + s * 1.15); x.stroke(); }
  if (this.bare) return;
  const low = this.o?.low ?? this.groundY, base = low + (this.floor - low) * (this.foot ? 0.62 : 0.46);
  this.greeting = strip(base, h * 0.05 + 24);
  const y = this.greeting.ctx; y.textAlign = 'center'; y.fillStyle = '#fff'; y.shadowColor = 'rgba(20,16,48,.8)'; y.shadowBlur = 10 * d; let px = Math.min(w * 0.056, h * 0.04); y.font = `700 ${px}px "Baloo 2"`; // câu dài thì thu chữ lại cho vừa một dòng
  const room = w * 0.9 / y.measureText(this.wish).width; if (room < 1) y.font = `700 ${px *= room}px "Baloo 2"`;
  y.fillText(this.wish, w / 2, base + px * 0.2);
};

// Hai vòng nghiêng bắt chéo nhau
Tree.prototype.orbit = function (ic, a, out) {
  const R = Math.min(this.maxHW * 1.22, this.room / 2 - this.fs * 0.45), x = Math.cos(a) * R, z = Math.sin(a);
  out.x = this.cx + x;
  out.y = this.topY + (this.baseY - this.topY) * 0.55 + x * (ic.ring ? 0.5 : -0.5) + z * this.h * 0.045;
  out.z = z;
};
Tree.prototype.drawIcons = function (ctx, t, front) {
  const tt = t - this.T.icons; if (tt <= 0) return;
  const size = Math.min(this.fs * 0.5, this.w * 0.05), tip = { x: this.cx, y: this.topY - this.crownR * 0.5 }, dk = this.dotK();
  this.icons.forEach((ic, i) => {
    const born = eo((tt - i * 0.09) / 1.3); if (born <= 0) return;
    const a = ic.a + (t / ic.per) * TAU * (ic.ring ? -1 : 1), dir = ic.ring ? 1 : -1;
    // Hai lượt vẽ sau và trước cây dùng chung tọa độ trong một khung.
    const trail = ic.trail ||= Array.from({ length: 21 }, () => ({}));
    const count = quality.count(trail.length - 1);
    for (let j = count; j >= 0; j--) {
      const k = Math.round(j * (trail.length - 1) / count), o = trail[k];
      if (!front) this.orbit(ic, a + dir * (k * 0.03 + (k ? 0.1 : 0)), o);
      if ((o.z >= 0) !== front) continue;
      const px = tip.x + (o.x - tip.x) * born, py = tip.y + (o.y - tip.y) * born, dep = 0.86 + o.z * 0.24, al = o.z < 0 ? 0.62 + 0.2 * (1 + o.z) : 1;
      if (k) dot(ctx, px + Math.sin(k * 7.3 + i) * 3 * this.scale, py + Math.cos(k * 5.1 + i) * 3 * this.scale, (6 - k * 0.2) * dep * dk, [255, 232, 170], al * born * (1 - k * 0.042) * (0.75 + 0.25 * Math.sin(t * 6 + k)));
      else { // quầng sáng nhẹ để hạt nổi trên nền trời sáng
        dot(ctx, px, py, size * 1.5 * dep, [255, 214, 140], 0.3 * al * born);
        // Chỉ đổi cỡ khi ghép hình, tránh tạo lại ảnh hạt mỗi lần đổi độ sâu.
        cloudStill(ctx, ic.pts, { x: px, y: py, scale: size * dep, cacheScale: size * 1.1, ry: Math.sin(t * 0.9 + i) * 0.7, rx: -0.2, t, d: this.d }, 2.9 * dk * dep, al * born);
      }
    }
  });
  ctx.globalAlpha = 1;
};
Tree.prototype.dotK = function () { return 0.55 + 0.45 * this.scale; };

// Đường bay của vương miện: từ đầu người xem, dạt lên góc trời chờ tên hiện xong, rồi vòng lên ngọn cây
Tree.prototype.crownTop = function () { return { x: this.cx, y: this.topY - this.crownR * this.hat.sit, scale: this.crownR }; };
Tree.prototype.crownAt = function (t, from) {
  const { w, cx, T } = this, lerp = (a, b, k) => a + (b - a) * k, v = eio(cl((t - 0.9) / 1.3)), u = eio(cl((t - T.crown) / (T.land - T.crown))), E = this.crownTop(), side = Math.min(w * 0.31, this.maxHW + this.crownR);
  const rest = this.o ? { x: cx, y: this.topY - this.crownR * 3, scale: this.crownR * 1.2 } : { x: cx + side, y: this.floor * 0.155, scale: Math.min(w * 0.1, this.floor * 0.07) }; // chỗ mũ chờ tên hiện xong
  const S = { x: lerp(from.x, rest.x, v), y: lerp(from.y, rest.y, v), scale: lerp(from.scale, rest.scale, v) }, q = k => (1 - u) * (1 - u) * S[k] + 2 * u * (1 - u) * (k === 'x' ? lerp(cx, rest.x, 0.6) : this.o ? this.topY - this.crownR * 5 : this.floor * 0.02) + u * u * E[k];
  return { x: q('x'), y: q('y') + Math.sin(t * 2) * 3 * v * (1 - u), scale: lerp(S.scale, E.scale, u) * (t > T.land ? 1 + 0.18 * Math.exp(-(t - T.land) * 5) * Math.cos((t - T.land) * 16) : 1), v, u };
};

// from: chỗ vương miện đang đội trên đầu người xem. Bỏ trống khi vẽ ảnh để lưu, lúc đó vương miện đã ở trên ngọn
Tree.prototype.draw = function (ctx, t, from) { this.drawSky(ctx, t); this.drawBody(ctx, t, from?.[0]); this.drawFront(ctx, t); };
Tree.prototype.drawSky = function (ctx, t) {
  const { w, h } = this; ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(this.skyImg, 0, 0, w, h); this.aurora.draw(ctx, t, 0.95 * cl((t - 0.6) / 2.4)); this.back?.(ctx, t);
};
Tree.prototype.drawBody = function (ctx, t, from) {
  const { w, h, cx, T, fs } = this, grow = eio(cl((t - T.grow) / (T.grown - T.grow))), hT = this.baseY - this.topY, k = this.dotK();
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  const flash = t > T.land ? Math.exp(-(t - T.land) * 2.6) : 0, lit = cl((t - T.name) / 1.5) * (0.75 + 0.25 * cl((t - T.land) * 2)) + flash * 0.5;
  if (!this.halo) {
    this.halo = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    this.halo.addColorStop(0, `rgb(${SKY.glow})`);
    this.halo.addColorStop(1, `rgba(${SKY.glow},0)`);
  }
  const glow = (x, y, rx, ry, a) => {
    if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'lighter'; ctx.translate(x, y); ctx.scale(rx, ry);
    ctx.fillStyle = this.halo; ctx.fillRect(-1, -1, 2, 2); ctx.restore();
  };
  glow(cx, this.topY + hT * 0.6, this.maxHW * 1.7, hT * 0.75, 0.2 * lit); glow(cx, this.groundY + 4, this.maxHW * 1.45, h * 0.05, 0.5 * lit);
  this.drawIcons(ctx, t, false);

  if (grow > 0) { // tán mọc dần từ gốc
    const cut = this.baseY - grow * (hT + 14); ctx.save();
    if (grow < 1) { ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(0, cut); for (let i = 0; i <= 24; i++) ctx.lineTo(w * i / 24, cut + Math.sin(i * 1.7 + t * 9) * 7 * (1 - grow)); ctx.lineTo(w, h); ctx.clip(); }
    ctx.drawImage(this.treeImg, this.treeLeft, 0, this.treeImg.width / this.d, h); ctx.restore();
  }
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (t < T.grown + 0.7) for (const [a, b, c, e] of this.swirl) { // hạt xoắn từ gốc lên ngọn
    const u = cl((t - 0.1 - a * 1.3) / 1.5); if (u <= 0 || u >= 1) continue;
    const y = this.groundY - eo(u) * (hT + 20) * (0.4 + 0.6 * e), ang = b + u * 9, hw = this.half(Math.min(this.baseY, Math.max(this.topY + 1, y))) * (0.9 + c * 0.35);
    dot(ctx, cx + Math.cos(ang) * hw * Math.min(1, u * 3), y, (1.2 + e * 1.4) * k, e < 0.7 ? [255, 206, 110] : [220, 255, 220], Math.sin(Math.PI * u) * (Math.sin(ang) > 0 ? 1 : 0.45));
  }
  for (const l of this.lights) {
    const on = cl((t - T.name - l.v * (T.nameEnd - T.name)) * 4); if (!on) continue;
    const tw = 0.62 + 0.38 * Math.sin(t * l.sp + l.ph); dot(ctx, l.x, l.y, l.s * 7 * k, l.c, on * 0.34 * tw); dot(ctx, l.x, l.y, l.s * 2.3 * k, l.c, on * tw);
  }
  ctx.restore();

  const manA = this.bare ? 0 : cl((t - T.icons - 0.5) / 0.9);
  if (manA) {
    const ms = Math.min(fs * 0.95, w * 0.085), x = Math.max(ms * 1.15, cx - this.maxHW * (this.o ? 1.05 : 0.78));
    ctx.globalAlpha = 1; ctx.fillStyle = `rgba(40,36,80,${0.35 * manA})`; ctx.beginPath(); ctx.ellipse(x, this.groundY + ms * 0.62, ms * 0.8, ms * 0.14, 0, 0, TAU); ctx.fill();
    cloudStill(ctx, this.man, { x, y: this.groundY - ms * 0.42 + (1 - eo(manA)) * 8, scale: ms, ry: 0.35 + Math.sin(t * 0.6) * 0.12, rx: -0.05, t, d: this.d }, 2.5 * k, manA);
  }
  this.drawIcons(ctx, t, true);

  const bl = cl((t - T.nameEnd + 0.2) / 0.5); // má hồng
  if (bl) { ctx.globalAlpha = bl; ctx.drawImage(this.blush.img, 0, this.blush.y, w, this.blush.img.height / this.d); ctx.globalAlpha = 1; }

  this.rows.forEach((r, i) => {
    const u = (t - T.name - i * T.step) / 0.42; if (u <= 0) return;
    if (u >= 1) { ctx.drawImage(r.img, cx - r.W / 2, r.base - r.up, r.W, r.H); return; }
    const s = 0.72 + 0.28 * back(u); ctx.save(); ctx.globalAlpha = cl(u * 2.6); ctx.translate(cx, r.y); ctx.scale(s, s); ctx.drawImage(r.img, -r.W / 2, r.base - r.y - r.up, r.W, r.H); ctx.restore();
  });

  const top = this.crownTop(); if (flash) glow(top.x, top.y, this.room * 0.5, this.room * 0.5, flash * 0.95);
  if (!from) cloudStill(ctx, this.crownPts, { ...top, scale: top.scale, ry: 0.2, rx: -0.28, rz: -0.16, t, d: this.d }, 2.6 * k, 1);
  else if (t > T.crown && t < T.land) for (let i = 1; i < 26; i++) { const p = this.crownAt(t - i * 0.018, from); dot(ctx, p.x + Math.sin(i * 9) * p.scale * 0.4, p.y + Math.cos(i * 7) * p.scale * 0.3 + i * 0.5, 2.4 * k, [255, 214, 120], 0.7 - i * 0.026); }

};
Tree.prototype.drawFront = function (ctx, t) { // tuyết rơi và lời chúc, nằm trên mọi cây
  const { w, h, T } = this, k = this.dotK();
  for (const [a, b, s, ph] of this.flakes) dot(ctx, ((a + Math.sin(t * 0.5 + ph) * 0.02 + 1) % 1) * w, ((b + t * 0.035 * s) % 1.05) * h, s * 1.25 * k, [244, 247, 255], 0.75);
  const g = cl((t - T.greet) / 0.8);
  if (g) { ctx.globalAlpha = g; ctx.drawImage(this.greeting.img, 0, this.greeting.y + (1 - eo(g)) * 6, w, this.greeting.img.height / this.d); }
  ctx.globalAlpha = 1;
};

// Ô đất cho từng cây, theo thứ tự người đứng từ trái sang. Màn dọc ba người thì cây giữa đứng trước, hai cây kia lùi ra sau
export function plots(n, w, H, foot) {
  const low = H * (foot ? 0.79 : 0.76); if (w > H * 1.1 || n < 3) { const each = Math.min(w * 0.98 / n, H * 0.62); return Array.from({ length: n }, (_, i) => ({ cx: w / 2 + (i - (n - 1) / 2) * each, w: each * 0.95, top: H * 0.2, base: low - (n === 3 && i !== 1 ? H * 0.03 : 0) })); }
  return [0.25, 0.5, 0.75].map((x, i) => i === 1 ? { cx: w / 2, w: w * 0.6, top: H * 0.47, base: low } : { cx: w * x, w: w * 0.47, top: H * 0.15, base: H * 0.45 });
}
// Chơi nhóm: mỗi người một cây trên cùng một bầu trời. Dùng như một Tree, thêm cay (từng cây) và front (cây đứng trước)
class Grove {
  constructor(opts, names) {
    const { w, h, foot = 0 } = opts, H = h - foot, P = plots(names.length, w, H, foot), scale = (opts.scale ?? 1) * 0.6; this.w = w; this.cx = w / 2;
    for (const p of P) Object.assign(p, { horizon: Math.min(...P.map(q => q.base)) - H * 0.02, low: Math.max(...P.map(q => q.base)) + H * 0.025 });
    this.cay = names.map((name, i) => new Tree({ ...opts, scale, name, hat: opts.hat[i] || opts.hat[0], o: P[i], bare: i > 0, progressive: true })); if (!opts.progressive) this.prepare();
  }
  prepare(budget = Infinity) {
    const end = performance.now() + budget; for (const c of this.cay) if (!c.prepare(Math.max(0, end - performance.now()))) return false;
    if (!this.T) { // cả nhóm chung một nhịp, theo cây nhiều tầng nhất
      const slow = this.cay.reduce((a, c) => c.T.nameEnd > a.T.nameEnd ? c : a); this.T = slow.T; for (const c of this.cay) c.T = { ...slow.T, step: c.T.step };
      this.order = [...this.cay].sort((a, b) => a.baseY - b.baseY); this.front = this.order.at(-1); this.groundY = this.front.groundY; this.topY = Math.min(...this.cay.map(c => c.topY)); this.baseY = this.front.baseY;
    }
    return true;
  }
  half(y) { return Math.max(0, ...this.cay.map(c => y < c.topY || y > c.groundY ? 0 : Math.abs(c.cx - this.cx) + c.half(Math.min(y, c.baseY)))); }
  draw(ctx, t, from) { const [a] = this.cay; a.back = this.back; a.drawSky(ctx, t); for (const c of this.order) c.drawBody(ctx, t, from?.[this.cay.indexOf(c)]); a.drawFront(ctx, t); }
}
// hat: danh sách mũ, mỗi người một cái
export const plant = opts => { const names = splitNames(opts.name); return names.length > 1 ? new Grove(opts, names) : new Tree({ ...opts, hat: opts.hat[0] }); };
export { Tree };
