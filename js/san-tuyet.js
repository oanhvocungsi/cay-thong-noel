// Sân tuyết quanh cây ảnh: người tuyết ném tuyết, nhảy múa, rượt nhau; đàn tuần lộc chạy ngang; sao băng rơi.
// Mọi cử động tính thẳng từ thời gian nên lúc quay video vẫn khớp. Trả về các tấm hình để cay-anh.js vẽ chung một lượt
import { bangFolk } from './snowfolk.js';
const TAU = Math.PI * 2, W = 1200, H = 1264, cl = v => Math.max(0, Math.min(1, v)), hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5; return v - Math.floor(v); };
const o = (x, y, w, h) => [x / W, y / H, w / W, h / H];
const MAU = [['#ff4d55', '#9c1237'], ['#1fc0a4', '#0a6468'], ['#9a8dff', '#4e3a96'], ['#ff7fb0', '#b92a66'], ['#ffbf47', '#c65a1c'], ['#4fb6ff', '#23508f']]; // cùng màu áo với snowfolk.js
const THAN = i => o(i % 6 * 200, 0, 200, 236), LOC = i => o(i % 4 * 300, 472 + (i >> 2) * 260, 300, 260), TAY = i => o(i * 130, 1000, 120, 84), UNG = i => o(i * 130, 1090, 84, 45);
const CAU = o(800, 1000, 80, 80), BONG = o(890, 1000, 160, 80), NOT = o(1060, 1000, 80, 100), VET = o(0, 1150, 700, 100), TIA = o(800, 1100, 120, 120);
export const NHIEU = 90; // số tấm hình nhiều nhất trong một khung hình

function ve(x, u) { // tuần lộc đang phi, mặt quay phải, u là nhịp chân 0..1. Gốc ở giữa bụng
  const g = Math.sin(u * TAU), net = (w, c, f) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); f(); x.stroke(); }, to = (c, f) => { x.fillStyle = c; x.beginPath(); f(); x.fill(); };
  const chan = (X, Y, p, c, truoc) => { const a = Math.sin((u + p) * TAU) * 0.85, b = a + (truoc ? Math.max(0, Math.cos((u + p) * TAU)) * 1.1 - 0.25 : -0.15 - Math.max(0, Math.cos((u + p) * TAU)) * 0.95), kx = X + Math.sin(a) * 34, ky = Y + Math.cos(a) * 34, fx = kx + Math.sin(b) * 36, fy = ky + Math.cos(b) * 36; net(13, c, () => { x.moveTo(X, Y); x.lineTo(kx, ky); }); net(9, c, () => { x.moveTo(kx, ky); x.lineTo(fx, fy); }); net(10, '#3a1c16', () => { x.moveTo(fx - Math.sin(b) * 5, fy - Math.cos(b) * 5); x.lineTo(fx + 3, fy + 2); }); };
  x.save(); x.lineCap = x.lineJoin = 'round'; x.translate(0, -Math.abs(g) * 7); x.rotate(g * 0.05);
  chan(40, 22, 0.12, '#6e3b22', true); chan(-46, 20, 0.62, '#6e3b22', false);
  to('#fff3e2', () => x.ellipse(-76, -12, 13, 9, -0.7, 0, TAU));
  const b = x.createLinearGradient(0, -34, 0, 36); b.addColorStop(0, '#e3a066'); b.addColorStop(0.6, '#c47a45'); b.addColorStop(1, '#f6d6a8'); to(b, () => { x.moveTo(-72, 0); x.bezierCurveTo(-74, -34, -30, -30, 0, -26); x.bezierCurveTo(28, -26, 40, -38, 56, -28); x.bezierCurveTo(70, -8, 58, 28, 34, 30); x.bezierCurveTo(4, 34, -22, 22, -48, 30); x.bezierCurveTo(-66, 30, -72, 16, -72, 0); });
  chan(46, 20, 0, '#c47a45', true); chan(-52, 18, 0.5, '#c47a45', false);
  to('#cf8650', () => { x.moveTo(30, -10); x.bezierCurveTo(44, -40, 52, -56, 62, -72); x.lineTo(88, -56); x.bezierCurveTo(80, -34, 74, -14, 60, 6); }); // cổ
  net(6, '#d9b27c', () => { x.moveTo(70, -82); x.bezierCurveTo(60, -96, 50, -104, 46, -122); x.moveTo(58, -98); x.lineTo(38, -102); x.moveTo(51, -110); x.lineTo(60, -124); }); net(6, '#f0cf9c', () => { x.moveTo(80, -84); x.bezierCurveTo(78, -98, 74, -108, 78, -124); x.moveTo(77, -104); x.lineTo(92, -114); });
  to('#b06a3c', () => x.ellipse(58, -78, 15, 7, 0.35, 0, TAU)); to('#dc955c', () => { x.moveTo(62, -82); x.bezierCurveTo(76, -96, 96, -86, 104, -72); x.bezierCurveTo(124, -66, 126, -48, 110, -46); x.bezierCurveTo(92, -42, 66, -48, 62, -82); });
  to('#f0cda0', () => x.ellipse(110, -55, 13, 9, 0.2, 0, TAU)); to('#ff3b3f', () => x.arc(121, -63, 8.5, 0, TAU)); to('#ffd0c8', () => x.arc(118.5, -66, 2.6, 0, TAU)); to('#2b1712', () => x.arc(88, -72, 4.6, 0, TAU)); to('#fff', () => x.arc(86.6, -73.6, 1.6, 0, TAU));
  net(13, '#b5172f', () => { x.moveTo(46, -30); x.quadraticCurveTo(62, -16, 78, -26); }); net(5, '#ff6a6a', () => { x.moveTo(47, -32); x.quadraticCurveTo(62, -19, 77, -29); }); to('#ffd35e', () => x.arc(64, -12, 8, 0, TAU)); to('#8a5410', () => x.arc(64, -9, 2.2, 0, TAU));
  x.restore();
}
export function tamSan() { // mọi hình của sân tuyết trên một tấm
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H; x.drawImage(bangFolk(), 0, 0); x.lineCap = 'round';
  for (let i = 0; i < 8; i++) { x.save(); x.translate(i % 4 * 300 + 130, 472 + (i >> 2) * 260 + 158); ve(x, i / 8); x.restore(); }
  MAU.forEach(([hi, lo], i) => {
    x.save(); x.translate(i * 130 + 6, 1051); x.scale(3, 3); x.strokeStyle = '#a86a3c'; x.lineWidth = 4; x.beginPath(); x.moveTo(1, 0); x.lineTo(21, -3); x.moveTo(13, -2); x.lineTo(16, -10); x.stroke(); x.fillStyle = lo; x.beginPath(); x.arc(24, -3.5, 7, 0, TAU); x.fill(); x.fillStyle = hi; x.beginPath(); x.arc(23.4, -4.4, 5.9, 0, TAU); x.arc(20.5, -9.4, 3, 0, TAU); x.fill(); x.restore();
    x.fillStyle = lo; x.beginPath(); x.ellipse(i * 130 + 42, 1112, 38, 19, 0, 0, TAU); x.fill();
  });
  const tron = (X, Y, r, k, ...m) => { const g = x.createRadialGradient(X - r * k, Y - r * k, 0, X, Y, r); m.forEach((q, i) => g.addColorStop(i / (m.length - 1), q)); return g; };
  x.fillStyle = tron(840, 1040, 36, 0.35, '#fff', '#eef5ff', '#a9c6ea'); x.beginPath(); x.arc(840, 1040, 35, 0, TAU); x.fill();
  x.save(); x.translate(970, 1040); x.scale(1, 0.5); x.fillStyle = tron(0, 0, 78, 0, 'rgba(84,30,46,.55)', 'rgba(84,30,46,.32)', 'rgba(84,30,46,0)'); x.fillRect(-80, -80, 160, 160); x.restore();
  x.font = '700 84px system-ui, sans-serif'; x.textAlign = 'center'; x.fillStyle = '#fff'; x.fillText('♪', 1100, 1082);
  const g = x.createLinearGradient(0, 0, 640, 0); g.addColorStop(0, 'rgba(255,214,140,0)'); g.addColorStop(0.7, 'rgba(255,226,160,.5)'); g.addColorStop(1, '#fffbe8'); x.fillStyle = g; x.beginPath(); x.moveTo(10, 1200); x.lineTo(650, 1190); x.arc(650, 1200, 10, -Math.PI / 2, Math.PI / 2); x.closePath(); x.fill();
  x.save(); x.translate(860, 1160); x.fillStyle = tron(0, 0, 58, 0, 'rgba(255,240,190,.9)', 'rgba(255,214,130,.25)', 'rgba(255,200,110,0)'); x.fillRect(-60, -60, 120, 120); x.fillStyle = '#fffdf0'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * TAU / 10, r = i % 2 ? 14 : 34; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.fill(); x.restore();
  return c;
}

const tam = (uv, x, y, sz, ratio, { ang = 0, px = 0, py = 0, a = 1, col = [1, 0.96, 0.92] } = {}) => ({ x, y, z: 0, sz, ang, ratio, px, py, uv, col, a });
// Một chú người tuyết đứng ở (X, Y), cao tall. up: nhảy cao bao nhiêu, còn lại giống drawFolk
function chu(L, i, X, Y, tall, { up = 0, turn = 0, flip = 1, squash = 0, arms = [0, 0], stride = 0, a = 1 } = {}) {
  if (tall <= 0) return; const k = tall / 118, m = i % 6, s0 = flip < 0 ? -1 : 1, fx = s0 * Math.max(0.45, Math.abs(flip)) * (1 + squash), fy = 1 - squash, c = Math.cos(turn), n = Math.sin(turn), CY = Y + up + 52 * k;
  const bo = (uv, ox, oy, sz, ratio, ang, px, py, lat = 1) => L.push(tam(uv, X + (ox * fx * c - oy * n) * k, CY + (ox * fx * n + oy * c) * k, sz * k, ratio * fx * lat, { ang: turn + ang * s0, px, py, a }));
  const day = -52 - squash * 50; L.push(tam(BONG, X, Y + 2 * k, 19 * k * (1 - 0.35 * cl(up / tall / 0.5)), 2, { a: 0.9 * a }));
  for (const s of [-1, 1]) bo(UNG(m), s * 13 + stride * 9, day + 2 + Math.max(0, stride * s) * 11, 7.5, 84 / 45, -stride * s * 0.45, 0, 0);
  for (const s of [-1, 1]) bo(TAY(m), s * 23, (day + 38) * fy, 14, 120 / 84, s * (0.35 + arms[s < 0 ? 0 : 1]), -0.9, -0.21, s);
  L.push(tam(THAN(m), X - day * k * -n, CY + day * k * c, 73.75 * k * fy, 125 / 147.5 * fx / fy, { ang: turn, py: -0.8136, a }));
}
const nem = 3.4, BAY = 0.85; // cứ 3,4 giây ném qua ném lại một lượt, bóng bay 0,85 giây
// Hai chú ném tuyết. Lượt chẵn trúng người, lượt lẻ thì chú kia nhảy né
function nemTuyet(L, t, A, B, tall, scale) {
  const lan = Math.floor(t / nem), u = t - lan * nem, nua = u < nem / 2 ? 0 : 1, v = u - nua * nem / 2, ne = lan % 2 === 1, bay = (v - 0.5) / BAY, [tu, den] = nua ? [B, A] : [A, B], huong = Math.sign(den.x - tu.x);
  [[A, 0], [B, 1]].forEach(([P, ai]) => {
    const minh = ai === nua, trung = v - 0.5 - BAY, dir = ai ? -1 : 1, tay = [0.35 + 0.15 * Math.sin(t * 5 + ai), 0.35 + 0.15 * Math.cos(t * 5 + ai)]; let q = { turn: Math.sin(t * 2.2 + ai * 2) * 0.05, arms: tay };
    if (minh) { const lay = cl(v / 0.4), quang = cl((v - 0.4) / 0.14), xong = cl((v - 0.8) / 0.4); q.arms[dir > 0 ? 1 : 0] = 0.4 + 1.5 * lay * (1 - quang) - 0.5 * quang * (1 - xong); q.turn = dir * (0.16 * lay * (1 - quang) - 0.2 * quang * (1 - xong)); } // giơ tay, ngả ra sau rồi quăng
    else if (ne && bay > 0.45) { const j = cl((bay - 0.45) / 0.85); q.up = Math.sin(Math.PI * j) * tall * 0.62; q.arms = [1.3, 1.3]; q.turn = 0; } // nhảy né
    else if (!ne && trung > 0) { const e = Math.exp(-trung * 7); q.squash = 0.24 * e * Math.cos(trung * 22); q.turn = dir * 0.3 * e; q.arms = [1.1 * e + 0.3, 1.1 * e + 0.3]; }
    chu(L, P.i, P.x, P.y, tall, q);
  });
  const r = tall * 0.085, x0 = tu.x + huong * tall * 0.2, y0 = tu.y + tall * 0.8, x1 = ne ? den.x + huong * tall * 0.15 : den.x - huong * tall * 0.18, y1 = den.y + tall * (ne ? 0.06 : 0.55);
  if (bay > 0 && bay < 1) L.push(tam(CAU, x0 + (x1 - x0) * bay, y0 + (y1 - y0) * bay + Math.sin(Math.PI * bay) * scale, r, 1, { col: [1, 1, 1] }));
  const no = v - 0.5 - BAY; if (no > 0 && no < 0.5) for (let i = 0; i < 9; i++) { const g = i / 9 * Math.PI, sp = tall * (0.9 + hash(i + lan * 9) * 1.1); L.push(tam(CAU, x1 + Math.cos(g) * sp * no, y1 + Math.sin(g) * sp * no * 1.5 - no * no * tall * 4, r * (0.28 + 0.4 * hash(i * 3)) * (1 - no), 1, { a: 1 - no * 2, col: [1, 1, 1] })); }
}
function nhay(L, t, i, X, Y, tall, lech) { // nhún theo nhạc, thỉnh thoảng xoay một vòng
  const u = t * 1.25 + lech, k = u % 1, up = Math.abs(Math.sin(Math.PI * k)), xoay = (Math.floor(u) + i) % 4 === 3, x = X + Math.sin(t * 0.9 + lech * 3) * tall * 0.16;
  chu(L, i, x, Y, tall, { up: up * tall * 0.3, turn: Math.sin(u * Math.PI) * 0.15, flip: xoay ? Math.cos(k * TAU) : 1, squash: up < 0.18 ? 0.1 * (1 - up / 0.18) : 0, arms: [0.3 + up * 1.2, 0.3 + (1 - up) * 1.2], stride: Math.sin(u * Math.PI) * 0.5 });
  const v = (t * 0.45 + lech) % 1; L.push(tam(NOT, x + tall * (0.42 + 0.06 * Math.sin(v * 6)), Y + tall * (0.75 + 0.6 * v), tall * 0.13, 0.8, { a: Math.sin(Math.PI * v) * 0.95, col: [[1, 0.85, 0.42], [1, 0.75, 0.83], [0.62, 0.82, 1]][i % 3] }));
}
// t: giây kể từ lúc sao sáng. edge: nửa bề ngang màn hình, cao: mép trên, cùng đơn vị với cây. xa vẽ sau lưng cây, gan vẽ trước
export function sanTuyet(t, edge, cao, calm) {
  const xa = [], gan = []; if (t < 0) return { xa, gan }; const rong = edge > 1.15, vao = d => { const v = cl((t - d) / 0.6) - 1; return calm ? 1 : 1 + 2.6 * v ** 3 + 1.6 * v * v; }; if (calm) t = 0.3;
  if (!calm) for (let n = Math.max(0, Math.floor(t / 0.8) - 1); n <= t / 0.8; n++) { // sao băng
    const u = (t - n * 0.8) / 1.25; if (u >= 1) continue; const x = (hash(n) * 2 - 0.8) * edge, y = cao * (0.98 - 0.5 * hash(n + 40)), d = 0.75 * u, g = 0.5 + 0.12 * hash(n + 9), X = x - Math.cos(g) * d, Yy = y - Math.sin(g) * d, a = Math.sin(Math.PI * Math.sqrt(u)), s = 0.7 + 0.6 * hash(n + 3);
    xa.push(tam(VET, X, Yy, 0.028 * s, 7, { ang: g + Math.PI, px: 0.857, a, col: [1, 1, 1] }), tam(TIA, X, Yy, 0.05 * s, 1, { ang: u * 3, a, col: [1, 1, 1] }));
  }
  const dan = rong ? xa : gan, co = rong ? 0.155 : 0.095, dai = 2 * edge + co * 10, moi = 9, chuyen = Math.floor(t / moi), chieu = chuyen % 2 ? -1 : 1, di = t % moi * (rong ? 0.62 : 0.34); // tuần lộc: mỗi 9 giây một chuyến, đổi chiều
  if (!calm) for (let i = 0; i < 3; i++) { const x = -edge - co * 1.5 + di - i * co * 2.7; if (x < -edge - co * 1.4 || x > dai - edge) continue; const nhip = t * 1.9 + i * 0.3, y = (rong ? -0.53 : -0.625) + Math.abs(Math.sin(nhip * Math.PI)) * co * 0.12; dan.push(tam(BONG, x * chieu, rong ? -0.535 : -0.63, co * 0.28, 4, { a: 0.7 }), tam(LOC(Math.floor(nhip % 1 * 8)), x * chieu, y, co, 300 / 260 * chieu, { py: -0.81 }));
    if (i === 2) for (let j = 0; j < 5; j++) { const v = (t * 1.6 + j / 5) % 1; dan.push(tam(CAU, (x - co * (0.7 + v)) * chieu, y + co * 0.5 * v * (1 - v) * 3, co * 0.09 * (1 - v), 1, { a: 0.8 * (1 - v), col: [1, 0.97, 0.93] })); } } // bụi tuyết sau gót
  if (rong) {
    if (!calm) for (const [i, tre] of [[4, 0], [5, 0.28]]) { const s = Math.sin(t * 0.42 - tre), n = t * 7 + i; chu(xa, i, s * (edge * 0.5 + 0.1), -0.535, 0.14 * vao(0.9), { up: Math.abs(Math.sin(n)) * 0.022, turn: -(Math.cos(t * 0.42 - tre) > 0 ? 1 : -1) * 0.14, stride: Math.sin(n), arms: [0.9 + Math.sin(n) * 0.5, 0.9 - Math.sin(n) * 0.5] }); } // rượt nhau sau gốc cây
    nemTuyet(gan, t, { i: 0, x: -edge * 0.8, y: -0.74 }, { i: 1, x: -0.66, y: -0.70 }, 0.25 * vao(0.3), 0.26);
    const x3 = Math.max(0.85, edge * 0.53); nhay(gan, t, 3, 0.64, -0.66, 0.22 * vao(0.5), 0); nhay(gan, t, 2, edge < 1.6 ? x3 : (0.64 + x3) / 2, edge < 1.6 ? -0.60 : -0.70, 0.24 * vao(0.65), 0.37); if (edge >= 1.6) nhay(gan, t, 4, x3, -0.65, 0.21 * vao(0.8), 0.71); // đứng trước hai nút bên phải
  } else {
    const x = Math.max(0.3, edge - 0.09); nemTuyet(gan, t, { i: 0, x: -x, y: -0.68 }, { i: 1, x, y: -0.68 }, 0.15 * vao(0.3), 0.16);
    nhay(gan, t, 3, -x * 0.46, -0.635, 0.13 * vao(0.5), 0); nhay(gan, t, 2, x * 0.46, -0.635, 0.13 * vao(0.65), 0.37);
  }
  return { xa, gan };
}
