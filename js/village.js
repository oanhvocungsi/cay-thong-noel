import { quality } from './quality.js';
// Làng tuyết lúc chạng vạng, tông Hồng tuyết. Vẽ hoàn toàn bằng code nên không lo nguồn ảnh.
// Cảnh nền vẽ sẵn một lần; lớp đèn vẽ riêng để bật sáng dần khi người xem chạm.
import { rng, dot, pick, cl, TAU } from './shapes.js';
const SKY = ['#2a1a40', '#56305f', '#9a4f78', '#e08a92', '#ffd0b4'], SNOW = [246, 222, 232], SHADE = [142, 98, 150], DEEP = [92, 60, 116];
const css = (c, a = 1) => `rgba(${c.map(Math.round)},${a})`, hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const layer = (w, h, d) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * d); c.height = Math.ceil(h * d); const x = c.getContext('2d'); x.scale(d, d); return [c, x]; };

export class Village {
  constructor(w, h, d, opt = {}) { // opt.noSky: không vẽ bầu trời, để cảnh kết tự vẽ trời sáng hoặc đêm
    this.steps = this.paint(w, h, d, opt);
    if (!opt.progressive) this.prepare();
  }
  prepare(oneStep = false) {
    while (this.steps) {
      if (this.steps.next().done) this.steps = null;
      else if (oneStep) return false;
    }
    return true;
  }
  *paint(w, h, d, opt) {
    Object.assign(this, { w, h, d, lamps: [], smoke: [], lights: [], wins: [], gi: 0 }); this.hz = h * (w > h * 0.9 ? 0.56 : 0.6); const R = rng(24), wide = w > h * 0.9, u = (this.u = wide ? h * 0.92 : Math.min(w * 1.28, h * 0.62)), hz = h * (wide ? 0.56 : 0.6), vp = w * 0.5; // u: cỡ chuẩn của nhà cửa, vp: điểm tụ cuối phố
    const [c, x] = layer(w, h, d); this.base = c; this.x = x; this.R = R;
    if (!opt.noSky) this.sky(hz);
    yield;
    this.hills(hz); const snow = (y0, y1, a) => { const q = x.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, css(pick(SNOW, [255, 214, 200], 0.35))); q.addColorStop(0.5, css(pick(SNOW, SHADE, 0.4))); q.addColorStop(1, css(pick(SHADE, DEEP, a))); return q; };
    x.fillStyle = snow(hz - u * 0.02, h, 0.3); x.beginPath(); x.moveTo(0, hz + u * 0.02); x.bezierCurveTo(w * 0.25, hz - u * 0.03, w * 0.7, hz + u * 0.03, w, hz); x.lineTo(w, h); x.lineTo(0, h); x.fill();
    for (let i = 0; i < 30; i++) { const px = w * R(), far = R(); if (Math.abs(px - vp) > u * 0.1) this.pine(px, hz + u * (0.015 + 0.03 * far), u * (0.06 + 0.05 * far), 0.55 - far * 0.2); }
    yield;
    // con phố thẳng về phía sau, hai bên là hai dãy nhà nhỏ dần
    const road = (k, col) => { x.fillStyle = col; x.beginPath(); x.moveTo(vp - u * 0.014 * k, hz + u * 0.03); x.lineTo(vp + u * 0.014 * k, hz + u * 0.03); x.lineTo(vp + u * 0.36 * k, h); x.lineTo(vp - u * 0.36 * k, h); x.fill(); };
    road(1, css(pick(SHADE, SNOW, 0.3), 0.85)); road(0.62, css(pick(SHADE, SNOW, 0.58), 0.7)); for (const s of [-1, 1]) { x.strokeStyle = css(pick(SHADE, DEEP, 0.3), 0.16); x.lineWidth = u * 0.005; x.beginPath(); x.moveTo(vp + s * u * 0.005, hz + u * 0.04); x.lineTo(vp + s * u * 0.12, h); x.stroke(); }
    const Z = [1, 1.28, 1.65, 2.1, 2.7, 3.5, 4.5, 5.8, 7.5, 9.6], reach = wide ? 0.66 : 0.43, drop = wide ? 0.38 : 0.36, home = Z.map((z, i) => ({ i, z, side: i % 2 ? 1 : -1, x: vp + (i % 2 ? 1 : -1) * u * reach / z, y: hz + u * (0.025 + drop / z), s: u * 0.36 / z }));
    this.group(Z.length, vp, hz + u * 0.035, u * 0.3); this.pine(vp, hz + u * 0.05, u * 0.3, 0.06, true); this.tree = Z.length; // cây thông lớn cuối phố, sáng sau cùng
    const WALL = [[112, 66, 78], [128, 74, 64], [94, 62, 98], [122, 88, 74], [100, 72, 92]];
    for (const k of [...home].reverse()) {
      yield;
      const { i, x: hx, y, s, side } = k;
      for (const g of this.lights.slice(i + 1)) if (g) { const { y: q } = g; q.save(); q.globalCompositeOperation = 'destination-out'; q.fillStyle = '#000'; q.beginPath(); for (const [a, b] of [[-0.56, 0], [-0.67, 0.36], [-0.3, 0.78], [0.28, 0.78], [0.63, 0.36], [0.5, 0]]) q.lineTo(hx - side * a * s, y - b * s); q.fill(); q.restore(); } // nhà trước che ánh đèn nhà sau
      this.group(i, hx, y, s); this.shade(hx, y, s); this.house(hx, y, s, -side, s < u * 0.075, WALL[i % 5]);
      const other = home[i + 1]; if (other && i < 7) this.garland(hx - side * s * 0.12, y - s * 0.78, other.x + side * other.s * 0.12, other.y - other.s * 0.78, s, i + 1); // dây đèn căng ngang phố
    }
    yield;
    this.snowman(vp + u * (wide ? 0.3 : 0.2), h - u * 0.07, u * 0.055);
    if (wide) for (const [px, s, b] of [[-0.01, 0.62, 0.05], [1.01, 0.66, 0.05]]) this.pine(w * px, h + u * b, u * s, 0.12); // hai cây ôm hai mép
    const v = x.createLinearGradient(0, h * 0.75, 0, h); v.addColorStop(0, 'rgba(42,26,64,0)'); v.addColorStop(1, 'rgba(42,26,64,.6)'); x.fillStyle = v; x.fillRect(0, 0, w, h);
  }
  // Đèn của mỗi nhà nằm trên một tấm riêng để bật lần lượt
  group(i, cx, by, s) { const X = cx - s * 1.7, Y = by - s * 1.5, [c, y] = layer(s * 3.4, s * 2.2, this.d); y.translate(-X, -Y); y.globalCompositeOperation = 'lighter'; this.y = y; this.gi = i; this.lights[i] = { c, y, X, Y, w: s * 3.4, h: s * 2.2 }; }
  shade(cx, by, s) { const { x } = this; x.fillStyle = css(DEEP, 0.28); x.beginPath(); x.ellipse(cx, by, s * 0.72, s * 0.07, 0, 0, TAU); x.fill(); }
  garland(x1, y1, x2, y2, s, g) { const { x } = this, sag = s * 0.22, at = v => [x1 + (x2 - x1) * v, y1 + (y2 - y1) * v + sag * 4 * v * (1 - v)], n = 11; x.strokeStyle = 'rgba(60, 34, 66, .7)'; x.lineWidth = Math.max(0.6, s * 0.008); x.beginPath(); for (let v = 0; v <= 1.001; v += 0.1) x.lineTo(...at(v)); x.stroke(); for (let i = 1; i < n; i++) this.lamps.push([...at(i / n), s * 0.011, [[255, 206, 112], [255, 120, 130], [150, 226, 180], [255, 176, 214]][i % 4], i * 1.7, i / n, g]); }
  sky(hz) {
    const { x, w, h, R } = this, g = x.createLinearGradient(0, 0, 0, hz); SKY.forEach((s, i) => g.addColorStop([0, 0.36, 0.64, 0.87, 1][i], s)); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 130; i++) { const yy = Math.pow(R(), 1.5) * hz * 0.75; dot(x, R() * w, yy, 0.7 + R() * 1.5, [255, 240, 246], (0.3 + R() * 0.7) * (1 - yy / hz)); }
    for (let i = 0; i < 22; i++) { const cy = hz * (0.3 + R() * 0.62), low = cy > hz * 0.62; x.save(); x.globalAlpha = 1; x.translate(R() * w, cy); x.scale(Math.max(w, h * 0.6) * (0.16 + R() * 0.34), h * (0.004 + R() * 0.013)); const q = x.createRadialGradient(0, 0, 0, 0, 0, 1), c = low ? [255, 176, 170] : [140, 78, 132]; q.addColorStop(0, css(c, 0.55)); q.addColorStop(1, css(c, 0)); x.fillStyle = q; x.fillRect(-1, -1, 2, 2); x.restore(); }
    const r = this.u * 0.05, mx = w * 0.8, my = h * 0.13, q = x.createRadialGradient(mx, my, 0, mx, my, r * 5); q.addColorStop(0, 'rgba(255,226,214,.35)'); q.addColorStop(1, 'rgba(255,226,214,0)'); x.globalAlpha = 1; x.fillStyle = q; x.fillRect(mx - r * 5, my - r * 5, r * 10, r * 10); // trăng khuyết
const [mc, m] = layer(r * 2.4, r * 2.4, 3), o = r * 1.2; m.fillStyle = '#ffe9da'; m.beginPath(); m.arc(o, o, r, 0, TAU); m.fill(); m.globalCompositeOperation = 'destination-out'; m.beginPath(); m.arc(o + r * 0.42, o - r * 0.16, r * 0.82, 0, TAU); m.fill(); x.drawImage(mc, mx - o, my - o, o * 2, o * 2);
  }
  hills(hz) {
    const { x, w, u, R } = this;
    for (const [amp, base, dark, tip] of [[0.3, 0.02, [150, 92, 138], [255, 206, 200]], [0.19, 0.03, [112, 68, 124], [240, 176, 190]]]) { // núi có tuyết trên đỉnh
      const P = []; let px = -u * 0.1; while (px < w + u * 0.1) { P.push([px, hz - u * amp * (0.25 + 0.75 * R()) * (0.55 + 0.45 * Math.cos((px / w - 0.5) * 2.4))], [px + u * (0.07 + R() * 0.07), hz - u * amp * 0.3 * R()]); px += u * (0.16 + R() * 0.13); }
      x.fillStyle = css(dark); x.beginPath(); x.moveTo(-u, hz + u * base); P.forEach(p => x.lineTo(...p)); x.lineTo(w + u, hz + u * base + 20); x.fill();
      for (let i = 0; i < P.length; i += 2) { const [a, b] = P[i], s = (hz - b) * 0.5; x.fillStyle = css(tip, 0.8); x.beginPath(); x.moveTo(a, b); const l = P[i - 1], r = P[i + 1], at = (q, k) => [a + (q[0] - a) * k, b + (q[1] - b) * k]; if (!l || !r) continue; const A = at(l, 0.55), B = at(r, 0.42); x.lineTo(...B); x.lineTo(a + s * 0.12, b + s * 0.34); x.lineTo(a - s * 0.02, b + s * 0.62); x.lineTo(a - s * 0.14, b + s * 0.36); x.lineTo(...A); x.fill(); }
    }
    const q = x.createLinearGradient(0, hz - u * 0.16, 0, hz + u * 0.04); q.addColorStop(0, 'rgba(255,196,176,0)'); q.addColorStop(1, 'rgba(255,196,176,.5)'); x.fillStyle = q; x.fillRect(0, hz - u * 0.16, w, u * 0.2);
  }
  // fog 0..1: càng xa càng chìm vào màu trời. lit: cây thông giăng đèn
  pine(cx, by, s, fog, lit) {
    if (lit) this.big = { cx, by, s }; // chỗ cây thông lớn, để treo thư lên
    const { x, R } = this, top = by - s, mixc = c => css(pick(c, [214, 128, 150], fog)), n = Math.round(Math.min(2600, 120 + s * s * 0.05)), half = k => s * 0.3 * k * (0.78 + 0.32 * ((k * 6.5) % 1)) + s * 0.012;
    x.fillStyle = mixc([70, 40, 48]); x.fillRect(cx - s * 0.02, by - s * 0.06, s * 0.04, s * 0.08);
    x.fillStyle = mixc([38, 48, 66]); x.beginPath(); x.moveTo(cx, top); for (let k = 0; k <= 0.96; k += 0.02) x.lineTo(cx + half(k) * 0.9, top + k * s); for (let k = 0.96; k >= 0; k -= 0.02) x.lineTo(cx - half(k) * 0.9, top + k * s); x.fill(); x.lineCap = 'round';
    const st = Array.from({ length: n }, () => [Math.sqrt(R()) * 0.95, R() * 2 - 1, R(), R()]).sort((a, b) => b[0] - a[0]);
    for (const [k, q, a, b] of st) { const ph = (k * 6.5) % 1, px = cx + q * half(k), py = top + k * s, l = s * (0.022 + b * 0.022), an = Math.PI / 2 - q * 1.15, snowy = ph < 0.42 && a > 0.3; x.strokeStyle = mixc(snowy ? pick([226, 180, 206], [255, 240, 240], b) : pick([30, 52, 66], [72, 112, 104], b * (0.4 + ph))); x.lineWidth = Math.max(0.7, s * (snowy ? 0.011 : 0.006)); x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(an) * l, py + Math.sin(an) * l); x.stroke(); }
    if (!lit) return;
    for (let i = 0; i < 90; i++) { const k = 0.06 + 0.88 * Math.sqrt((i + R()) / 90), q = (R() * 2 - 1) * 0.92; this.lamps.push([cx + q * half(k), top + k * s, s * 0.0055 * (0.8 + R() * 0.8), [[255, 206, 112], [255, 120, 120], [255, 236, 196]][i % 5 > 2 ? 2 : i % 5 === 1 ? 1 : 0], R() * TAU, k, this.gi]); }
    this.lamps.push([cx, top - s * 0.012, s * 0.02, [255, 226, 140], 0, 0, this.gi]); this.star = [cx, top - s * 0.02, s * 0.05]; this.glow(cx, by - s * 0.4, s * 0.55, [255, 176, 120], 0.35);
  }
  glow(cx, cy, r, c, a) { const { y } = this, q = y.createRadialGradient(cx, cy, 0, cx, cy, r); q.addColorStop(0, css(c, a)); q.addColorStop(1, css(c, 0)); y.fillStyle = q; y.fillRect(cx - r, cy - r, r * 2, r * 2); }
  house(cx, by, s, dir, tiny, wall = [112, 66, 78]) {
    const { x, y, R } = this, wood = [150, 92, 84], P = (a, b) => [cx + a * s * dir, by - b * s], poly = (pts, f, c = x) => { c.fillStyle = f; c.beginPath(); pts.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...P(...p))); c.closePath(); c.fill(); };
    const snowRoof = (a, peak, b, t) => { // mái tuyết dày, mép dưới lượn tròn
      const A = P(...a), M = P(...peak), B = P(...b), q = x.createLinearGradient(0, M[1], 0, A[1]); q.addColorStop(0, css([255, 240, 238])); q.addColorStop(1, css(pick(SNOW, SHADE, 0.45))); x.fillStyle = q; x.strokeStyle = q; x.lineJoin = x.lineCap = 'round'; x.lineWidth = t * s; x.beginPath(); x.moveTo(...A); x.lineTo(...M); x.lineTo(...B); x.stroke();
    };
    const window_ = (a, b, w, h) => { // khung cửa tối, ánh đèn nằm ở lớp sáng
      poly([[a - 0.012, b - 0.012], [a + w + 0.012, b - 0.012], [a + w + 0.012, b + h + 0.012], [a - 0.012, b + h + 0.012]], css([74, 42, 60])); poly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], css([58, 38, 70]));
      const [X, Y] = P(a + w / 2, b + h / 2), [A, B] = P(a, b + h), [A2, B2] = P(a + w, b); this.wins.push({ house: this.gi, x: Math.min(A, A2), y: Math.min(B, B2), w: Math.abs(A2 - A), h: Math.abs(B2 - B) }); const g = y.createRadialGradient(X, Y, 0, X, Y, s * w * 1.1); g.addColorStop(0, '#ffe6a8'); g.addColorStop(1, '#ff9d4d'); poly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], g, y); this.glow(X, Y, s * w * 2.4, [255, 160, 84], 0.4);
      x.fillStyle = css([74, 42, 60]); if (!tiny) { for (const c of [x, y]) { c.save(); if (c === y) { c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; } const [l, tt] = P(a + w / 2, b + h); c.fillRect(l - s * 0.006, tt, s * 0.012, s * h); const [l2, t2] = P(dir > 0 ? a : a + w, b + h * 0.52); c.fillRect(l2, t2 - s * 0.006, s * w, s * 0.012); c.restore(); } snowRoof([a - 0.01, b - 0.016], [a + w / 2, b - 0.02], [a + w + 0.01, b - 0.016], 0.026); }
    };
    if (tiny) { poly([[-0.5, 0], [0.5, 0], [0.5, 0.4], [0, 0.8], [-0.5, 0.4]], css(pick(wall, [190, 110, 130], 0.4))); snowRoof([-0.58, 0.4], [0, 0.88], [0.58, 0.4], 0.16); window_(-0.3, 0.1, 0.22, 0.24); window_(0.1, 0.1, 0.22, 0.24); return; }
    poly([[0.14, 0.5], [0.14, 0.86], [0.26, 0.86], [0.26, 0.5]], css([96, 56, 72])); snowRoof([0.13, 0.87], [0.2, 0.885], [0.27, 0.87], 0.05); this.smoke.push([P(0.2, 0.93), s]); // ống khói
    const body = x.createLinearGradient(0, by - s * 0.5, 0, by); body.addColorStop(0, css(pick(wall, [60, 34, 60], 0.35))); body.addColorStop(1, css(wall)); poly([[-0.56, 0], [0.5, 0], [0.5, 0.4], [0.2, 0.7], [-0.26, 0.7], [-0.56, 0.4]], body);
    for (let i = 1; i < 12; i++) { x.strokeStyle = css([60, 34, 56], 0.45); x.lineWidth = Math.max(0.6, s * 0.005); x.beginPath(); x.moveTo(...P(-0.56, i * 0.036)); x.lineTo(...P(0.5, i * 0.036)); x.stroke(); }
    const q = x.createLinearGradient(0, by - s * 0.76, 0, by - s * 0.36); q.addColorStop(0, css([255, 238, 238])); q.addColorStop(0.6, css(pick(SNOW, SHADE, 0.25))); q.addColorStop(1, css(pick(SNOW, SHADE, 0.6))); x.lineJoin = 'round'; x.strokeStyle = q; x.lineWidth = s * 0.05; poly([[-0.64, 0.38], [-0.28, 0.74], [0.26, 0.74], [0.6, 0.38]], q); x.stroke(); // mái chính
    poly([[-0.36, 0], [0.06, 0], [0.06, 0.4], [-0.15, 0.62], [-0.36, 0.4]], css(pick(wood, wall, 0.3))); snowRoof([-0.44, 0.36], [-0.15, 0.68], [0.14, 0.36], 0.085); // gian trước
    const [dx, dy] = P(-0.15, 0.2); x.fillStyle = css([84, 44, 56]); x.beginPath(); x.arc(dx, dy, s * 0.075, Math.PI, 0); x.lineTo(dx + s * 0.075, by); x.lineTo(dx - s * 0.075, by); x.fill(); x.strokeStyle = css([196, 130, 104]); x.lineWidth = s * 0.012; x.stroke(); // cửa và vòng lá
    for (let i = 0; i < 60; i++) { const a = R() * TAU, r = s * (0.034 + R() * 0.012); dot(x, dx + Math.cos(a) * r, dy - s * 0.005 + Math.sin(a) * r, s * 0.008, i % 9 ? pick([34, 92, 74], [110, 180, 130], R()) : [240, 70, 80], 1); }
    window_(0.17, 0.12, 0.12, 0.17); window_(0.33, 0.12, 0.12, 0.17); window_(-0.52, 0.12, 0.11, 0.17); window_(-0.2, 0.4, 0.1, 0.1); this.glow(dx, dy + s * 0.05, s * 0.28, [255, 170, 96], 0.3);
    const strand = (a, b, n, sag) => { for (let i = 0; i <= n; i++) { const v = i / n, [X, Y] = P(a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v - sag * Math.sin(Math.PI * v)); this.lamps.push([X, Y, s * 0.009, [[255, 206, 112], [255, 110, 120], [140, 226, 170], [255, 170, 214]][i % 4], i * 1.7, v, this.gi]); } };
    strand([-0.43, 0.33], [-0.15, 0.6], 9, 0); strand([-0.15, 0.6], [0.13, 0.33], 9, 0); strand([0.14, 0.34], [0.6, 0.34], 10, 0.03); // đèn viền mái
    const [gx, gy] = P(-0.15, -0.02); y.save(); y.translate(gx, gy); y.scale(1, 0.28); y.translate(-gx, -gy); this.glow(gx, gy, s * 0.6, [255, 176, 110], 0.45); y.restore();
  }
  fence(x1, y1, x2, y2) {
    const { x, u } = this, n = 6; x.lineCap = 'round'; const line = (a, b, c, d, w, col) => { x.strokeStyle = css(col); x.lineWidth = w; x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); };
    for (const k of [0.02, 0.042]) { line(x1, y1 - u * k, x2, y2 - u * k * 1.25, u * 0.007, [96, 56, 76]); line(x1, y1 - u * k - u * 0.005, x2, y2 - u * k * 1.25 - u * 0.006, u * 0.005, [255, 232, 236]); }
    for (let i = 0; i < n; i++) { const v = i / (n - 1), px = x1 + (x2 - x1) * v, py = y1 + (y2 - y1) * v, s = u * (0.058 + 0.02 * v); line(px, py, px, py - s, u * 0.011, [84, 48, 68]); line(px - u * 0.002, py - s, px + u * 0.002, py - s, u * 0.015, [255, 238, 240]); }
  }
  snowman(cx, by, s) {
    const { x } = this, b = (y, r) => { const q = x.createRadialGradient(cx - r * 0.35, y - r * 0.4, 0, cx, y, r); q.addColorStop(0, '#fff6f4'); q.addColorStop(0.6, css(SNOW)); q.addColorStop(1, css(pick(SNOW, SHADE, 0.7))); x.fillStyle = q; x.beginPath(); x.arc(cx, y, r, 0, TAU); x.fill(); };
    x.fillStyle = css(DEEP, 0.35); x.beginPath(); x.ellipse(cx, by, s * 1.1, s * 0.22, 0, 0, TAU); x.fill(); b(by - s * 0.7, s * 0.78); b(by - s * 1.75, s * 0.52); x.strokeStyle = '#e2343f'; x.lineCap = 'round'; x.lineWidth = s * 0.2; x.beginPath(); x.moveTo(cx - s * 0.42, by - s * 1.34); x.quadraticCurveTo(cx, by - s * 1.16, cx + s * 0.42, by - s * 1.34); x.moveTo(cx + s * 0.26, by - s * 1.26); x.lineTo(cx + s * 0.36, by - s * 0.8); x.stroke();
    x.fillStyle = '#b0243a'; x.beginPath(); x.arc(cx, by - s * 2.06, s * 0.42, Math.PI, 0); x.fill(); b(by - s * 2.52, s * 0.13); x.fillStyle = css([255, 240, 240]); x.fillRect(cx - s * 0.48, by - s * 2.14, s * 0.96, s * 0.16); x.fillStyle = '#3a2440'; for (const d of [-1, 1]) { x.beginPath(); x.arc(cx + d * s * 0.17, by - s * 1.82, s * 0.055, 0, TAU); x.fill(); } x.fillStyle = '#ff8c3c'; x.beginPath(); x.moveTo(cx, by - s * 1.76); x.lineTo(cx + s * 0.34, by - s * 1.64); x.lineTo(cx, by - s * 1.6); x.fill();
  }
  // on: độ sáng 0..1 cho tất cả, hoặc hàm (số thứ tự nhà) => độ sáng. Nhà 0 gần nhất, số cuối là cây thông
  draw(ctx, t, on, alpha = 1) {
    const { w, h } = this, lv = typeof on === 'function' ? on : () => on; ctx.globalAlpha = alpha; ctx.drawImage(this.base, 0, 0, w, h);
    for (const [[X, Y], s] of this.smoke) if (s > this.u * 0.12) for (let i = 0; i < 9; i++) { const v = (t * 0.09 + i / 9) % 1; dot(ctx, X + Math.sin(v * 5 + i) * s * 0.03 + v * v * s * 0.16, Y - v * s * 0.42, s * (0.04 + v * 0.1), [255, 226, 226], alpha * 0.2 * Math.sin(Math.PI * v)); }
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    this.lights.forEach((g, i) => { const a = lv(i); if (a <= 0.01) return; ctx.globalAlpha = Math.min(1, alpha * a * (0.94 + 0.06 * Math.sin(t * 2.3 + i))); ctx.drawImage(g.c, g.X, g.Y, g.w, g.h); });
    // Bớt đều dọc dây đèn để mọi nhà vẫn sáng đúng lượt.
    const n = quality.count(this.lamps.length);
    for (let i = 0; i < n; i++) {
      const [X, Y, s, c, ph, k, g] = this.lamps[Math.floor(i * this.lamps.length / n)];
      const a = alpha * cl(lv(g) * 2 - k) * (0.6 + 0.4 * Math.sin(t * 2.2 + ph * 3)); if (a < 0.02) continue; dot(ctx, X, Y, s * 4.5, c, a * 0.4); dot(ctx, X, Y, s * 1.6, c, a);
    }
    if (this.star) { const [X, Y, s] = this.star; dot(ctx, X, Y, s * 2.6, [255, 214, 140], alpha * lv(this.tree) * 0.5); ctx.globalAlpha = alpha * Math.max(0.25, lv(this.tree)); ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * 0.45 : s; ctx.lineTo(X + Math.cos(a) * r, Y + Math.sin(a) * r); } ctx.fill(); }
    ctx.restore(); ctx.globalAlpha = 1;
  }
}
