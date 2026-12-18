// Đừng bấm: nút đỏ dụ dỗ 15 giây. Càng cấm càng muốn làm
const SAY = [[0, 'ĐỪNG BẤM', 'Chờ hết 15 giây là thắng. Dễ mà.', ''], [2.6, 'Bấm thử đi', 'Có một cái thôi, ai biết đâu.', 'Bấm'], [5, 'Quà to lắm', 'Bấm là nhận liền tay.', 'Nhận quà'], [7.2, 'Năn nỉ đó', 'Mình chờ cả năm mới có người bấm.', 'Đi mà...'], [9.4, 'TRANG BỊ TREO', 'Bấm nút để tiếp tục.', 'Tiếp tục'], [11.8, 'HẾT GIỜ! BẠN THẮNG', 'Bấm nút để nhận quà.', 'Nhận quà']];
export default {
  id: 'dung-bam', ten: 'Đừng bấm nút đỏ', moi: 'Có một cái nút đỏ. Bạn chịu được 15 giây không bấm không?',
  async run(g) {
    await g.intro('Đừng bấm nút đỏ', 'Luật chỉ có một: <b>không được bấm</b> trong 15 giây. Nút sẽ tìm mọi cách dụ bạn.', 'Chuyện nhỏ');
    const head = g.el('<h2></h2><p></p>', 'bang'), red = document.createElement('button'), bar = g.el('<i></i>', 'timer wide'); red.type = 'button'; red.className = 'red'; red.innerHTML = '<span></span>'; g.box.append(head, red, bar); g.sound.tense(true); g.stop.push(() => g.sound.tense(false)); let t = 0, k = -1;
    const hit = await g.till(ok => {
      const off = g.frame(dt => {
        t += dt; let i = SAY.length - 1; while (SAY[i][0] > t) i--;
        if (i !== k) { k = i; const [, a, b, c] = SAY[i]; head.children[0].textContent = a; head.children[1].textContent = b; red.firstChild.textContent = c; red.setAttribute('aria-label', c || 'Nút đỏ, đừng bấm'); red.dataset.k = i; if (i === 4) g.sound.thud(); else if (i === 5) g.sound.chime(3); else if (i) g.sound.boing(i % 3); }
        bar.firstChild.style.transform = `scaleX(${k === 5 ? 0 : 1 - t / 15})`; red.style.translate = k === 3 && !g.calm ? `${Math.sin(t * 26) * 6}px 0` : ''; if (t >= 15) { off(); ok(null); } // thanh giờ ở cuối cố tình báo hết sớm
      }); red.onclick = () => { off(); ok(t); };
    });
    g.sound.tense(false); g.stats.nut = hit; head.remove(); bar.remove(); red.onclick = null;
    if (hit !== null) { red.classList.add('boom'); g.sound.angry(); await g.wait(0.9); return { thang: false, tieu: 'Đã bảo đừng bấm mà!', giai: k === 5 ? `Bạn gục ở giây thứ ${hit.toFixed(1)}, sát đích! Chưa hết giờ đâu, thanh thời gian nói dối đấy.` : `Bạn chịu được ${hit.toFixed(1)} giây. Càng bị cấm, người ta càng muốn làm, ai cũng thế thôi.` }; }
    return { thang: true, tieu: 'Ý chí thép!', giai: 'Giờ mới là hết giờ thật. Bạn vượt qua cả màn "Trang bị treo" lẫn màn "Hết giờ" giả.' };
  }
};
