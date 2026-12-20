// Phông thiệp chỉ vẽ lại khi đổi kích thước. Tuyết chuyển động ở lớp riêng.
import { rng, TAU } from './shapes.js';
import { drawGift } from './gifts.js';
import { drawFolk } from './snowfolk.js';
import { pixelRatio } from './quality.js';

export function paintWelcome(canvas, w, h, backgroundOnly = false) {
  const x = canvas.getContext('2d'), d = pixelRatio(w, h, devicePixelRatio);
  canvas.width = w * d; canvas.height = h * d;
  x.scale(d, d);
  const R = rng(1225), portrait = w < h * 0.96;
  const cx = w * (portrait ? 0.5 : 0.716), ground = h * 0.874;
  const size = portrait ? Math.min(w * 0.95, h * 0.39) : Math.min(w * 0.68, h * 0.72);
  const gradient = (top, bottom, colors) => {
    const g = x.createLinearGradient(0, top, 0, bottom);
    colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
    return g;
  };
  function circle(a, b, r, color) {
    x.beginPath(); x.arc(a, b, r, 0, TAU); x.fillStyle = color; x.fill();
  }
  function light(a, b, r, color) {
    const g = x.createRadialGradient(a, b, 0, a, b, r);
    g.addColorStop(0, color); g.addColorStop(1, color.slice(0, 7) + '00');
    x.fillStyle = g; x.fillRect(a - r, b - r, r * 2, r * 2);
  }
  function star(a, b, r, color, n = 4) {
    x.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const s = i % 2 ? r * (n === 4 ? 0.22 : 0.5) : r, angle = Math.PI * i / n;
      x.lineTo(a + s * Math.sin(angle), b - s * Math.cos(angle));
    }
    x.closePath(); x.fillStyle = color; x.fill();
  }
  x.fillStyle = gradient(0, h, ['#061429', '#0b2c48', '#296179', '#afe1e3']);
  x.fillRect(0, 0, w, h);
  light(cx, ground - size * 0.6, size * 0.85, '#52eaca56');
  light(cx, ground, size * 0.58, '#fff3bdbb');
  for (let i = 0; i < Math.min(480, w * h / 1800); i++) {
    const a = R() * w, b = R() * h * 0.83, r = R() ** 3;
    if (r > 0.89) {
      light(a, b, 13, '#ffffff3d');
      star(a, b, 3 + R() * 4, '#ffefbd');
    } else circle(a, b, r * 1.7 + 0.4, '#e0ffff9e');
  }
  // Rặng thông xa mờ dần trong sương.
  function spruce(a, b, s, color) {
    x.fillStyle = color; x.beginPath(); x.moveTo(a, b - s);
    for (const side of [1, -1]) {
      for (let i = 0; i < 6; i++) {
        const k = side === 1 ? i : 5 - i, y = b - (0.72 - k * 0.14) * s, dx = side * s * (0.06 + 0.035 * k);
        if (side === -1) x.lineTo(a + dx * 0.44, y - s * 0.042);
        x.lineTo(a + dx, y);
        if (side === 1) x.lineTo(a + dx * 0.44, y - s * 0.042);
      }
    }
    x.fill();
  }
  for (let j = 0; j < 3; j++) {
    const base = h * (0.76 + j * 0.046), ridge = a => base + Math.sin(a / w * 7 + j * 2) * h * 0.028;
    const c = ['#41728a', '#234f68', '#103550'][j];
    x.fillStyle = c; x.beginPath(); x.moveTo(0, h);
    for (let a = 0; a < w + 9; a += 8) x.lineTo(a, ridge(a));
    x.lineTo(w, h); x.fill();
    for (let a = -10; a < w + 20; a += h * 0.012) {
      const edge = Math.abs(a / w - 0.5) * 2;
      spruce(a, ridge(a) + 4, h * (0.02 + (0.055 + 0.16 * edge ** 4) * R() * (0.56 + j / 3)), c);
    }
  }
  for (let i = 0; i < 100; i++) {
    const a = R() * w, b = h * (0.79 + R() * 0.055);
    light(a, b, 10, '#ffb45250'); circle(a, b, 0.7 + R(), '#ffe7a9');
  }
  x.fillStyle = gradient(h * 0.81, h, ['#cce6fa', '#95bfdd', '#447ba4']);
  x.beginPath(); x.moveTo(0, h * 0.82);
  x.bezierCurveTo(w * 0.24, h * 0.91, w * 0.65, h * 0.79, w, h * 0.85);
  x.lineTo(w, h); x.lineTo(0, h); x.fill();
  x.fillStyle = gradient(h * 0.9, h, ['#ebfbff', '#97bfe4']);
  x.beginPath(); x.moveTo(0, h * 0.89); x.quadraticCurveTo(w * 0.32, h * 1.02, w, h * 0.865);
  x.lineTo(w, h); x.lineTo(0, h); x.fill();
  for (let i = 0; i < w / 8; i++) circle(R() * w, (0.86 + R() * 0.14) * h, R() * 1.8, '#ffffffba');
  for (const edge of [0, w]) {
    const dir = edge ? -1 : 1;
    spruce(edge + dir * h * 0.065, h * 0.93, h * 0.26, '#184461');
    spruce(edge - dir * h * 0.022, h * 1.03, h * 0.48, '#09253c');
  }

  if (backgroundOnly) return;
  // Vẽ theo hệ tọa độ cố định để giữ dáng cây và độ dày trang trí.
  x.save(); x.translate(cx, ground); x.scale(size / 600, size / 600);
  x.fillStyle = '#38638766'; x.beginPath(); x.ellipse(0, 4, 244, 24, 0, 0, TAU); x.fill();
  x.fillStyle = '#643e2c'; x.fillRect(-25, -130, 50, 130);
  const ornaments = [
    ['#ffb39c', '#ef3945', '#810d27'], ['#ffffbb', '#ffbe43', '#b7551a'],
    ['#e3fffd', '#68cfd6', '#19768e']
  ];
  function bauble(a, b, r, colors) {
    x.fillStyle = '#eab557'; x.fillRect(a - 4, b - r - 4, 8, 6);
    const g = x.createRadialGradient(a - r * 0.42, b - r * 0.5, 0, a, b, r);
    colors.forEach((c, i) => g.addColorStop(i / 2, c));
    circle(a, b, r, g); circle(a - r * 0.35, b - r * 0.45, r * 0.19, '#ffffffdb');
  }
  for (let layer = 5; layer >= 0; layer--) {
    const half = 61 + 32 * layer, y = -464 + layer * 82, top = Math.max(-600, y - 235);
    x.fillStyle = gradient(top, y + 30, ['#2f997c', '#0d6359', '#06343c']);
    x.beginPath(); x.moveTo(0, top);
    x.quadraticCurveTo(half * 0.55, y - 42, half, y);
    for (let i = 0; i < 11; i++) {
      const u = 1 - i * 2 / 11, v = u - 2 / 11;
      x.quadraticCurveTo(u * half, y + 24 + 29 * (1 - u * u), v * half, y + 22 * (1 - v * v));
    }
    x.quadraticCurveTo(-half * 0.55, y - 42, 0, top); x.fill();
    x.lineCap = 'round';
    for (let i = 0; i < half * 2; i++) {
      const u = R() * 2 - 1, a = u * half * 0.9, b = y - 8 - R() * 94 * (1 - Math.abs(u));
      x.strokeStyle = R() > 0.4 ? '#51bf962e' : '#032a3e33'; x.lineWidth = 2 + R() * 4;
      x.beginPath(); x.moveTo(a, b); x.lineTo(a + u * 14, b + 9 + R() * 13); x.stroke();
    }
    // Tuyết đọng ở đầu cành.
    for (const side of [-1, 1]) {
      x.beginPath(); x.moveTo(side * half, y);
      x.quadraticCurveTo(side * half * 0.86, y - 10, side * half * 0.69, y - 37);
      x.quadraticCurveTo(side * half * 0.76, y - 3, side * half, y);
      x.fillStyle = '#b6efe4'; x.fill();
    }
    const wire = u => y - 44 + 35 * (1 - u * u) + (layer % 2 ? -1 : 1) * 20 * u;
    x.strokeStyle = '#e1a64a'; x.lineWidth = 2; x.beginPath();
    for (let j = 0; j <= 30; j++) { const u = j / 15 - 1; x.lineTo(u * half * 0.76, wire(u)); }
    x.stroke();
    for (let j = 0; j <= 6 + layer * 3; j++) {
      const u = 2 * j / (6 + layer * 3) - 1, a = u * half * 0.76, b = wire(u);
      light(a, b, 24, '#ffae33a8'); circle(a, b, 3 + R(), '#fff5bd');
      if (j % 5 === 3) star(a, b, 11, '#fff2b6');
    }
    for (let j = 0; j < layer + 1; j++) {
      const u = (j + (layer % 2 ? 0.4 : 0.6)) / (layer + 1) * 2 - 1;
      bauble(u * half * 0.9, wire(u) + (j % 2 ? -19 : 19), 10 + R() * 6, ornaments[(j + layer) % 3]);
    }
  }
  light(0, -592, 131, '#ffc543aa');
  star(0, -592, 55, '#d88a29', 5);
  star(0, -596, 53, gradient(-650, -551, ['#fffdd1', '#ffe36a', '#ff9f37']), 5);
  star(0, -596, 36, '#fff1a6', 5); star(-12, -608, 15, '#ffffff');
  for (let i = 0; i < 50; i++) {
    const b = -580 + R() * 492, a = (i % 2 ? 1 : -1) * (81 + (b + 580) * 0.32 + R() * 60);
    star(a, b, R() ** 3 * 10 + 2, '#ffe7a5');
  }
  drawGift(x, -128, 4, 93, 3); drawGift(x, -66, 25, 81, 0);
  drawGift(x, 14, 16, 65, 1); drawGift(x, 95, 6, 86, 0);
  drawFolk(x, 0, 177, 32, 182, { arms: [0, 0.65] });
  x.restore();
}
