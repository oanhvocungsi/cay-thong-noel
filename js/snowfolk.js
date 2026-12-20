// Người tuyết có mô hình: thân tròn bóng, sáu bộ đồ, nhiều nét mặt. Thân vẽ sẵn trên một tấm, tay và ủng cử động riêng
const TAU = Math.PI * 2, CW = 200, CH = 236, K = 1.6, SET = 12;
const WEAR = [['#ff4d55', '#9c1237'], ['#1fc0a4', '#0a6468'], ['#9a8dff', '#4e3a96'], ['#ff7fb0', '#b92a66'], ['#ffbf47', '#c65a1c'], ['#4fb6ff', '#23508f']]; // sáng, tối
const board = document.createElement('canvas'); let ready = false;
const ball = (x, cx, cy, r) => { const g = x.createRadialGradient(cx - r * 0.35, cy - r * 0.45, r * 0.05, cx, cy, r * 1.05); g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, '#f1f6ff'); g.addColorStop(0.8, '#c3dcf7'); g.addColorStop(1, '#8fb2e2'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); };
const disc = (x, cx, cy, r, f) => { x.fillStyle = f; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); };
const line = (x, w, c, f) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); f(x); x.stroke(); };
const shape = (x, c, f) => { x.fillStyle = c; x.beginPath(); f(x); x.fill(); };

function paint(x, i) { // gốc ở giữa hai chân, y hướng lên là âm, cao khoảng 118
  const [hi, lo] = WEAR[i % 6], hat = [0, 1, 2, 3, 4, 2, 3, 0, 1, 4, 0, 3][i], mood = i % 4, wool = x.createLinearGradient(-24, -100, 24, -70); wool.addColorStop(0, hi); wool.addColorStop(1, lo); x.lineCap = x.lineJoin = 'round';
  ball(x, 0, -30, 30); for (const y of [-40, -28, -16]) { disc(x, 0, y, 2.8, '#2b2346'); disc(x, -0.8, y - 0.9, 0.9, '#8d84b8'); } ball(x, 0, -70, 25);
  for (const s of [-1, 1]) { disc(x, s * 15.5, -64, 4.6, 'rgba(255, 132, 140, .65)'); if (mood === 1 || mood === 2 && s > 0) line(x, 2.7, '#2b2346', c => c.arc(s * 9.5, -71, 3.6, Math.PI * 1.1, Math.PI * 1.9)); else { disc(x, s * 9.5, -73, 3.5, '#2b2346'); disc(x, s * 9.5 - 1.1, -74.4, 1.25, '#fff'); } }
  shape(x, '#ff8a2b', c => { c.moveTo(-1.5, -69.5); c.quadraticCurveTo(9, -69, 15, -65); c.quadraticCurveTo(7, -63.5, -1.5, -64); }); shape(x, '#d9601a', c => { c.moveTo(-1.5, -66); c.quadraticCurveTo(7, -65, 15, -65); c.quadraticCurveTo(7, -63.5, -1.5, -64); });
  if (mood === 3) disc(x, 0, -56, 3.4, '#5c2038'); else line(x, 2.1, '#5c2038', c => c.arc(0, -61.5, 6, 0.35, Math.PI - 0.35)); // khăn, có đuôi bay
  shape(x, lo, c => { c.moveTo(8, -48); c.quadraticCurveTo(13, -34, 22, -27); c.lineTo(29, -35); c.quadraticCurveTo(20, -40, 19, -50); }); shape(x, hi, c => { c.moveTo(9, -49); c.quadraticCurveTo(13, -37, 21, -30); c.lineTo(26, -36); c.quadraticCurveTo(19, -41, 18, -50); });
  line(x, 11, lo, c => { c.moveTo(-19, -50); c.quadraticCurveTo(0, -41, 19, -50); }); line(x, 8.4, hi, c => { c.moveTo(-19, -51); c.quadraticCurveTo(0, -42.5, 19, -51); }); for (let k = -2; k <= 2; k++) line(x, 2, 'rgba(255, 255, 255, .55)', c => { c.moveTo(k * 7 - 1, -50.5 + (4 - k * k) * 0.8); c.lineTo(k * 7 + 1, -44.5 + (4 - k * k) * 0.8); });
  if (i === SET) return; // bạn tuyết ở chế độ chạm sẽ đội mũ do người chơi chọn
  if (hat === 0) { // nón Noel
    shape(x, wool, c => { c.moveTo(-23, -84); c.bezierCurveTo(-18, -112, 4, -120, 22, -108); c.bezierCurveTo(30, -102, 33, -94, 32, -88); c.bezierCurveTo(27, -96, 22, -97, 18, -94); c.lineTo(22, -84); }); ball(x, 32, -85, 6.6); line(x, 9, '#e3edfb', c => { c.moveTo(-22, -83); c.quadraticCurveTo(0, -91, 22, -83); }); line(x, 6.5, '#fff', c => { c.moveTo(-22, -84); c.quadraticCurveTo(0, -92, 22, -84); });
  } else if (hat === 1) { // mũ chóp cao
    shape(x, '#2a2143', c => { c.moveTo(-17, -86); c.lineTo(-19, -113); c.quadraticCurveTo(0, -118, 19, -113); c.lineTo(17, -86); }); shape(x, 'rgba(255, 255, 255, .14)', c => { c.moveTo(-13, -88); c.lineTo(-14.5, -112); c.lineTo(-8, -114); c.lineTo(-7, -89); }); line(x, 7, hi, c => { c.moveTo(-16, -92); c.quadraticCurveTo(0, -88, 16, -92); }); line(x, 6.5, '#2a2143', c => { c.moveTo(-27, -85); c.quadraticCurveTo(0, -80, 27, -85); }); shape(x, '#ffd86b', c => { for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 2.6 : 5.6; c.lineTo(10 + Math.cos(a) * r, -92 + Math.sin(a) * r); } });
  } else if (hat === 2) { // mũ len có quả bông
    shape(x, wool, c => { c.moveTo(-23, -82); c.bezierCurveTo(-23, -115, 23, -115, 23, -82); }); for (let k = -2; k <= 2; k++) line(x, 1.6, 'rgba(255, 255, 255, .35)', c => { c.moveTo(k * 8, -86); c.quadraticCurveTo(k * 6.5, -98, k * 3, -105); }); line(x, 9.5, lo, c => { c.moveTo(-22, -82); c.quadraticCurveTo(0, -88, 22, -82); }); for (let k = -5; k <= 5; k++) line(x, 2, hi, c => { const y = -87 + k * k * 0.2; c.moveTo(k * 4, y); c.lineTo(k * 4, y + 7); }); ball(x, 0, -109, 7.5);
  } else if (hat === 3) { // chụp tai
    line(x, 6, lo, c => c.arc(0, -72, 28, Math.PI * 1.04, Math.PI * 1.96)); line(x, 3.2, hi, c => c.arc(0, -72.6, 28, Math.PI * 1.06, Math.PI * 1.94)); for (const s of [-1, 1]) { disc(x, s * 26, -71, 10, lo); disc(x, s * 26.5, -72, 8.6, hi); disc(x, s * 28 - 2, -75, 2.6, 'rgba(255, 255, 255, .6)'); }
  } else { // sừng tuần lộc
    for (const s of [-1, 1]) { line(x, 5, '#8a5530', c => { c.moveTo(s * 10, -92); c.quadraticCurveTo(s * 13, -104, s * 19, -114); c.moveTo(s * 13, -102); c.lineTo(s * 23, -103); }); line(x, 2.2, '#c98a56', c => { c.moveTo(s * 10, -93); c.quadraticCurveTo(s * 13, -104, s * 19, -114); }); } line(x, 6.5, hi, c => { c.moveTo(-19, -87); c.quadraticCurveTo(0, -98, 19, -87); }); disc(x, 0, -93.5, 4.2, '#ffd86b'); disc(x, -1, -94.8, 1.3, '#fff8da');
  }
}
export function paintFriend(canvas) {
  const x = canvas.getContext('2d');
  x.setTransform(4, 0, 0, 4, 240, 430);
  x.clearRect(-60, -108, 120, 120);
  for (const side of [-1, 1]) {
    line(x, 4, '#995037', c => { c.moveTo(20 * side, -34); c.lineTo(43 * side, -50); });
    disc(x, 43 * side, -50, 8, '#f33d52');
    disc(x, 38 * side, -56, 4, '#fa6771');
  }
  paint(x, SET);
}
export function readyFolk() { if (ready) return; ready = true; board.width = CW * 6; board.height = CH * 2; const x = board.getContext('2d'); for (let i = 0; i < SET; i++) { x.save(); x.translate((i % 6) * CW + CW / 2, Math.floor(i / 6) * CH + CH - 22); x.scale(K, K); paint(x, i); x.restore(); } }
// Vẽ một chú: X, Y là chỗ chân đứng, tall là chiều cao. pose: turn (xoay quanh giữa thân), flip (-1..1 lật ngang khi xoay vòng), squash, arms [trái, phải], stride (-1..1)
export function drawFolk(x, i, X, Y, tall, { turn = 0, flip = 1, squash = 0, arms = [0, 0], stride = 0, alpha = 1 } = {}) {
  readyFolk(); const k = tall / 118, n = i % SET, [hi, lo] = WEAR[n % 6]; x.save(); x.globalAlpha = alpha; x.translate(X, Y - 52 * k); x.rotate(turn); x.scale(k * (1 + squash) * (flip < 0 ? -1 : 1) * Math.max(0.45, Math.abs(flip)), k * (1 - squash)); x.translate(0, 52 + squash * 50); x.lineCap = 'round';
  for (const s of [-1, 1]) { const kick = stride * s; x.fillStyle = lo; x.beginPath(); x.ellipse(s * 13 + stride * 9, -2 - Math.max(0, kick) * 11, 12.5, 6.2, kick * 0.45, 0, TAU); x.fill(); } // ủng
  for (const s of [-1, 1]) { const a = -0.35 - arms[s < 0 ? 0 : 1]; x.save(); x.translate(s * 23, -38); x.scale(s, 1); x.rotate(a); x.strokeStyle = '#a86a3c'; x.lineWidth = 4; x.beginPath(); x.moveTo(0, 0); x.lineTo(21, -3); x.moveTo(13, -2); x.lineTo(16, -10); x.stroke(); x.fillStyle = lo; x.beginPath(); x.arc(24, -3.5, 7, 0, TAU); x.fill(); x.fillStyle = hi; x.beginPath(); x.arc(23.4, -4.4, 5.9, 0, TAU); x.arc(20.5, -9.4, 3, 0, TAU); x.fill(); x.restore(); } // tay đeo găng
  x.drawImage(board, (n % 6) * CW, Math.floor(n / 6) * CH, CW, CH, -CW / 2 / K, -(CH - 22) / K, CW / K, CH / K); x.restore();
}
