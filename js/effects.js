// Hiệu ứng quanh màn hình, vẽ bằng canvas 2D: dây treo, đàn người tuyết, tuần lộc, tim rơi, vệt sáng đầu ngón tay
import { make, cloudStill, dot, rng, cl, eio, TAU } from './shapes.js';
import { stamp, pixelHeart, PIXEL } from './stamps.js';
const back = u => { u = cl(u); const c = 1.4; return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2; };

export class Effects {
  constructor() { this.age = {}; this.k = {}; this.on = {}; this.love = []; this.tail = []; this.snow = []; this.lite = false; this.calm = false; }
  clear() { this.age = {}; this.k = {}; this.on = {}; this.love = []; this.tail = []; this.snow = []; }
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
    this.size = u * (wide ? 0.085 : 0.088); const m = this.lite ? 7 : 10;
    this.men = Array.from({ length: m }, (_, i) => ({ dir: i % 2 ? -1 : 1, x: i % 2 ? w + this.size * (1.4 + i * 0.75) : -this.size * (1.4 + i * 0.75), v: u * (0.24 + R() * 0.2), s: this.size * (i % 3 ? 1 : 0.8), hop: R() * 2, rate: 2.1 + R() * 0.6, jump: 1.6 + R() * 3, air: 0, ph: R() * TAU }));
    this.peek = [[0.1, 0.3], [0.87, 1.5], [0.3, 2.9], [0.7, 4.1]].map(([x, t]) => ({ x: wide ? 0.12 + x * 0.76 : x, t }));
    const count = k => Math.round(k * (this.lite ? 0.55 : 1) * (wide ? 1.7 : 1)), big = () => R() ** 3;
    this.sky = Array.from({ length: count(95) }, () => { const b = big(); return { x: R(), y: R(), s: u * (0.016 + b * 0.048), rate: 0.55 + R() * 1.1, ph: R() * TAU, rz: (R() - 0.5) * 0.7, full: b > 0.7 }; }); // sao viền lấp lánh kín màn hình
    this.flow = Array.from({ length: count(70) }, () => { const b = big(); return { x: R(), y: R(), s: u * (0.02 + b * 0.075), v: 0.035 + R() * 0.06 + b * 0.05, kind: ['pink', 'rose', 'white'][Math.floor(R() * 3)], soft: b > 0.5 ? 0.45 : 1, rate: 0.6 + R() * 1.2, ph: R() * TAU }; }); // tim hồng trắng trôi xuống
    this.coins = Array.from({ length: wide ? 12 : 7 }, (_, i) => ({ x: (i + 0.5) / (wide ? 12 : 7) + (R() - 0.5) * 0.06, y: -0.1 - (i * 0.37 % 1) * 0.5, s: u * (0.085 + R() * 0.05), v: 0.26 + R() * 0.12, spin: 1.8 + R() * 1.6, ph: R() * TAU })); // tim pixel mang chữ cái đầu của tên
    this.lane = this.size * 2.15; // chiều cao dải dưới cùng dành cho người tuyết
  }
  warm() { // vẽ sẵn các góc xoay hay dùng, để lúc chạy không khựng
    const c = document.createElement('canvas').getContext('2d'), J = []; for (const s of [this.size, this.size * 0.8]) for (let q = -7; q <= 7; q++) J.push(() => this.man(c, 0, 0, s, q / 14, 0, 0)); for (const [k, r, n] of [['star', 0.07, 800], ['star', 0.056, 800], ['starS', 0.07, 800], ['starS', 0.056, 800], ['star', 0.04, 800], ['starS', 0.04, 800], ['star', 0.027, 260], ['starS', 0.027, 260], ['moon', 0.09, 800], ['ball', 0.045, 800]]) for (let q = k === 'moon' ? -1 : -5; q <= (k === 'moon' ? 1 : 5); q++) J.push(() => cloudStill(c, make(k, n, 4), { x: 0, y: 0, scale: this.u * r, ry: q / 7, rx: 0, t: 0, steps: 7 }, this.u * r * 0.072, 1));
    for (let z = Math.round(this.u * 0.028 * 1.08 / 4); z <= Math.round(this.u * 0.062 * 1.08 / 4); z++) for (let q = -4; q <= 4; q++) J.push(() => cloudStill(c, make('heart', 320, 6), { x: 0, y: 0, scale: z * 4 / 1.08, ry: q / 6, rx: 0, t: 0, steps: 6, plain: true }, z * 4 / 1.08 * 0.115, 1));
    for (const k of ['deer1', 'deer2', 'sled']) J.push(() => cloudStill(c, make(k, 900, 3), { x: 0, y: 0, scale: this.u * 0.07, t: 0 }, 2.4, 1)); return J;
  }
  man(x, X, Y, s, ry, rz, t, alpha = 1) { cloudStill(x, make('snowman', this.lite ? 800 : 1300, 5), { x: X, y: Y, scale: s, ry, rx: 0, rz, t }, Math.max(1.9, s * 0.082), alpha); }
  draw(x, t, dt) {
    for (const n of Object.keys(this.age)) { this.age[n] += dt; if (!this.on[n]) this.k[n] = Math.max(0, this.k[n] - dt / 0.5); }
    if (this.k.sky > 0) this.drawSky(x, t, this.age.sky, this.k.sky); if (this.k.flow > 0) this.drawFlow(x, t, dt, this.age.flow, this.k.flow); if (this.k.hang > 0) this.drawHang(x, t, this.age.hang, this.k.hang); if (this.k.men > 0) this.drawMen(x, t, dt, this.age.men, this.k.men); if (this.k.sled > 0) this.drawSled(x, t, this.age.sled, this.k.sled);
    this.drawLove(x, t, dt); this.drawSnow(x, t, dt); this.drawTail(x, t, dt); x.globalAlpha = 1;
  }
  drawHang(x, t, age, k) {
    for (const s of this.strings) {
      const u = (age - s.wait) / 0.75; if (u <= 0) continue; const l = s.len * back(u) * eio(k) - (1 - eio(k)) * this.u * 0.1, a = this.calm ? 0 : s.amp * Math.sin(t * s.w + s.ph) + 0.3 * Math.exp(-(age - s.wait) * 1.5) * Math.sin((age - s.wait) * 5.2 + s.ph), X = s.x * this.w, sx = Math.sin(a), sy = Math.cos(a), al = 0.55 + 0.45 * s.near;
      x.globalAlpha = al * 0.9; x.strokeStyle = s.near > 0.8 ? '#ffe2a6' : '#e9dcf2'; x.lineWidth = 0.8 + s.near * 0.7; x.beginPath(); x.moveTo(X, -4); x.quadraticCurveTo(X + sx * l * 0.35, sy * l * 0.5, X + sx * l, sy * l); x.stroke(); // dây thật, hơi võng theo đà
      for (const it of s.items) { const d = l * it.at, bend = it.at * (0.7 + 0.3 * it.at), r = it.r, cx = X + sx * l * bend, cy = sy * d + (it.at === 1 ? r * 0.92 : 0); dot(x, cx, cy, r * 1.5, [255, 214, 150], 0.22 * al); cloudStill(x, make(it.kind, it.at === 1 ? 800 : 260, 4), { x: cx, y: cy, scale: r, ry: it.kind === 'moon' ? 0.15 * Math.sin(t + it.ph) : 0.75 * Math.sin(t * 0.8 + it.ph), rx: 0, rz: a * 1.4, t, steps: 7 }, r * 0.072, al); }
    }
  }
  drawSky(x, t, age, k) { // từng ngôi sao sáng dần rồi tắt, lệch nhịp nhau
    for (const s of this.sky) { const w = Math.sin(t * s.rate * 1.6 + s.ph), a = cl(age * 2 - s.x * 0.7) * k * (this.calm ? 0.6 : w > 0 ? w * (2 - w) : 0); if (a > 0.02) stamp(x, s.full ? 'starFull' : 'starLine', s.x * this.w, s.y * this.h, s.s, a, s.rz); }
  }
  drawFlow(x, t, dt, age, k) {
    for (const p of this.flow) { if (!this.calm) p.y += p.v * dt; if (p.y > 1.08) { p.y = -0.08; p.x = Math.random(); } const a = cl(age * 1.8) * k * p.soft * (0.35 + 0.65 * Math.sin(t * p.rate + p.ph) ** 2); stamp(x, p.kind, (p.x + Math.sin(t * 0.6 + p.ph) * 0.025) * this.w, p.y * this.h, p.s, a, Math.sin(t * 0.8 + p.ph) * 0.15); }
    if (this.letter) for (const c of this.coins) { // rơi và xoay vòng như đồng xu, chữ luôn đọc được
      if (!this.calm) c.y += c.v * dt; if (c.y > 1.12) c.y = -0.12; const f = this.calm ? 1 : Math.cos(t * c.spin + c.ph), X = (c.x + Math.sin(t * 0.9 + c.ph) * 0.02) * this.w, Y = c.y * this.h; x.save(); x.globalAlpha = k * cl(age * 2); x.translate(X, Y); x.rotate(Math.sin(t * 0.9 + c.ph) * 0.18); x.scale(Math.max(0.08, Math.abs(f)), 1); x.drawImage(this.letter, -c.s, -c.s, c.s * 2, c.s * 2); x.restore();
    }
  }
  setName(name) { this.letter = pixelHeart([...name.trim().toLocaleUpperCase('vi')][0] || ''); }
  // Một nắm tuyết văng ra từ quả cầu mỗi lần lắc
  puff(x, y, r, n = 16) { for (let i = 0; i < n && this.snow.length < (this.lite ? 60 : 140); i++) { const a = Math.random() * TAU, v = this.u * (0.15 + Math.random() * 0.5); this.snow.push({ x: x + Math.cos(a) * r * 0.8, y: y + Math.sin(a) * r * 0.8, vx: Math.cos(a) * v, vy: Math.sin(a) * v - this.u * 0.25, s: 2 + Math.random() * 4.5, a: 1, ph: a }); } }
  drawSnow(x, t, dt) { for (const p of this.snow) { p.vy = Math.min(p.vy + this.u * 1.1 * dt, this.u * 0.5); p.vx *= Math.exp(-dt * 1.5); p.x += (p.vx + Math.sin(t * 2 + p.ph) * 14) * dt; p.y += p.vy * dt; if (p.y > this.h * 0.9) p.a -= dt * 2; dot(x, p.x, p.y, p.s, [246, 248, 255], p.a); } this.snow = this.snow.filter(p => p.a > 0 && p.y < this.h + 20); }
  drawMen(x, t, dt, age, k) {
    const { w, h } = this, gone = (1 - eio(k)) * this.lane * 1.3;
    for (const m of this.men) { // chui ra từ hai cánh, chạy nhảy qua lại ở mép dưới
      m.x += m.dir * m.v * dt * (this.calm ? 0.3 : 1); if (m.dir > 0 ? m.x > w + m.s * 1.6 : m.x < -m.s * 1.6) m.dir *= -1; m.hop += dt * m.rate; m.jump -= dt; if (m.jump < 0) { m.jump = 2.4 + (m.ph * 7 % 2); m.air = 1; }
      m.air = Math.max(0, m.air - dt / 0.75); const p = m.hop % 1, up = this.calm ? 0 : Math.sin(Math.PI * p) * m.s * 0.42 + Math.sin(Math.PI * m.air) * m.s * 1.5, sq = this.calm ? 0 : up < m.s * 0.1 ? 0.1 : -0.04, y = h - m.s * 1.02 - up + gone;
      x.globalAlpha = 0.28 * (1 - Math.min(0.8, up / m.s / 2)) * k; x.fillStyle = '#1c1030'; x.beginPath(); x.ellipse(m.x, h - m.s * 0.06 + gone, m.s * 0.5, m.s * 0.07, 0, 0, TAU); x.fill();
      x.save(); x.translate(m.x, y + m.s); x.scale(1 + sq, 1 - sq); this.man(x, 0, -m.s, m.s, m.dir * 0.42, m.dir * 0.09 + Math.sin(m.hop * Math.PI) * 0.1 + (m.air ? m.dir * TAU * eio(1 - m.air) * (m.ph > 3 ? 1 : 0) : 0), t); x.restore();
    }
    for (const p of this.peek) { // ngó đầu xuống từ mép trên
      const c = ((age - p.t) % 5.2) / 5.2; if (age < p.t) continue; const out = eio(cl(c * 6)) * (1 - eio(cl((c - 0.62) * 6))) * k; if (out <= 0) continue;
      const s = this.size * 1.12; this.man(x, p.x * w, -s * 1.35 + out * s * 1.5, s, Math.sin(t * 1.7 + p.t) * 0.45, Math.PI + Math.sin(t * 2.1 + p.t) * 0.14, t);
    }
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
