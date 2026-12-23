// Hiệu ứng quanh màn hình, vẽ bằng canvas 2D: dây treo, đàn người tuyết, tuần lộc, tim rơi, vệt sáng đầu ngón tay
import { make, cloudStill, dot, rng, cl, eio, TAU } from './shapes.js';
import { stamp, pixelHeart } from './stamps.js';
import { firstLetter } from './letter.js';
import { splitNames } from './names.js';
import { drawFolk, readyFolk } from './snowfolk.js';
const back = u => { u = cl(u); const c = 1.4; return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2; }, back1 = back;

export class Effects {
  constructor() { this.shower = 0; this.fire = []; this.age = {}; this.k = {}; this.on = {}; this.love = []; this.tail = []; this.snow = []; this.lite = false; this.calm = false; }
  clear() { this.shower = 0; this.fire = []; this.age = {}; this.k = {}; this.on = {}; this.love = []; this.tail = []; this.snow = []; }
  start(n) { this.on[n] = true; this.age[n] = 0; this.k[n] = 1; }
  stop(n) { this.on[n] = false; }
  resize(w, h, u) {
    Object.assign(this, { w, h, u }); const R = rng(41), wide = w > h * 0.9, n = wide ? 17 : 9;
    this.strings = Array.from({ length: n }, (_, i) => { // dây giữa ngắn để chừa mặt và mũ
      const x = (i + 0.5) / n + (R() - 0.5) * 0.35 / n, side = Math.abs(x - 0.5) * 2, near = 0.55 + 0.45 * R(), main = i === 1 || i === n - 2 ? 'moon' : ['star', 'starS', 'star', 'ball', 'starS'][i % 5]; // trăng treo hai bên, giữa chỉ treo sao nhỏ
      const len = h * (wide ? 0.1 + side * 0.4 * (0.55 + 0.45 * R()) : 0.045 + Math.pow(side, 1.5) * 0.4 * (0.55 + 0.45 * R())), items = [{ at: 1, kind: main, r: u * (main === 'moon' ? 0.09 : main === 'ball' ? 0.045 : side < 0.35 ? 0.04 : near > 0.78 ? 0.07 : 0.056), ph: R() * TAU }];
      for (let q = 1; q * h * 0.1 < len - h * 0.05; q++) items.push({ at: 1 - q * h * 0.1 / len, kind: ['starS', 'ball', 'star'][(i + q) % 3], r: u * 0.027, ph: R() * TAU });
      return { x, len, near, items, wait: 0.05 + Math.abs(i - (n - 1) / 2) / n * 0.5 + R() * 0.12, amp: 0.05 + R() * 0.05, w: 1.5 + R() * 0.7, ph: R() * TAU };
    }).sort((a, b) => a.near - b.near);
    // Điện thoại 25 chú: 9 chạy dưới đất, 12 nhảy vào từ hai bên, 4 ngó xuống từ mép trên. Máy tính 40 chú: 16, 20 (mỗi bên hai hàng), 4. Máy yếu còn 14
    const tall = (this.tall = Math.min(h * 0.125, u * 0.19, 128)), run = this.lite ? 6 : wide ? 16 : 9, rows = this.lite ? 3 : wide ? 5 : 6, hang = wide && !this.lite ? 2 : 1, peek = this.lite ? 2 : 4;
    this.men = Array.from({ length: run }, (_, i) => { const dir = i % 2 ? -1 : 1, s = tall * (i % 3 === 2 ? 0.84 : 1) / 2.2; return { id: i * 5 + 1, dir, back: i % 3 === 2, s, x: dir > 0 ? -s * (1.4 + i * 0.8) : w + s * (1.4 + i * 0.8), v: Math.max(u, w * 0.45) * (0.16 + R() * 0.3), act: 'run', left: 1.2 + R() * 2, age: 0, hop: R(), ph: R() * TAU, rz: 0, ry: 0, y: 0, sq: 0, fall: 0, arms: [0, 0] }; });
    this.side = Array.from({ length: rows * 2 * hang }, (_, i) => { const row = Math.floor(i / 2) % rows, trong = hang > 1 && i < rows * 2 ? 1 : 0 /* hàng trong vẽ trước, để gờ tuyết dài của nó nằm sau lưng hàng ngoài */, sd = i % 2 ? 1 : -1, s = Math.min(tall * 0.92, h * 0.6 / rows * 0.86) * (row % 2 ? 1 : 0.9); return { id: i * 7 + 2, sd, s, y: h * (0.19 + 0.56 * (row + 0.75 - trong * 0.5) / rows), inset: s * ((row % 2 ? 0.72 : 0.44) + trong * 1.15), wait: 0.25 + row * 0.16 + trong * 0.5 + (sd > 0 ? 0.1 : 0), beat: 2.7 + R() * 1.7, ph: R() * 3, trick: (i * 2 + row) % 4 }; });
    this.balls = []; this.peek = [[0.1, 0.35], [0.6, 1], [0.28, 1.7], [0.45, 2.4]].slice(0, peek).map(([x, t], i) => ({ id: i * 4 + 3, x: wide ? 0.14 + x * 0.72 : x, t }));
    const count = k => Math.round(k * (this.lite ? 0.55 : 1) * (wide ? 1.7 : 1)), big = () => R() ** 3;
    this.sky = Array.from({ length: count(95) }, () => { const b = big(); return { x: R(), y: R(), s: u * (0.016 + b * 0.048), rate: 0.55 + R() * 1.1, ph: R() * TAU, rz: (R() - 0.5) * 0.7, full: b > 0.7 }; }); // sao viền lấp lánh kín màn hình
    this.flow = Array.from({ length: count(70) }, () => { const b = big(); return { x: R(), y: R(), s: u * (0.02 + b * 0.075), v: 0.035 + R() * 0.06 + b * 0.05, kind: ['pink', 'rose', 'white'][Math.floor(R() * 3)], soft: b > 0.5 ? 0.45 : 1, rate: 0.6 + R() * 1.2, ph: R() * TAU }; }); // tim hồng trắng trôi xuống
    this.coins = Array.from({ length: wide ? 12 : 7 }, (_, i) => ({ x: (i + 0.5) / (wide ? 12 : 7) + (R() - 0.5) * 0.06, y: -0.1 - (i * 0.37 % 1) * 0.5, s: u * (0.085 + R() * 0.05), v: 0.26 + R() * 0.12, spin: 1.8 + R() * 1.6, ph: R() * TAU })); // tim pixel mang chữ cái đầu của tên
    this.lane = tall * 1.18; // chiều cao dải dưới cùng dành cho người tuyết
  }
  warm() { // vẽ sẵn các góc xoay hay dùng, để lúc chạy không khựng
    const c = document.createElement('canvas').getContext('2d'), J = []; J.push(() => readyFolk()); for (const [k, r, n] of [['star', 0.07, 800], ['star', 0.056, 800], ['starS', 0.07, 800], ['starS', 0.056, 800], ['star', 0.04, 800], ['starS', 0.04, 800], ['star', 0.027, 260], ['starS', 0.027, 260], ['moon', 0.09, 800], ['ball', 0.045, 800]]) for (let q = k === 'moon' ? -1 : -5; q <= (k === 'moon' ? 1 : 5); q++) J.push(() => cloudStill(c, make(k, n, 4), { x: 0, y: 0, scale: this.u * r, ry: q / 7, rx: 0, t: 0, steps: 7 }, this.u * r * 0.072, 1));
    for (let z = Math.round(this.u * 0.028 * 1.08 / 4); z <= Math.round(this.u * 0.062 * 1.08 / 4); z++) for (let q = -4; q <= 4; q++) J.push(() => cloudStill(c, make('heart', 320, 6), { x: 0, y: 0, scale: z * 4 / 1.08, ry: q / 6, rx: 0, t: 0, steps: 6, plain: true }, z * 4 / 1.08 * 0.115, 1));
    for (const k of ['deer1', 'deer2', 'sled']) J.push(() => cloudStill(c, make(k, 900, 3), { x: 0, y: 0, scale: this.u * 0.07, t: 0 }, 2.4, 1)); return J;
  }
  draw(x, t, dt) {
    for (const n of Object.keys(this.age)) { this.age[n] += dt; if (!this.on[n]) this.k[n] = Math.max(0, this.k[n] - dt / 0.5); }
    if (this.k.sky > 0) this.drawSky(x, t, this.age.sky, this.k.sky); if (this.k.flow > 0) this.drawFlow(x, t, dt, this.age.flow, this.k.flow); if (this.k.hang > 0) this.drawHang(x, t, this.age.hang, this.k.hang); if (this.k.men > 0) this.drawMen(x, t, dt, this.age.men, this.k.men); if (this.k.sled > 0) this.drawSled(x, t, this.age.sled, this.k.sled);
    this.drawFire(x, dt); this.drawLove(x, t, dt); this.drawSnow(x, t, dt); this.drawTail(x, t, dt); x.globalAlpha = 1;
  }
  drawHang(x, t, age, k) {
    for (const s of this.strings) {
      const u = (age - s.wait) / 0.75; if (u <= 0) continue; const l = s.len * back(u) * eio(k) - (1 - eio(k)) * this.u * 0.1, a = this.calm ? 0 : s.amp * Math.sin(t * s.w + s.ph) + 0.3 * Math.exp(-(age - s.wait) * 1.5) * Math.sin((age - s.wait) * 5.2 + s.ph), X = s.x * this.w, sx = Math.sin(a), sy = Math.cos(a), al = 0.55 + 0.45 * s.near;
      x.globalAlpha = al * 0.9; x.strokeStyle = s.near > 0.8 ? '#ffe2a6' : '#e9dcf2'; x.lineWidth = 0.8 + s.near * 0.7; x.beginPath(); x.moveTo(X, -4); x.quadraticCurveTo(X + sx * l * 0.35, sy * l * 0.5, X + sx * l, sy * l); x.stroke(); // dây thật, hơi võng theo đà
      for (const it of s.items) { const d = l * it.at, bend = it.at * (0.7 + 0.3 * it.at), r = it.r, cx = X + sx * l * bend, cy = sy * d + (it.at === 1 ? r * 0.92 : 0); dot(x, cx, cy, r * 1.5, [255, 214, 150], 0.22 * al); cloudStill(x, make(it.kind, it.at === 1 ? 800 : 260, 4), { x: cx, y: cy, scale: r, ry: it.kind === 'moon' ? 0.15 * Math.sin(t + it.ph) : 0.75 * Math.sin(t * 0.8 + it.ph), rx: 0, rz: a * 1.4, t, steps: 7 }, r * 0.072, al); }
    }
  }
  // Sao băng: shower là số ngôi mỗi giây, meteor gọi thêm vài ngôi ngay
  meteor(n = 1) { const { w, h, u } = this; for (let i = 0; i < n && this.fire.length < (this.lite ? 4 : 9); i++) { const v = u * (1.5 + Math.random() * 0.9), a = 0.5 + Math.random() * 0.1; this.fire.push({ x: w * (0.35 + Math.random() * 0.8), y: h * (Math.random() * 0.3 - 0.05), vx: -Math.cos(a) * v, vy: Math.sin(a) * v, t: -i * 0.16, life: 0.75 + Math.random() * 0.45, s: u * (0.012 + Math.random() * 0.012) }); } } // tất cả bay cùng một phía, từ phải sang trái
  drawFire(x, dt) {
    if (this.shower && Math.random() < this.shower * dt) this.meteor(); if (!this.fire.length) return; this.fire = this.fire.filter(f => (f.t += dt) < f.life);
    for (const f of this.fire) { if (f.t < 0) continue; const X = f.x + f.vx * f.t, Y = f.y + f.vy * f.t, k = Math.sin(Math.PI * Math.min(1, f.t / f.life)) ** 0.7, l = 0.2 * Math.min(1, f.t * 5); for (let i = 1; i < 22; i++) { const v = i / 22; dot(x, X - f.vx * l * v, Y - f.vy * l * v, f.s * 2.1 * (1 - v) + 0.8, v < 0.3 ? [255, 250, 230] : [255, 214, 140], k * (1 - v) * 0.85); } stamp(x, 'starFull', X, Y, f.s * 1.5, k, f.t * 4); }
  }
  // Xe tuần lộc bay vòng lên phía sau cây thông, cứ 12 giây một chuyến
  fly(x, t) {
    if (t < 0 || this.calm) return; const c = (t % 12) / 7; if (c >= 1) return; const { w, h, u } = this, s = u * 0.044, dir = Math.floor(t / 12) % 2 ? -1 : 1, at = v => [(-0.2 + 1.4 * v) * w, h * (0.34 - 0.2 * Math.sin(Math.PI * (0.12 + 0.76 * v)))], k = Math.sin(Math.PI * c) ** 0.5, gap = s * 1.95 / (1.4 * w); x.save(); if (dir < 0) { x.translate(w, 0); x.scale(-1, 1); }
    for (let i = 0; i < 24; i++) { const v = c - gap * 4 - i * 0.006, [X, Y] = at(v); dot(x, X, Y + s * 0.3 + Math.sin(i * 2.7 + t * 6) * s * 0.3 * (i / 24), 2.8 * (1 - i / 24) + 0.6, i % 3 ? [255, 226, 160] : [190, 255, 226], k * (1 - i / 24) * 0.85); }
    for (let i = 0; i < 4; i++) { const v = c - gap * (i < 3 ? i : 3.35), [X, Y] = at(v), [X2, Y2] = at(v + 0.02); cloudStill(x, i === 3 ? make('sled', 1300, 3) : make((t * 5 + i * 0.5) % 1 < 0.5 ? 'deer1' : 'deer2', 900, 3), { x: X, y: Y + Math.sin(t * 9 + i) * s * 0.07, scale: i === 3 ? s * 1.12 : s, rz: Math.atan2(Y2 - Y, X2 - X), t }, 2, k); } x.restore();
  }
  // Tuyết rơi và những ngôi sao sáng rơi quanh cây thông. Sao rơi lệch về hai bên để không che tên
  fall(x, t, k, half) { // half(y): nửa bề rộng tán cây ở độ cao y
    const { w, h, u } = this, n = this.lite ? 26 : 54, R = rng(91); for (let i = 0; i < n; i++) { const a = R(), b = R(), z = 0.5 + R(), Y = ((b + t * 0.045 * z) % 1.06 - 0.03) * h; dot(x, (a + Math.sin(t * 0.5 + i) * 0.018) * w, Y, (2.6 + 3.4 * z) * 1.5, [255, 255, 255], 0.75 * k * cl((h - Y) / h * 6)); }
    const m = this.lite ? 10 : Math.round(Math.min(24, 14 + w / 120)); for (let i = 0; i < m; i++) { const a = R(), v = 0.06 + R() * 0.05, p = (R() + t * v) % 1.12 - 0.06, Y = p * h * 0.86, sg = i % 2 ? 1 : -1, r = u * (0.016 + 0.03 * R() * R()), in0 = half(Y) + r * 2.2, room = Math.max(r * 2, w / 2 - in0), X = w / 2 + sg * (in0 + room * a) + Math.sin(t * 0.9 + i * 2) * u * 0.02, al = k * cl(p * 9 + 0.5) * cl((1 - p) * 5) * (0.72 + 0.28 * Math.sin(t * 4 + i * 1.7));
      for (let j = 1; j < 5; j++) dot(x, X - Math.sin(t * 0.9 + i * 2) * j * 2, Y - j * r * 0.85, r * (1.1 - j * 0.16), [255, 222, 150], al * 0.4 * (1 - j / 5)); stamp(x, i % 3 ? 'starFull' : 'starLine', X, Y, r, al, t * (0.5 + a) * sg + i); }
  }
  drawSky(x, t, age, k) { // từng ngôi sao sáng dần rồi tắt, lệch nhịp nhau
    for (const s of this.sky) { const w = Math.sin(t * s.rate * 1.6 + s.ph), a = cl(age * 2 - s.x * 0.7) * k * (this.calm ? 0.6 : w > 0 ? w * (2 - w) : 0); if (a > 0.02) stamp(x, s.full ? 'starFull' : 'starLine', s.x * this.w, s.y * this.h, s.s, a, s.rz); }
  }
  drawFlow(x, t, dt, age, k) {
    for (const p of this.flow) { if (!this.calm) p.y += p.v * dt; if (p.y > 1.08) { p.y = -0.08; p.x = Math.random(); } const a = cl(age * 1.8) * k * p.soft * (0.35 + 0.65 * Math.sin(t * p.rate + p.ph) ** 2); stamp(x, p.kind, (p.x + Math.sin(t * 0.6 + p.ph) * 0.025) * this.w, p.y * this.h, p.s, a, Math.sin(t * 0.8 + p.ph) * 0.15); }
    if (this.letters) for (const [i, c] of this.coins.entries()) { // rơi và xoay vòng như đồng xu, chữ luôn đọc được
      if (!this.calm) c.y += c.v * dt; if (c.y > 1.12) c.y = -0.12; const f = this.calm ? 1 : Math.cos(t * c.spin + c.ph), X = (c.x + Math.sin(t * 0.9 + c.ph) * 0.02) * this.w, Y = c.y * this.h; x.save(); x.globalAlpha = k * cl(age * 2); x.translate(X, Y); x.rotate(Math.sin(t * 0.9 + c.ph) * 0.18); x.scale(Math.max(0.08, Math.abs(f)), 1); x.drawImage(this.letters[i % this.letters.length], -c.s, -c.s, c.s * 2, c.s * 2); x.restore();
    }
  }
  setName(name) { this.letters = splitNames(name).map(n => pixelHeart(firstLetter(n))); }
  // Một nắm tuyết văng ra từ quả cầu mỗi lần lắc
  puff(x, y, r, n = 16) { for (let i = 0; i < n && this.snow.length < (this.lite ? 60 : 140); i++) { const a = Math.random() * TAU, v = this.u * (0.15 + Math.random() * 0.5); this.snow.push({ x: x + Math.cos(a) * r * 0.8, y: y + Math.sin(a) * r * 0.8, vx: Math.cos(a) * v, vy: Math.sin(a) * v - this.u * 0.25, s: 2 + Math.random() * 4.5, a: 1, ph: a }); } }
  drawSnow(x, t, dt) { for (const p of this.snow) { p.vy = Math.min(p.vy + this.u * 1.1 * dt, this.u * 0.5); p.vx *= Math.exp(-dt * 1.5); p.x += (p.vx + Math.sin(t * 2 + p.ph) * 14) * dt; p.y += p.vy * dt; if (p.y > this.h * 0.9) p.a -= dt * 2; dot(x, p.x, p.y, p.s, [246, 248, 255], p.a); } this.snow = this.snow.filter(p => p.a > 0 && p.y < this.h + 20); }
  // Mỗi chú người tuyết đổi trò vài giây một lần: chạy, nhảy lộn, xoay vòng, vẫy, nhảy múa, trượt ngã, lăn tròn, ném tuyết
  act(m, dt, t) {
    m.age += dt; m.left -= dt; const k = m.age, s = m.s, calm = this.calm;
    if (m.left < 0) { const pick = ['run', 'run', 'hop', 'flip', 'spin', 'wave', 'dance', 'slip', 'roll', 'throw'][Math.floor(Math.random() * 10)]; m.act = calm ? 'run' : pick; m.age = 0; m.left = { flip: 0.9, spin: 1.2, wave: 1.6, dance: 2, slip: 2.2, roll: 1.4, throw: 1.1 }[m.act] || 1.5 + Math.random() * 2; if (m.act === 'throw') this.throw(m); if (Math.random() < 0.3 && m.x > 0 && m.x < this.w) m.dir *= -1; }
    let go = 1, y = 0, rz = m.dir * 0.08, ry = m.dir * 0.45, sq = 0; m.hop += dt * 2.3;
    if (m.fall > 0) { m.fall -= dt; go = 0; rz = m.dir * Math.PI / 2 * Math.min(1, (1.2 - m.fall) * 5) * cl(m.fall * 3); y = -s * 0.25 * (1 - cl(m.fall * 3)); } // bị ném trúng thì ngã rồi đứng dậy
    else if (m.act === 'run') { y = Math.abs(Math.sin(m.hop * Math.PI)) * s * 0.22; }
    else if (m.act === 'hop') { y = Math.abs(Math.sin(m.hop * Math.PI * 1.3)) * s * 0.6; sq = y < s * 0.06 ? 0.14 : -0.06; }
    else if (m.act === 'flip') { const u = cl(k / 0.9); y = Math.sin(Math.PI * u) * s * 1.7; rz = m.dir * TAU * eio(u); }
    else if (m.act === 'spin') { go = 0.3; ry = k * 9; y = Math.abs(Math.sin(k * 8)) * s * 0.15; }
    else if (m.act === 'wave') { go = 0; ry = 0; rz = Math.sin(k * 14) * 0.28; y = Math.abs(Math.sin(k * 7)) * s * 0.12; }
    else if (m.act === 'dance') { go = 0; ry = Math.sin(k * 5) * 0.9; sq = Math.sin(k * 10) * 0.16; y = Math.max(0, Math.sin(k * 10)) * s * 0.25; rz = Math.sin(k * 5) * 0.2; }
    else if (m.act === 'slip') { const u = k / 2.2; go = u < 0.35 ? 2.2 : 0; rz = -m.dir * (u < 0.3 ? u * 2 : u < 0.75 ? Math.PI / 2 : Math.PI / 2 * (1 - (u - 0.75) * 4)); y = u < 0.3 ? 0 : -s * 0.25; }
    else if (m.act === 'roll') { go = 1.8; rz = m.dir * k * 8; y = s * 0.05; }
    else if (m.act === 'throw') { go = 0; ry = m.dir * 0.8; rz = -m.dir * 0.35 * Math.sin(Math.PI * cl(k / 0.4)); }
    const near = this.men.find(o => o !== m && o.back === m.back && Math.abs(o.x - m.x) < s * 0.7 && Math.sign(o.x - m.x) === m.dir); if (near && m.act === 'run' && m.x > 0 && m.x < this.w) { m.act = 'hop'; m.left = 0.8; } // sắp va vào bạn thì nhảy qua
    m.x += m.dir * m.v * dt * go * (calm ? 0.3 : 1); if (m.dir > 0 ? m.x > this.w + s * 1.6 : m.x < -s * 1.6) m.dir *= -1;
    const walk = go > 0 && m.act !== 'roll' && m.act !== 'flip', up = cl(y / s); m.arms = m.act === 'wave' ? [0.3, 1.5 + Math.sin(k * 15) * 0.5] : m.act === 'dance' ? [0.7 + Math.sin(k * 10) * 0.7, 0.7 - Math.sin(k * 10) * 0.7] : m.act === 'throw' ? [0.2, 2 * Math.sin(Math.PI * cl(k / 0.4))] : walk ? [Math.sin(m.hop * TAU) * 0.6, -Math.sin(m.hop * TAU) * 0.6] : [up * 1.5, up * 1.5]; m.stride = walk && !calm ? Math.sin(m.hop * TAU) : 0;
    Object.assign(m, { y, rz, sq, flip: m.act === 'spin' && m.fall <= 0 ? Math.cos(k * 9) : 1 });
  }
  throw(m) { // ném một nắm tuyết về phía bạn gần nhất cùng hàng
    const to = this.men.filter(o => o !== m && o.back === m.back && Math.sign(o.x - m.x) === m.dir && Math.abs(o.x - m.x) < this.w * 0.5).sort((a, b) => Math.abs(a.x - m.x) - Math.abs(b.x - m.x))[0]; if (!to) { m.left = 0; return; }
    this.balls.push({ x: m.x, y0: m.s, to, age: 0, T: 0.55 + Math.abs(to.x - m.x) / this.w * 0.6 });
  }
  drawMen(x, t, dt, age, k) {
    const { w, h } = this, gone = (1 - eio(k)) * this.lane * 1.4;
    for (const p of this.side) this.leap(x, p, t, age, k);
    for (const back of [true, false]) for (const m of this.men) { // hàng sau nhỏ và cao hơn một chút, vẽ trước
      if (m.back !== back) continue; this.act(m, dt, t); for (const o of this.men) if (o !== m && o.back === back && Math.abs(o.x - m.x) < m.s * 1.5) m.x += (o.x < m.x || o.x === m.x && o.id < m.id ? 1 : -1) * dt * m.s * 1.7; /* nhường chỗ nhau */ const base = h - (back ? this.lane * 0.3 : 0) - 3 + gone, up = Math.max(0, m.y);
      x.globalAlpha = 0.3 * k * (1 - Math.min(0.8, up / m.s / 2)); x.fillStyle = '#1c1030'; x.beginPath(); x.ellipse(m.x, base, m.s * 0.62, m.s * 0.09, 0, 0, TAU); x.fill();
      if (Math.abs(m.stride) > 0.7 && m.v > this.u * 0.28) for (let i = 0; i < 3; i++) dot(x, m.x - m.dir * m.s * (0.5 + i * 0.28), base - (i + 1) * 3, 4.5 - i, [244, 248, 255], k * 0.6); // bụi tuyết dưới chân
      drawFolk(x, m.id, m.x, base - m.y, m.s * 2.2, { turn: m.rz, flip: m.flip, squash: m.sq, arms: m.arms, stride: m.stride, alpha: k });
    }
    for (const b of this.balls) { b.age += dt; const u = b.age / b.T, base = h + gone - (b.to.back ? this.lane * 0.3 : 0), X = b.x + (b.to.x - b.x) * u, Y = base - b.y0 * 1.3 - Math.sin(Math.PI * u) * this.tall; dot(x, X, Y, this.tall * 0.09, [255, 255, 255], k); if (u >= 1) { b.to.fall = 1.2; for (let i = 0; i < 8; i++) dot(x, X + Math.cos(i) * 9, Y + Math.sin(i) * 9, 3, [255, 255, 255], k * 0.8); } }
    this.balls = this.balls.filter(b => b.age < b.T);
    for (const p of this.peek) { // ngó đầu xuống từ mép trên, vẫy tay rồi thụt lên
      const c = ((age - p.t) % 5) / 5; if (age < p.t) continue; const out = back1(cl(c * 5.5)) * (1 - eio(cl((c - 0.7) * 6))) * k; if (out <= 0) continue;
      drawFolk(x, p.id, p.x * w, this.tall * 0.46 - (1 - out) * this.tall * 0.8, this.tall, { turn: Math.PI + Math.sin(t * 2.3 + p.t) * 0.16, arms: [1 + Math.sin(t * 9 + p.t) * 0.4, 1 - Math.sin(t * 9 + p.t) * 0.4] });
    }
  }
  // Các chú ở hai cạnh: phóng vào từ ngoài màn hình, đáp xuống gờ tuyết, rồi vài giây lại bày một trò
  leap(x, p, t, age, k) {
    const { w } = this, home = p.sd < 0 ? p.inset : w - p.inset, u = cl((age - p.wait) / 0.62); if (u <= 0) return; const inn = -p.sd, calm = this.calm, e = 1 - (1 - u) ** 2, away = 1 - eio(k); let X = home + p.sd * (p.inset + p.s) * (1 - e), up = Math.sin(Math.PI * u) * p.s * 0.75, turn = u < 1 ? inn * TAU * (p.trick % 2 ? eio(u) : 0) - inn * 0.25 * Math.sin(Math.PI * u) : 0, sq = 0, flip = 1, arms = [u < 1 ? 1.5 : 0.2, u < 1 ? 1.5 : 0.2];
    if (u >= 1 && !calm) {
      const a = age - p.wait - 0.62, c = (a + p.ph) % p.beat, j = cl((c - 0.5) / 0.95), hop = Math.sin(Math.PI * j); sq = a < 0.2 ? 0.16 * Math.sin(Math.PI * a / 0.2) : c > 1.45 && c < 1.65 ? 0.14 * Math.sin(Math.PI * (c - 1.45) / 0.2) : 0; turn = Math.sin(t * 2.6 + p.ph) * 0.07; arms = [0.35 + Math.sin(t * 3 + p.ph) * 0.2, 0.35 - Math.sin(t * 3 + p.ph) * 0.2];
      if (p.trick === 0) { up = hop * p.s * 0.62; X += inn * hop * p.s * 0.42; turn += inn * TAU * eio(j); arms = [1.4 * hop + 0.3, 1.4 * hop + 0.3]; } // nhảy lộn vòng
      else if (p.trick === 1) { turn += Math.sin(c * 13) * 0.16 * hop; up = Math.abs(Math.sin(c * 6.5)) * p.s * 0.12 * hop; arms = p.sd < 0 ? [0.3, 1.3 + Math.sin(c * 15) * 0.5] : [1.3 + Math.sin(c * 15) * 0.5, 0.3]; } // vẫy chào
      else if (p.trick === 2) { flip = j > 0 && j < 1 ? Math.cos(j * TAU * 2) : 1; up = hop * p.s * 0.3; arms = [1.2, 1.2]; } // xoay vòng
      else { up = Math.abs(Math.sin(j * TAU * 1.5)) * p.s * 0.34; sq += up < p.s * 0.03 && j > 0 && j < 1 ? 0.14 : 0; arms = [0.9 + Math.sin(c * 12) * 0.6, 0.9 - Math.sin(c * 12) * 0.6]; } // nhún nhảy
    }
    const edge = p.sd < 0 ? 0 : w, wideL = (p.inset + p.s * 0.6) * cl((age - p.wait + 0.2) * 4) * (1 - away); x.globalAlpha = 0.95 * k; const g = x.createLinearGradient(0, p.y - 4, 0, p.y + p.s * 0.2); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#b9c8ee'); x.fillStyle = g; x.beginPath(); x.moveTo(edge, p.y - p.s * 0.06); x.bezierCurveTo(edge + inn * wideL * 0.6, p.y - p.s * 0.1, edge + inn * wideL * 1.02, p.y - p.s * 0.03, edge + inn * wideL, p.y + p.s * 0.05); x.bezierCurveTo(edge + inn * wideL * 0.8, p.y + p.s * 0.2, edge + inn * wideL * 0.3, p.y + p.s * 0.12, edge, p.y + p.s * 0.24); x.fill(); // gờ tuyết ở mép
    drawFolk(x, p.id, X + p.sd * away * p.s * 2, p.y - up, p.s, { turn, flip, squash: sq, arms, alpha: k });
  }
  drawSled(x, t, age, k) { // xe quà chạy ở mép trên sang phải và mép dưới sang trái, không qua giữa
    const s = this.u * 0.07, long = s * 10.2, T = 3.6 + this.w / this.u * 0.5;
    for (const [dir, y, wait] of [[1, Math.max(s * 1.5, this.h * 0.085), 0.1], [-1, this.h - s * 1.25, 0.7]]) {
      const c = (age - wait) / T; if (c < 0 || c > 1) continue; const head = -s + (this.w + long + s) * c; x.save(); if (dir < 0) { x.translate(this.w, 0); x.scale(-1, 1); }
      const bob = i => Math.sin(t * 11 + i * 1.4) * s * 0.09 - Math.sin(c * Math.PI) * s * 0.25, n = 3, at = i => head - s * 1.1 - i * s * 1.95, sx = at(n - 1) - s * 2.5;
      for (let i = 0; i < 26; i++) { const v = i / 26; dot(x, sx - s * (0.8 + v * 5), y + s * 0.3 + Math.sin(i * 3.1 + t * 5) * s * (0.15 + v * 0.45), 2.6 * (1 - v) + 0.8, i % 3 ? [255, 226, 160] : [255, 255, 255], k * (1 - v) * 0.8); }
      x.globalAlpha = 0.85 * k; x.strokeStyle = '#ffd98a'; x.lineWidth = 1.3; x.beginPath(); x.moveTo(sx + s * 0.8, y + s * 0.05); for (let i = n - 1; i >= 0; i--) x.lineTo(at(i) + s * 0.3, y + bob(i) - s * 0.05); x.stroke();
      cloudStill(x, make('sled', 1300, 3), { x: sx, y: y + bob(5) * 0.6, scale: s * 1.12, rz: Math.sin(t * 5) * 0.04, t }, 2.3, k); for (let i = 0; i < n; i++) cloudStill(x, make((t * 5.5 + i * 0.5) % 1 < 0.5 ? 'deer1' : 'deer2', 900, 3), { x: at(i), y: y + bob(i), scale: s, t }, 2.1, k); x.restore();
    }
  }
  shoot(x, y) { if (this.love.length < (this.lite ? 18 : 40)) this.love.push({ x, y, vx: (Math.random() - 0.5) * this.u * 0.9, vy: -this.u * (0.75 + Math.random() * 0.5), s: this.u * (0.024 + Math.random() * 0.03), ph: Math.random() * TAU, a: 1 }); } // tim bắn vọt lên từ đầu ngón tay
  rain(x, y, n = 1, top) { for (let i = 0; i < n && this.love.length < (this.lite ? 18 : 44); i++) this.love.push({ x: x + (Math.random() - 0.5) * this.u * 0.3, y, vx: (Math.random() - 0.5) * this.u * 0.5, vy: top ? this.u * 0.2 : -this.u * (0.2 + Math.random() * 0.45), s: this.u * (0.028 + Math.random() * 0.034), ph: Math.random() * TAU, a: 1 }); }
  drawLove(x, t, dt) {
    for (const p of this.love) { p.vy += this.u * 0.75 * dt; p.vy = Math.min(p.vy, this.u * 0.42); p.vx *= Math.exp(-dt * 0.9); p.x += (p.vx + Math.sin(t * 2.4 + p.ph) * this.u * 0.07) * dt; p.y += p.vy * dt; if (p.y > this.h * 0.86) p.a -= dt * 1.6; cloudStill(x, make('heart', 320, 6), { x: p.x, y: p.y, scale: p.s, ry: Math.sin(t * 1.8 + p.ph) * 0.7, rx: 0, rz: Math.sin(t * 1.3 + p.ph) * 0.3, t, steps: 6, plain: true }, p.s * 0.115, p.a); }
    this.love = this.love.filter(p => p.a > 0);
  }
  finger(x, y, t) { const l = this.tip; this.tip = [x, y]; const n = l ? Math.min(7, 1 + Math.hypot(x - l[0], y - l[1]) / 9) : 1; for (let i = 0; i < n && this.tail.length < 150; i++) { const v = i / n, a = Math.random() * TAU, q = Math.random() * 26; this.tail.push({ x: l ? l[0] + (x - l[0]) * v : x, y: l ? l[1] + (y - l[1]) * v : y, vx: Math.cos(a) * q, vy: Math.sin(a) * q + 14, s: 1.6 + Math.random() * 3, a: 1 }); } }
  drawTail(x, t, dt) { // vệt bụi vàng bám đầu ngón tay
    x.save(); x.globalCompositeOperation = 'lighter'; for (const p of this.tail) { p.x += p.vx * dt; p.y += p.vy * dt; p.a -= dt * 1.5; dot(x, p.x, p.y, p.s * (0.5 + p.a), [255, 206, 110], p.a); } this.tail = this.tail.filter(p => p.a > 0);
    if (this.tip) { const [X, Y] = this.tip; dot(x, X, Y, 34, [255, 190, 90], 0.42); dot(x, X, Y, 13, [255, 236, 180], 1); for (let i = 0; i < 9; i++) { const a = t * 3.4 + i * 0.7, r = 13 + 6 * Math.sin(t * 4 + i * 2); dot(x, X + Math.cos(a) * r, Y + Math.sin(a) * r, 3, [255, 246, 214], 0.9); } } x.restore();
  }
}
