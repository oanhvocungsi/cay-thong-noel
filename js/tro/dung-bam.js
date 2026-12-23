// Đừng bấm: nút đỏ dụ dỗ 15 giây. Càng cấm càng muốn làm
import { TRUNG_QUA as Q } from '../../noi-dung.js';
const xao = l => l.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]);
// Bong bóng "ai đó vừa trúng quà" rơi xuống chỗ trống quanh nút, đứng khoảng 3 giây rồi mất. Chỉ để nhìn, không bấm được. Trả về hàm gọi mỗi khung hình
function trungQua(g, chan) {
  const lop = g.el('', 'trung'), song = new Set(); let cho = 0.15, lan = 0, ten = [], qua = []; lop.setAttribute('aria-hidden', 'true'); g.box.append(lop);
  return dt => {
    if ((cho -= dt) > 0) return; cho = Math.max(0.45, 1 - lan * 0.05); // càng về cuối càng dồn dập
    if (!ten.length) ten = xao(Q.ten.filter(t => t !== g.name)); if (!qua.length) qua = xao(Q.qua);
    const [hinh, cau, mau] = qua.at(-1), b = g.el(`<i>${hinh}</i><p><b>${Q.chuc.replace('{tên}', ten.at(-1))}</b>${cau}</p>`, 'bong-qua'); b.style.setProperty('--m', mau); lop.append(b);
    const w = b.offsetWidth, h = b.offsetHeight, cam = [...chan, ...song].map(e => e.o || e.getBoundingClientRect());
    for (let i = 0; i < 40; i++) { // thử chỗ ngẫu nhiên, không đè lên chữ, nút và bong bóng khác. Hết chỗ thì thôi, nhịp sau thử lại
      const x = 8 + Math.random() * (g.W - w - 16), y = 8 + Math.random() * (g.H - h - 16); if (cam.some(r => x < r.right + 8 && x + w > r.left - 8 && y < r.bottom + 8 && y + h > r.top - 8)) continue;
      b.style.left = x + 'px'; b.style.top = y + 'px'; b.o = { left: x, right: x + w, top: y, bottom: y + h }; song.add(b); b.onanimationend = () => { song.delete(b); b.remove(); }; b.classList.add('roi'); ten.pop(); qua.pop(); lan++; g.sound.tap(); return;
    }
    b.remove();
  };
}
const SAY = [[0, 'ĐỪNG BẤM', 'Chờ hết 15 giây là thắng. Dễ mà.', ''], [2.6, 'Bấm thử đi', 'Có một cái thôi, ai biết đâu.', 'Bấm'], [5, 'Quà to lắm', 'Bấm là nhận liền tay.', 'Nhận quà'], [7.2, 'Năn nỉ đó', 'Mình chờ cả năm mới có người bấm.', 'Đi mà...'], [9.4, 'TRANG BỊ TREO', 'Bấm nút để tiếp tục.', 'Tiếp tục'], [11.8, 'HẾT GIỜ! BẠN THẮNG', 'Bấm nút để nhận quà.', 'Nhận quà']];
export default {
  id: 'dung-bam', ten: 'Đừng bấm nút đỏ', moi: 'Có một cái nút đỏ. Bạn chịu được 15 giây không bấm không?',
  async run(g) {
    await g.intro('Đừng bấm nút đỏ', 'Luật chỉ có một: <b>không được bấm</b> trong 15 giây. Nút sẽ tìm mọi cách dụ bạn.', 'Chuyện nhỏ');
    const head = g.el('<h2></h2><p></p>', 'bang'), red = document.createElement('button'), bar = g.el('<i></i>', 'timer wide'); red.type = 'button'; red.className = 'red'; red.innerHTML = '<span></span>'; g.box.append(head, red, bar); const rai = trungQua(g, [head, red, bar, g.box.parentNode.querySelector('.back')]); g.sound.tense(true); g.stop.push(() => g.sound.tense(false)); let t = 0, k = -1;
    const hit = await g.till(ok => {
      const off = g.frame(dt => {
        t += dt; rai(dt); let i = SAY.length - 1; while (SAY[i][0] > t) i--;
        if (i !== k) { k = i; const [, a, b, c] = SAY[i]; head.children[0].textContent = a; head.children[1].textContent = b; red.firstChild.textContent = c; red.setAttribute('aria-label', c || 'Nút đỏ, đừng bấm'); red.dataset.k = i; if (i === 4) g.sound.thud(); else if (i === 5) g.sound.chime(3); else if (i) g.sound.boing(i % 3); }
        bar.firstChild.style.transform = `scaleX(${k === 5 ? 0 : 1 - t / 15})`; red.style.translate = k === 3 && !g.calm ? `${Math.sin(t * 26) * 6}px 0` : ''; if (t >= 15) { off(); ok(null); } // thanh giờ ở cuối cố tình báo hết sớm
      }); red.onclick = () => { off(); ok(t); };
    });
    g.sound.tense(false); g.stats.nut = hit; head.remove(); bar.remove(); g.box.querySelector('.trung').remove(); red.onclick = null;
    if (hit !== null) { red.classList.add('boom'); g.sound.angry(); await g.wait(0.9); return { thang: false, tieu: 'Đã bảo đừng bấm mà!', giai: (k === 5 ? `Bạn gục ở giây thứ ${hit.toFixed(1)}, sát đích! Chưa hết giờ đâu, thanh thời gian nói dối đấy.` : `Bạn chịu được ${hit.toFixed(1)} giây. Càng bị cấm, người ta càng muốn làm, ai cũng thế thôi.`) + ` ${Q.bia}` }; }
    return { thang: true, tieu: 'Ý chí thép!', giai: 'Giờ mới là hết giờ thật. Bạn vượt qua cả màn "Trang bị treo" lẫn màn "Hết giờ" giả. ' + Q.bia };
  }
};
