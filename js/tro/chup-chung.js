// Rủ thêm một người vào khung hình trong 10 giây, rồi vào phòng chụp: đeo mũ, râu, khăn và chọn nền. Một mình vẫn được chụp
import { HATS, make, cloud } from '../shapes.js';
const LONG = 10, BACKS = [['', 'Không nền'], ['men', 'Người tuyết'], ['star', 'Sao rơi'], ['flow', 'Tim rơi']];
const icon = (id, n = 900) => { // hình nhỏ vẽ bằng đúng hạt của món đồ
  const c = document.createElement('canvas'); c.width = c.height = 112; const x = c.getContext('2d'); x.scale(2, 2); const deer = id === 'deer', v = { scarf: [28, -54, 20], beard: [28, 18, 21] }[id] || [28, deer ? 26 : id === 'santa' ? 35 : 33, deer ? 12 : id === 'santa' ? 16 : 19];
  cloud(x, make(id, n, 3), { x: v[0], y: v[1], scale: v[2], ry: id === 'beard' || id === 'scarf' ? 0 : 0.25, rx: id === 'beard' || id === 'scarf' ? 0 : -0.25, t: 1 }, 1.5, 1); return c;
};
export default {
  id: 'chup-chung', ten: 'Rủ người chụp chung', moi: 'Bạn có 10 giây để kéo một người vào chụp hình chung. Làm được không?',
  async run(g) {
    await g.intro('Rủ người chụp chung', 'Kéo thêm <b>1 người</b> ở gần bạn vào khung hình trong <b>10 giây</b>. Sau đó cả hội được vào <b>phòng chụp</b> đeo mũ, râu, khăn.', 'Gọi người tới đây');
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
    const anh = await this.booth(g, ok); return ok ? { thang: true, anh, tieu: 'Kịp rồi, có đôi có cặp!', giai: 'Tấm hình chung này sẽ được treo lên dây ảnh cuối trang.' } : { thang: false, anh, tieu: 'Hết 10 giây rồi!', giai: 'Máy chỉ thấy có mình bạn, nhưng tấm hình vẫn được treo lên dây ảnh cuối trang.' };
  },
  async booth(g, two) {
    if (!await g.till(done => g.booth.start().then(done))) return g.snap(two ? 'Có đôi có cặp' : 'Một mình vẫn vui', true); g.stop.push(() => g.booth.stop()); const set = g.booth.set, st = g.booth.state;
    const tray = g.el('<p>Chọn đồ rồi chụp nhé, ai trong khung hình cũng được đeo</p><div class="pick hats"></div><div class="pick more"></div><div class="pick backs"></div>', 'tray'), put = (row, label, node, f, on) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'item'; b.setAttribute('aria-label', label); if (node) { b.append(node); } else b.textContent = label; b.onclick = () => { f(); mark(); }; b.on = on; tray.querySelector(row).append(b); return b; }, all = [], mark = () => all.forEach(b => b.setAttribute('aria-pressed', b.on()));
    HATS.forEach((h, i) => all.push(put('.hats', h.name, icon(h.id), () => set({ hat: st.hat === i ? -1 : i }), () => st.hat === i))); all.push(put('.more', 'Râu ông già Noel', icon('beard', 1600), () => set({ beard: !st.beard }), () => st.beard), put('.more', 'Khăn quàng cổ', icon('scarf', 1300), () => set({ scarf: !st.scarf }), () => st.scarf));
    BACKS.forEach(([k, name]) => all.push(put('.backs', name, null, () => set({ back: k }), () => st.back === k))); const go = document.createElement('button'); go.type = 'button'; go.className = 'shoot'; go.textContent = 'Chụp'; tray.append(go); g.box.append(tray); set({ hat: 2, scarf: true, back: 'star' }); mark(); // mặc sẵn một bộ để vào là thấy đẹp ngay
    for (;;) {
      await g.till(done => { go.onclick = () => done(); }); tray.classList.add('hide'); await g.till(done => g.booth.shoot(two ? 'Có đôi có cặp' : 'Một mình vẫn vui').then(done)); tray.classList.remove('hide'); tray.querySelector('p').textContent = 'Ảnh đã vào túi. Đổi đồ chụp thêm, hoặc xong thì thôi.'; go.textContent = 'Chụp thêm';
      const more = g.el('', 'after'), p = g.till(done => { const b = document.createElement('button'); b.type = 'button'; b.className = 'quiet'; b.textContent = 'Xong rồi'; b.onclick = () => done(true); more.append(b); }); tray.append(more); const again = g.till(done => { go.onclick = () => done(false); }); if (await Promise.race([p, again])) break; go.dataset.go = 1; more.remove(); setTimeout(() => go.click(), 0);
    }
    tray.remove(); g.booth.stop(); return true;
  }
};
