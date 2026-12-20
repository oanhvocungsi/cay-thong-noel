import { drawFolk } from './snowfolk.js';

// Tấm ảnh cuối chỉ vẽ một lần. Các bạn tuyết đứng thành hai hàng quanh giỏ.
export function basket() {
  const c = document.createElement('canvas');
  c.width = 840; c.height = 560;
  const x = c.getContext('2d');
  const oval = (a, b, rx, ry, fill) => {
    x.beginPath(); x.ellipse(a, b, rx, ry, 0, 0, Math.PI * 2);
    x.fillStyle = fill; x.fill();
  };
  const sky = x.createLinearGradient(0, 0, 0, 560);
  sky.addColorStop(0, '#173467'); sky.addColorStop(.7, '#96cfe5'); sky.addColorStop(1, '#fff6eb');
  x.fillStyle = sky; x.fillRect(0, 0, 840, 560);
  for (let i = 0; i < 84; i++) {
    const r = 2 + i % 5;
    oval((i * 193) % 840, (i * 97) % 480, r, r, '#fffce4af');
  }
  oval(410, 554, 630, 168, '#f4f6ff');
  oval(420, 478, 345, 47, '#9bafd75c');
  for (const [id, a, b, h, turn] of [[1, 272, 360, 292, -.2], [0, 425, 326, 290, .06], [6, 570, 360, 290, .21], [3, 150, 484, 310, -.23], [4, 682, 480, 304, .22]]) {
    drawFolk(x, id, a, b, h, { turn, arms: [1.6, 1] });
  }
  x.lineWidth = 16; x.strokeStyle = '#ae4d27';
  x.beginPath(); x.ellipse(420, 397, 125, 144, 0, Math.PI, Math.PI * 2); x.stroke();
  oval(420, 401, 159, 44, '#72322b');
  const colors = ['#d62445','#07917c','#ffb535','#e26598'];
  for (let i = 0; i < 15; i++) {
    x.save(); x.translate(300 + (i % 5) * 59, 346 + Math.floor(i / 5) * 32 + 15 * Math.cos(i * 4));
    x.rotate(Math.sin(i * 7) * .68); x.fillStyle = colors[i % 4];
    for (const dir of [-1, 1]) {
      x.beginPath(); x.moveTo(dir * 13, 0); x.lineTo(dir * 38, 16); x.lineTo(dir * 38, -16); x.fill();
    }
    oval(0, 0, 26, 20, '#fff4da');
    x.fillStyle = colors[i % 4];
    x.fillRect(-7, -20, 14, 40); x.restore();
  }
  x.save(); x.beginPath(); x.moveTo(266, 402); x.lineTo(574, 402); x.lineTo(535, 516);
  x.quadraticCurveTo(420, 540, 305, 516); x.clip();
  x.fillStyle = '#b94724'; x.fillRect(260, 400, 320, 140);
  for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) {
    x.fillStyle = (i+j)%2 ? '#e48a3e' : '#ffb861';
    x.fillRect(240 + 42*i - 21*(j%2), 410 + j*18, 39, 15);
  }
  x.restore();
  x.fillStyle = '#db2344'; x.fillRect(256, 400, 328, 20); x.fillRect(401, 404, 38, 124);
  for (const d of [-1,1]) oval(420+d*34, 424, 39, 28, '#ea2144');
  oval(420, 426, 23, 23, '#ffdb78');
  return c;
}
