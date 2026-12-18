// Đếm mũ: mải đếm mũ xanh thì không để ý con quỷ đi ngang. Dựa trên thí nghiệm về sự chú ý có chọn lọc
import { drawFolk } from '../snowfolk.js';
import { GRIN } from '../opening.js';
import { cl, dot, TAU } from '../shapes.js';
const LONG = 14, IN = 4.6, OUT = 10.4, devil = new Image(); devil.src = 'data:image/svg+xml,' + encodeURIComponent(GRIN.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" '));
function cap(x, cx, cy, s, blue, a) {
  x.save(); x.translate(cx, cy); x.rotate(a); x.fillStyle = blue ? '#3aa0f5' : '#ea3f4b'; x.beginPath(); x.moveTo(-s * 0.5, s * 0.22); x.quadraticCurveTo(-s * 0.3, -s * 0.6, s * 0.12, -s * 0.62); x.quadraticCurveTo(s * 0.5, -s * 0.5, s * 0.5, s * 0.22); x.fill();
  x.fillStyle = '#fff'; x.beginPath(); x.roundRect(-s * 0.6, s * 0.12, s * 1.2, s * 0.28, s * 0.14); x.fill(); x.beginPath(); x.arc(s * 0.14, -s * 0.64, s * 0.17, 0, TAU); x.fill(); x.restore();
}
function demon(x, X, Y, s, t) { // quỷ đi bộ, tay cầm kẹo gậy
  const w = Math.sin(t * 9); x.save(); x.translate(X, Y - Math.abs(w) * s * 0.03); x.strokeStyle = '#7a0d18'; x.lineCap = 'round'; x.lineWidth = s * 0.07; for (const d of [-1, 1]) { x.beginPath(); x.moveTo(d * s * 0.1, -s * 0.2); x.lineTo(d * s * 0.1 + w * d * s * 0.1, 0); x.stroke(); }
  x.fillStyle = '#a3121f'; x.beginPath(); x.ellipse(0, -s * 0.33, s * 0.2, s * 0.21, 0, 0, TAU); x.fill(); x.beginPath(); x.moveTo(-s * 0.16, -s * 0.36); x.lineTo(-s * 0.36, -s * 0.5); x.moveTo(s * 0.16, -s * 0.36); x.lineTo(s * 0.36, -s * 0.46 - Math.abs(w) * s * 0.06); x.stroke();
  x.lineWidth = s * 0.055; const cane = () => { x.beginPath(); x.moveTo(-s * 0.37, -s * 0.28); x.lineTo(-s * 0.37, -s * 0.72); x.arc(-s * 0.46, -s * 0.72, s * 0.09, 0, Math.PI, true); x.stroke(); }; x.strokeStyle = '#fff'; cane(); x.strokeStyle = '#e8394b'; x.setLineDash([s * 0.07, s * 0.09]); x.lineCap = 'butt'; cane(); x.setLineDash([]);
  if (devil.complete && devil.naturalWidth) x.drawImage(devil, -s * 0.27, -s, s * 0.54, s * 0.54); x.restore();
}
export default {
  id: 'dem-mu', ten: 'Đếm mũ siêu tốc', moi: 'Bạn đếm được mấy cái mũ? Nhiều người bỏ sót một thứ to đùng:',
  async run(g) {
    await g.intro('Đếm mũ siêu tốc', 'Người tuyết đang tung mũ cho nhau. Đếm thật kỹ xem có bao nhiêu <b class="blue">mũ xanh</b> được tung. Mũ đỏ thì bỏ qua.', 'Bắt đầu đếm');
    const { W, H } = g, x = g.canvas(), tall = Math.min(H * 0.2, W * 0.27), F = [[0.16, 0.5], [0.5, 0.45], [0.84, 0.5], [0.3, 0.76], [0.7, 0.76]].map(([a, b], i) => ({ x: W / 2 + (a - 0.5) * Math.min(W, H * 1.5), y: H * b, id: [3, 0, 6, 7, 1][i] }));
    let who = 0; const toss = Array.from({ length: 17 }, (_, i) => { const to = (who + 1 + Math.floor(Math.random() * 4)) % 5, q = { at: 0.7 + i * 0.75, a: who, b: to, blue: Math.random() < 0.52 }; who = to; return q; }); if (toss.filter(q => q.blue).length < 5) toss.forEach((q, i) => { if (i % 2) q.blue = true; }); const n = toss.filter(q => q.blue).length;
    const scene = (t, spot) => {
      x.clearRect(0, 0, W, H); const walk = cl((t - IN) / (OUT - IN)), mid = walk < 0.42 ? walk / 0.42 * 0.5 : walk < 0.58 ? 0.5 : 0.5 + (walk - 0.58) / 0.42 * 0.5, dx = W * 1.16 - mid * W * 1.32, dy = H * 0.64;
      const men = list => list.forEach(f => { const i = F.indexOf(f), up = toss.some(q => q.a === i && t > q.at - 0.15 && t < q.at + 0.25 || q.b === i && t > q.at + 0.45 && t < q.at + 0.8); drawFolk(x, f.id, f.x, f.y, tall, { arms: up ? [1.6, 1.6] : [0.2 + Math.sin(t * 3 + i) * 0.2, 0.2], turn: Math.sin(t * 2.2 + i) * 0.05, squash: up ? -0.04 : 0 }); });
      men(F.slice(0, 3)); if (walk > 0 && walk < 1) demon(x, dx, dy, tall * 0.94, t); men(F.slice(3));
      for (const q of toss) { const u = (t - q.at) / 0.72; if (u < 0 || u > 1) continue; const A = F[q.a], B = F[q.b]; cap(x, A.x + (B.x - A.x) * u, A.y - tall + (B.y - A.y) * u - Math.sin(Math.PI * u) * H * 0.13, tall * 0.36, q.blue, u * 5 * Math.sign(B.x - A.x || 1)); }
      if (!spot) return; x.fillStyle = 'rgba(18, 6, 30, .74)'; x.beginPath(); x.rect(0, 0, W, H); x.arc(dx, dy - tall * 0.5, tall * 0.85, 0, TAU, true); x.fill(); for (let i = 0; i < 18; i++) { const r = i / 18 * TAU + t; dot(x, dx + Math.cos(r) * tall * 0.87, dy - tall * 0.5 + Math.sin(r) * tall * 0.87, 6, [255, 214, 120], 0.9); } // rọi đèn vào con quỷ khi chiếu lại
    };
    const play = (a, b, k, spot) => g.till(ok => { let t = a; const off = g.frame(dt => { t += dt * k; scene(t, spot); if (t >= b) { off(); ok(); } }); });
    const tip = g.el('Đếm <b class="blue">mũ xanh</b> nhé!', 'tip'); g.box.append(tip); await play(0, LONG, 1); x.clearRect(0, 0, W, H); tip.remove();
    const base = Math.max(1, n - 1 - Math.floor(Math.random() * 2)), q1 = g.el('<h2>Có mấy mũ xanh?</h2>', 'bang'); g.box.append(q1); const right = base + await g.choose([0, 1, 2, 3].map(i => base + i), { cls: 'four' }) === n; q1.remove();
    const q2 = g.el(`<h2>${right ? 'Chuẩn luôn!' : `Là ${n} cái cơ!`} Mà khoan...</h2><p>Bạn có thấy <b>con quỷ</b> đi ngang qua không?</p>`, 'bang'); g.box.append(q2); g.sound.growl(0); const b = await g.choose(['Quỷ nào?', 'Có thấy'], { cls: 'two' }); q2.remove(); let saw = false;
    if (b === 1) { const q3 = g.el('<h2>Thế nó cầm gì trên tay?</h2>', 'bang'); g.box.append(q3); saw = await g.choose(['Quả bóng', 'Kẹo gậy', 'Hộp quà'], { cls: 'three' }) === 1; q3.remove(); } g.stats.quy = saw; // hỏi thêm để bắt người nói bừa
    const rep = g.el('Chiếu lại này...', 'tip'); g.box.append(rep); await play(IN + 0.6, OUT - 0.6, 1.15, true); rep.remove();
    return saw ? { thang: true, tieu: 'Mắt thần!', giai: `Bạn thấy cả con quỷ cầm kẹo gậy${right ? ', lại còn đếm đúng' : ''}. Tinh mắt ghê!` } : { thang: false, tieu: 'Quỷ đi ngang mà không hay!', giai: 'Khi dồn hết sức chú ý vào một việc, não tự bỏ qua những thứ khác, dù nó to đùng trước mặt.' };
  }
};
