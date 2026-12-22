// Khung thư và khung điều ước: viền dải màu, tuyết phủ mép trên, nhành ô rô ở góc, ba chú người tuyết nhảy chơi trên tuyết
import { drawFolk, readyFolk } from './snowfolk.js';
const TALL = 56, HIGH = 104, LAG = [0, 0.37, 0.71];
const TREN = '<svg class="tuyet-dong" viewBox="0 0 600 40" preserveAspectRatio="none" aria-hidden="true"><path fill="#c9dcf6" d="M2 22q0-20 34-19 50-5 96 0 60-6 118 1 62-7 120-1 58-5 112 1 50-5 88 0 30 1 28 19-8 12-20 3-14-9-28 2-16 15-34 1-20-12-42 1-22 11-46-1-26-11-52 1-26 11-50 0-28-12-54 1-26 11-48-1-22-11-44 1-20 13-38 0-16-11-32 1-14 11-26 0-14-11-26 1-16 11-26 0-22-12-32-9z"/><path fill="#fff" d="M4 18q4-15 32-15 50-5 96 0 60-6 118 1 62-7 120-1 58-5 112 1 50-5 88 0 26 1 26 14-8 10-20 2-14-8-28 2-16 13-34 1-20-11-42 1-22 9-46-1-26-10-52 1-26 9-50 0-28-11-54 1-26 9-48-1-22-10-44 1-20 11-38 0-16-10-32 1-14 9-26 0-14-10-26 1-16 9-26 0-20-10-30-8z"/></svg>';
const LA = '<svg class="o-ro" viewBox="0 0 74 44" aria-hidden="true"><path d="M36 30Q26 12 4 16q4 6 1 11 8-1 10 5 7-5 21-2z" fill="#1f7a52"/><path d="M38 30Q46 8 70 12q-4 6-1 12-8-1-11 5-7-4-20 1z" fill="#2f9a68"/><g fill="#e8323f"><circle cx="33" cy="30" r="6"/><circle cx="43" cy="31" r="6"/><circle cx="38" cy="22" r="6"/></g><g fill="#ffd3d3"><circle cx="31" cy="28" r="1.600"/><circle cx="41" cy="29" r="1.600"/><circle cx="36" cy="20" r="1.600"/></g></svg>';

export function khungTuyet(node, calm) {
  node.classList.add('khung-tuyet'); node.insertAdjacentHTML('beforeend', TREN + LA + LA);
  const c = document.createElement('canvas'), x = c.getContext('2d'), t0 = performance.now(); c.className = 'tuyet-nhay'; c.setAttribute('aria-hidden', 'true'); node.append(c); readyFolk();
  const draw = now => {
    if (!c.isConnected) return; if (!calm) requestAnimationFrame(draw);
    const w = node.clientWidth, d = Math.min(2, devicePixelRatio || 1), t = calm ? 0.35 : (now - t0) / 1000; if (c.width !== Math.round(w * d)) { c.width = w * d; c.height = HIGH * d; } x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, HIGH);
    LAG.forEach((lag, i) => { // nhảy tại chỗ, thỉnh thoảng xoay một vòng, lúc nhún xuống thì bẹp nhẹ
      const u = t * 1.25 + lag, k = u % 1, up = Math.abs(Math.sin(Math.PI * k)), X = w * (0.2 + i * 0.3) + Math.sin(t * 0.7 + i * 2) * w * 0.05, spin = (Math.floor(u) + i) % 5 === 4;
      drawFolk(x, [0, 2, 1][i], X, HIGH - 4 - up * 20, TALL, { turn: Math.sin(u * Math.PI) * 0.13, flip: spin ? Math.cos(k * Math.PI * 2) : 1, squash: up < 0.18 ? 0.1 * (1 - up / 0.18) : 0, arms: [0.3 + up * 1.1, 0.3 + up * 1.1], stride: Math.sin(u * Math.PI) * 0.5 });
      const v = (t * 0.45 + lag) % 1; x.globalAlpha = Math.sin(Math.PI * v) * 0.9; x.fillStyle = ['#ffd86b', '#ffc0d4', '#9fd2ff'][i]; x.font = '700 17px "Baloo 2", system-ui, sans-serif'; x.fillText(i === 1 ? '♫' : '♪', X + 24 + Math.sin(v * 6) * 5, HIGH - 48 - v * 38); x.globalAlpha = 1;
    });
  };
  requestAnimationFrame(draw);
}
