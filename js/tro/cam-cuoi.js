// Cấm cười: đo khóe miệng bằng camera. Cười là bị chụp lại
import { drawFolk } from '../snowfolk.js';
import { cl } from '../shapes.js';
import { CAU_DUA } from '../../noi-dung.js';
import { smile, laugh } from '../smile.js';
const LONG = 18, TURN = 2.8;
export default {
  id: 'cam-cuoi', ten: 'Cấm cười', moi: 'Ai cười trước là thua. Bạn nhịn được 18 giây không?',
  async run(g) {
    await g.intro('Cấm cười', 'Nhìn người tuyết làm trò trong 18 giây mà <b>không được cười</b>. Cười là bị chụp hình liền.', 'Mặt lạnh lên');
    const mirror = g.el('', 'mirror'), v = document.createElement('video'), bar = g.el('<i></i>', 'timer wide'), gauge = g.el('<span>Độ cười</span><b><i></i></b>', 'gauge'), say = g.el('Giữ mặt bình thường một chút nhé...', 'joke'), level = gauge.querySelector('i'); v.muted = v.playsInline = true; v.srcObject = g.cam.video.srcObject; v.play().catch(() => {}); mirror.append(v);
    const x = g.canvas(); g.box.append(mirror, say, gauge, bar); g.stop.push(() => { v.srcObject = null; });
    let now = null, seen = -9, T = 0, t = 0, k = -1, over = 0, m = 0, base = null; const list = [], { W, H } = g, tall = Math.min(H * 0.22, W * 0.34), jokes = [...CAU_DUA].sort(() => Math.random() - 0.5), mid = s => list.map(q => q[s]).sort((a, b) => a - b)[list.length >> 1];
    g.face((f, a) => { if (!f?.e1) return; now = smile(f, a); seen = T; if (!base) list.push(now); });
    const end = await g.till(ok => { const off = g.frame(dt => {
      T += dt; if (!g.cam.on) { off(); return ok('mat'); } const here = T - seen < 1.2;
      if (!base) { if (T > 20 && list.length < 6) { off(); ok('mat'); } else if (list.length >= 12 && T > 1.2 || list.length >= 6 && T > 4) base = { wide: mid('wide'), open: mid('open') }; return; }
      if (!here) { say.textContent = 'Đưa mặt vào khung hình đi nào!'; if (T - seen > 15) { off(); ok('mat'); } return; }
      t += dt; m += (cl(laugh(now, base)) - m) * (1 - Math.exp(-dt * 9)); level.style.transform = `scaleX(${m})`; bar.firstChild.style.transform = `scaleX(${1 - t / LONG})`; const j = Math.floor(t / TURN); if (j !== k) { k = j; g.sound.boing(j % 3); } say.textContent = jokes[j % jokes.length]; over = m > 0.82 ? over + dt : 0;
      x.clearRect(0, 0, W, H); const c = (t % TURN) / TURN, hop = Math.abs(Math.sin(c * Math.PI * 4)), y = H * (W > H ? 0.92 : 0.9), act = k % 4, wave = Math.sin(t * 20);
      for (const [i, X] of [[0, W > H ? 0.14 : 0.24], [1, W > H ? 0.86 : 0.76]]) { const s = i ? -1 : 1, pose = [{ turn: Math.sin(t * 14) * 0.35 * s, arms: [1.6, 1.6] }, { flip: Math.cos(t * 13), arms: [1.4, 1.4] }, { turn: t * 7 * s, arms: [0.4, 0.4] }, { squash: Math.sin(t * 16) * 0.28, arms: [wave, -wave] }][act]; drawFolk(x, (k * 3 + i * 5) % 12, W * X, y - hop * tall * 0.2, tall, pose); }
      if (over > 0.22) { off(); ok(t); } else if (t >= LONG) { off(); ok(null); }
    }); });
    g.face(null); if (end === 'mat') return { thang: false, tieu: 'Chưa nhìn thấy mặt bạn', giai: 'Camera không bắt được khuôn mặt nên lượt này tính là hòa. Đèn ô này vẫn sáng nhé.' }; g.stats.cuoi = end;
    if (end !== null) { const anh = g.snap('Cười không nhịn nổi'); g.sound.boing(2); await g.wait(0.9); return { thang: false, anh, tieu: 'Cười rồi nha!', giai: `Bạn nhịn được ${end.toFixed(1)} giây. Càng cố nhịn thì càng thấy buồn cười, não nó vậy đó.` }; }
    return { thang: true, tieu: 'Mặt lạnh như tuyết', giai: 'Người tuyết làm đủ trò mà bạn không nhếch mép. Người tuyết xin nhận làm sư phụ.' };
  }
};
