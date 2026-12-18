// Vài hình phát sáng vẽ sẵn trên một tấm: sao viền, sao đặc, tim ba màu; và trái tim pixel mang chữ cái đầu
const CELL = 160, MID = CELL / 2, KIND = ['starLine', 'starFull', 'pink', 'rose', 'white'], PINK = { pink: '#ff6db4', rose: '#ffb3d6', white: '#ffffff' };
const board = document.createElement('canvas'); board.width = CELL * KIND.length; board.height = CELL;
const starPath = (x, r) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.52 : r; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.closePath(); };
const heartPath = (x, r) => { x.beginPath(); x.moveTo(0, r); x.bezierCurveTo(-r * 1.55, -r * 0.1, -r * 0.85, -r * 1.15, 0, -r * 0.38); x.bezierCurveTo(r * 0.85, -r * 1.15, r * 1.55, -r * 0.1, 0, r); x.closePath(); };
KIND.forEach((k, i) => {
  const x = board.getContext('2d'), c = PINK[k] || '#fffdf4'; x.save(); x.beginPath(); x.rect(i * CELL, 0, CELL, CELL); x.clip(); x.translate(i * CELL + MID, MID); x.lineJoin = 'round'; x.shadowColor = c; x.strokeStyle = x.fillStyle = c;
  if (PINK[k]) { heartPath(x, 38); for (const b of [34, 14]) { x.shadowBlur = b; x.fill(); } }
  else { starPath(x, 42); x.lineWidth = 7; for (const b of k === 'starFull' ? [38, 26, 12] : [16, 6]) { x.shadowBlur = b; x.stroke(); if (k === 'starFull') { x.globalAlpha = 0.28; x.fill(); x.globalAlpha = 1; } } }
  x.restore();
});
export function stamp(ctx, kind, x, y, r, alpha, rz = 0) { // r: bán kính hình, chưa tính quầng sáng
  const k = r * 2, c = Math.cos(rz), s = Math.sin(rz); ctx.save(); ctx.globalAlpha = Math.min(1, alpha); ctx.transform(c, s, -s, c, x, y); ctx.drawImage(board, KIND.indexOf(kind) * CELL, 0, CELL, CELL, -k, -k, k * 2, k * 2); ctx.restore();
}
export const PIXEL = ['..##...##..', '.####.####.', '###########', '###########', '###########', '.#########.', '..#######..', '...#####...', '....###....', '.....#.....'];
export function pixelHeart(letter) {
  const n = 13, S = 264, p = S / n, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), on = (a, b) => PIXEL[b]?.[a] === '#', put = (a, b, f) => { x.fillStyle = f; x.fillRect(Math.round((a + 1) * p), Math.round((b + 1.4) * p), Math.ceil(p), Math.ceil(p)); };
  for (let b = -1; b <= 10; b++) for (let a = -1; a <= 11; a++) if (!on(a, b) && (on(a - 1, b) || on(a + 1, b) || on(a, b - 1) || on(a, b + 1))) put(a, b, '#f06a9f'); // viền hồng để nổi trên nền sáng
  for (let b = 0; b < 10; b++) for (let a = 0; a < 11; a++) if (on(a, b)) put(a, b, !on(a + 1, b) || !on(a, b + 1) ? '#ffeef4' : '#ffffff');
  for (const [a, b] of [[2, 1], [1, 2]]) put(a, b, '#ffeaf2');
  x.fillStyle = '#e0336f'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.font = `400 ${p * 5.2}px "Cherry Bomb One"`; const m = x.measureText(letter); x.fillText(letter, S / 2, (1.4 + 4.1) * p + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); return c;
}
