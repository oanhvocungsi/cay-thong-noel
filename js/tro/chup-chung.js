// Rủ thêm một người vào khung hình trong 10 giây. Đủ hai khuôn mặt thì đếm 3 2 1 và chụp
const LONG = 10;
export default {
  id: 'chup-chung', ten: 'Rủ người chụp chung', moi: 'Bạn có 10 giây để kéo một người vào chụp hình chung. Làm được không?',
  async run(g) {
    g.cam.faces(2); g.stop.push(() => g.cam.faces(1)); // bật sớm để lúc đếm giờ máy đã sẵn sàng tìm hai khuôn mặt
    await g.intro('Rủ người chụp chung', 'Kéo thêm <b>1 người</b> ở gần bạn vào khung hình. Chỉ có <b>10 giây</b>, không kịp là thua!', 'Gọi người tới đây');
    const mirror = g.el('<div class="mark"></div>', 'mirror wide'), v = document.createElement('video'), big = g.el('10', 'bigtime'), say = g.el('Nhanh lên, kéo ai đó vào đi!', 'joke'), bar = g.el('<i></i>', 'timer wide'); v.muted = v.playsInline = true; v.srcObject = g.cam.video.srcObject; v.play().catch(() => {}); mirror.prepend(v); g.box.append(big, mirror, say, bar);
    g.stop.push(() => { v.srcObject = null; }); let n = 0, seen = -9, t = 0, both = 0, last = 11; g.face(k => { n = k; seen = t; });
    const ok = await g.till(done => { const off = g.frame(dt => {
      t += dt; if (!g.cam.on) { off(); return done(null); } const left = Math.max(0, LONG - t), s = Math.ceil(left), two = n > 1 && t - seen < 0.8; both = two ? both + dt : 0; if (s !== last) { last = s; big.textContent = s; if (s <= 5) g.sound.thud(); else g.sound.tick(); }
      mirror.classList.toggle('two', two); say.textContent = two ? 'Thấy hai người rồi, đứng yên nha!' : s <= 3 ? 'Sắp hết giờ rồi!' : s <= 6 ? 'Gọi to lên, ai cũng được!' : 'Nhanh lên, kéo ai đó vào đi!'; bar.firstChild.style.transform = `scaleX(${left / LONG})`;
      if (both > 0.45) { off(); done(true); } else if (t >= LONG) { off(); done(false); } // phải thấy liền gần nửa giây mới tính
    }); });
    g.face(null); g.stats.chung = ok === true; if (ok === null) return { thang: false, tieu: 'Camera vừa tắt mất', giai: 'Không có camera thì chưa chụp chung được. Bật lại rồi chơi lại nhé.' };
    if (!ok) { g.sound.angry(); return { thang: false, tieu: 'Hết 10 giây rồi!', giai: 'Máy chỉ thấy có mình bạn. Lần sau rủ người ta sớm hơn nha.' }; }
    g.sound.chime(3); say.textContent = 'Đủ hai người! Cười lên nào!'; bar.remove(); for (const k of [3, 2, 1]) { big.textContent = k; g.sound.tick(); await g.wait(0.75); } big.textContent = ''; const anh = g.snap('Có đôi có cặp', true); await g.wait(0.6);
    return { thang: true, anh, tieu: 'Kịp rồi, có đôi có cặp!', giai: 'Tấm hình chung này sẽ được treo lên dây ảnh cuối trang.' };
  }
};
