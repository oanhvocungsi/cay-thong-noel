// Khung màn camera: cành thông treo đèn và quả châu ở mép trên, tuyết đọng ở mép dưới.
// Vẽ một lần lên các dải mỏng nên không tốn máy mỗi khung hình; ba nhóm đèn nhấp nháy bằng CSS. Ảnh chụp ra không dính khung
import { veNo } from './shapes.js';

const TAU = Math.PI * 2, TOP = 104, LOW = 46, LIGHT = ['255,206,112', '255,110,122', '126,228,178', '255,170,214', '150,206,255'];
const PINE = [['#0c2c20', '#113726'], ['#19533a', '#22624a'], ['#378258', '#4c9a68']];

export class Khung {
  constructor(box) { this.box = box; this.key = ''; }
  ve(W, H) {
    const key = `${W}x${H}`; if (key === this.key) return; this.key = key;
    const d = Math.min(2, devicePixelRatio || 1), layer = (cls, h) => { const c = document.createElement('canvas'); c.className = cls; c.width = Math.round(W * d); c.height = Math.round(h * d); c.style.height = `${h}px`; const x = c.getContext('2d'); x.scale(d, d); x.lineCap = 'round'; this.box.append(c); return x; };
    this.box.replaceChildren(); let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    // Dây võng qua vài nhịp, mỗi nhịp khoảng 230 điểm ảnh
    const n = Math.max(2, Math.round(W / 230)), sw = W / n, sag = Math.min(32, H * 0.05), at = t => { const k = Math.min(n - 1, Math.floor(t * n)); return [t * W, 5 + Math.sin(Math.PI * (t * n - k)) * sag]; };
    const x = layer('tren', TOP), phone = matchMedia('(pointer: coarse), (max-width: 600px)').matches, free = X => phone || X < W - 128; // máy tính: chừa góc phải cho hai nút nhạc
    PINE.forEach((tone, k) => { // ba lớp lá: tối ở sau, sáng ở trước, vài lá dính tuyết
      for (let i = 0, m = W * 2.6; i < m; i++) {
        const [px, py] = at(R()), a = Math.PI / 2 + (R() - 0.5) * 2.7, L = (9 + R() * 13) * (k ? 1 : 1.25), y0 = py + (R() - 0.5) * 8, x1 = px + Math.cos(a) * L, y1 = y0 + Math.sin(a) * L * 0.9;
        x.strokeStyle = tone[R() < 0.5 ? 0 : 1]; x.lineWidth = 1.5; x.beginPath(); x.moveTo(px, y0); x.lineTo(x1, y1); x.stroke();
        if (k === 2 && R() < 0.26) { x.strokeStyle = 'rgba(255,255,255,.88)'; x.lineWidth = 1.8; x.beginPath(); x.moveTo(px + (x1 - px) * 0.55, y0 + (y1 - y0) * 0.55); x.lineTo(x1, y1); x.stroke(); }
      }
    });
    for (let k = 0; k < n; k++) [[-24, 0.1, 8, '#ff6b78', '#a3101c'], [4, 0.24, 10, '#ffd86b', '#b06a12'], [30, 0.06, 7, '#7fe0c0', '#1d7a63']].forEach(([dx, dy, r, hi, lo]) => { const X = (k + 0.5) * sw + dx; if (free(X)) ball(x, X, sag + 26 + dy * 60, r, hi, lo); });
    for (let k = 1; k < n; k++) if (free(k * sw + 30)) veNo(x, k * sw, 13);
    // Đèn: thân bóng vẽ liền trên cành, quầng sáng tách ba lớp để nhấp nháy lệch nhau
    const glow = [0, 1, 2].map(i => layer(`den d${i}`, TOP)), m = Math.round(W / 27);
    for (let i = 0; i < m; i++) {
      const [px, py] = at((i + 0.5) / m), c = LIGHT[i % 5], Y = py + 7 + (i % 2) * 5, g = glow[i % 3];
      x.fillStyle = `rgb(${c})`; x.beginPath(); x.arc(px, Y, 3.6, 0, TAU); x.fill();
      const q = g.createRadialGradient(px, Y, 0, px, Y, 15); q.addColorStop(0, `rgba(${c},.95)`); q.addColorStop(0.3, `rgba(${c},.5)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(px - 15, Y - 15, 30, 30);
      g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(px, Y, 2, 0, TAU); g.fill();
    }
    const s = layer('duoi', LOW); // tuyết dày ở hai góc, mỏng dần vào giữa để không che nút
    for (const [color, h, turn] of [['rgba(196,214,246,.8)', 36, 0], ['#fff', 26, 1.6]]) {
      s.fillStyle = color; s.beginPath(); s.moveTo(0, LOW);
      for (let i = 0; i <= 48; i++) { const u = i / 48, side = Math.abs(u - 0.5) * 2, wide = Math.max(0, 1 - (1 - side) * W / 300) ** 1.6; s.lineTo(u * W, LOW - 3 - h * wide - Math.sin(u * 9 + turn) * 1.6); }
      s.lineTo(W, LOW); s.fill();
    }
  }
}
function ball(x, X, Y, r, hi, lo) {
  x.strokeStyle = '#e9c98a'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(X, Y - r - 14); x.lineTo(X, Y - r); x.stroke(); x.fillStyle = '#ffd27a'; x.fillRect(X - 3, Y - r - 4, 6, 5);
  const g = x.createRadialGradient(X - r * 0.35, Y - r * 0.4, r * 0.1, X, Y, r); g.addColorStop(0, '#fff'); g.addColorStop(0.25, hi); g.addColorStop(1, lo); x.fillStyle = g; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill();
}
