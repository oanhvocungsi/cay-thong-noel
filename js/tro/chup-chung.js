// Rủ thêm một người vào khung hình trong 10 giây, rồi vào phòng chụp chọn đồ và nền (bảng chọn dùng chung với js/len-song.js). Một mình vẫn được chụp
import lenSong from '../len-song.js';
import { CHUP_CHUNG as C } from '../../noi-dung.js';
const LONG = 10;
export default {
  id: 'chup-chung', ten: 'Rủ người chụp chung', moi: 'Bạn có 10 giây để kéo một người vào chụp hình chung. Làm được không?',
  async run(g) {
    await g.intro('Rủ người chụp chung', 'Kéo thêm <b>1 người</b> ở gần bạn vào khung hình trong <b>10 giây</b>. Sau đó cả hội vào <b>phòng chụp</b>, chọn phụ kiện và nền để chụp chung.', 'Gọi người tới đây');
    if (!g.cam.on) { const wait = g.el('Đang bật camera...', 'joke'); g.box.append(wait); const ok = await g.till(done => g.cam.open().then(done)); wait.remove(); if (!ok) return { thang: false, tieu: 'Chưa bật được camera', giai: 'Trò này cần camera. Bạn cho phép camera trong trình duyệt rồi bấm Chơi lại nhé.' }; }
    g.cam.faces(3); g.stop.push(() => g.cam.faces(1));
    const mirror = g.el('', 'mirror wide'), v = document.createElement('video'), big = g.el(String(LONG), 'bigtime'), say = g.el('Nhanh lên, kéo ai đó vào đi!', 'joke'), bar = g.el('<i></i>', 'timer wide'); v.muted = v.playsInline = true; v.srcObject = g.cam.video.srcObject; v.play().catch(() => {}); mirror.append(v); g.box.append(big, mirror, say, bar); g.stop.push(() => { v.srcObject = null; });
    let n = 0, seen = -9, t = 0, both = 0, last = LONG + 1; g.face(k => { n = k; seen = t; });
    const ok = await g.till(done => { const off = g.frame(dt => {
      t += dt; if (!g.cam.on) { off(); return done(null); } const left = Math.max(0, LONG - t), s = Math.ceil(left), two = n > 1 && t - seen < 0.8; both = two ? both + dt : 0; if (s !== last) { last = s; big.textContent = s; if (s <= 5) g.sound.thud(); else g.sound.tick(); }
      mirror.classList.toggle('two', two); say.textContent = two ? 'Thấy hai người rồi, đứng yên nha!' : s <= 3 ? 'Sắp hết giờ rồi!' : s <= 6 ? 'Gọi to lên, ai cũng được!' : 'Nhanh lên, kéo ai đó vào đi!'; bar.firstChild.style.transform = `scaleX(${left / LONG})`;
      if (both > 0.45) { off(); done(true); } else if (t >= LONG) { off(); done(false); } // phải thấy liền gần nửa giây mới tính
    }); });
    g.face(null); g.stats.chung = ok === true; if (ok === null) return { thang: false, tieu: 'Camera vừa tắt mất', giai: 'Không có camera thì chưa chụp chung được. Bạn bấm Chơi lại để bật camera nhé.' };
    if (ok) g.sound.chime(3); else g.sound.boing(2); big.textContent = ok ? 'Đủ người!' : 'Hết giờ!'; big.classList.add('word'); say.textContent = ok ? 'Cả hội vào phòng chụp nào!' : 'Không sao, vào phòng chụp một mình cũng vui.'; bar.remove(); await g.wait(1.7); for (const q of [big, mirror, say]) q.remove();
    const anh = await this.phongChup(g, ok); return ok ? { thang: true, anh, tieu: 'Kịp rồi, có đôi có cặp!', giai: 'Tấm hình chung này sẽ được treo lên dây ảnh cuối trang.' } : { thang: false, anh, tieu: 'Hết 10 giây rồi!', giai: 'Máy chỉ thấy có mình bạn, nhưng tấm hình vẫn được treo lên dây ảnh cuối trang.' };
  },
  // Trả về true khi có ảnh. Phòng chụp không mở được thì chụp liền một tấm như thường
  async phongChup(g, ok) {
    const b = g.booth, nhan = ok ? 'Có đôi có cặp' : 'Một mình vẫn vui', nut = (text, f, cls = '') => { const k = document.createElement('button'); k.type = 'button'; k.className = cls; k.textContent = text; k.onclick = f; return k; };
    if (!await g.till(done => b.start(ok ? 2 : 1).then(done))) return g.snap(nhan, true); g.stop.push(() => b.stop());
    let ai = 0, tam = 0; b.nen('star'); for (let i = 0; i < b.nhom; i++) b.mac(i, { scarf: true }); // mũ là mũ đang đội trong hành trình, mặc sẵn khăn để vào là thấy đẹp ngay
    while (await lenSong.hoaTrang(g, nut, b.nhom > 1, () => ai, i => { ai = i; }, tam ? { loi: C.them, de: C.xong, len: C.chupThem, cls: 'chup-chung' } : { loi: C.moi, de: '', len: ok ? C.chup : C.chupMot, cls: 'chup-chung' })) { await g.till(done => b.shoot(nhan).then(done)); tam++; }
    b.stop(); return true;
  }
};
