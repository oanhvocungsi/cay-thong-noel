// Xé tiếp hay dừng: mỗi túi thêm kẹo, gặp quỷ là mất hết
import { drawFolk } from '../snowfolk.js';
import { GRIN } from '../opening.js';
import { NGUOI_TUYET } from '../../noi-dung.js';
const RISK = [0, 0.14, 0.22, 0.3, 0.38, 0.46, 0.55], GOLD = 11; // túi đầu luôn an toàn, càng về sau càng dễ gặp quỷ
export default {
  id: 'tui-mu', ten: 'Túi mù: xé tiếp hay dừng?', moi: 'Xé túi mù lấy kẹo, gặp quỷ là mất sạch. Bạn dừng được ở túi thứ mấy?',
  async run(g) {
    await g.intro('Xé tiếp hay dừng?', 'Mỗi túi mù có <b>người tuyết và kẹo</b>. Nhưng có túi giấu <b>con quỷ</b>, gặp nó là mất sạch kẹo. Dừng lúc nào cũng được.', 'Xé túi đầu tiên');
    let keo = 0, n = 0, got = null; const left = [...NGUOI_TUYET.keys()].filter(i => i !== GOLD), top = g.el('', 'score'), bag = g.el('', 'bagbox'), score = (add = '') => { top.innerHTML = `Túi thứ <b>${n}</b> &nbsp; Kẹo: <b>${keo}</b> ${add}`; }; g.box.append(top, bag);
    for (;;) {
      const bad = Math.random() < (RISK[n] ?? 0.6); n++; score(); bag.className = 'bagbox shut'; bag.innerHTML = `<div class="sachet b${n % 4}"><i></i><b>?</b></div><div class="inside"></div>`; g.sound.tick(); await g.wait(0.7);
      bag.className = 'bagbox rip'; if (g.sound.ctx) g.sound.noise(g.sound.ctx.currentTime, 0.3, 2600, 0.5, g.sound.master); const inside = bag.querySelector('.inside');
      if (bad) { inside.innerHTML = `<div class="evil">${GRIN}</div><h3>Á! Con quỷ!</h3>`; await g.wait(0.35); g.sound.growl(1); await g.wait(1.5); g.stats.tui = { so: n, mat: keo }; return { thang: false, tieu: `Mất sạch ${keo} viên kẹo!`, giai: `Túi thứ ${n} có quỷ. Đang thắng thì ai cũng nghĩ "thêm một túi nữa thôi", lòng tham nó thế.` }; }
      const id = Math.random() < 0.07 || !left.length ? GOLD : left.splice(Math.floor(Math.random() * left.length), 1)[0], add = id === GOLD ? 30 : 5 + n * 3, c = document.createElement('canvas'); keo += add; if (got !== GOLD) got = id; c.width = c.height = 300; drawFolk(c.getContext('2d'), id, 150, 280, 235, { arms: [1.1, 1.5] });
      const [ten, boi] = NGUOI_TUYET[id]; inside.append(c, g.el(`<h3>${ten}</h3><p>${boi}</p>`)); inside.classList.toggle('rare', id === GOLD); await g.wait(0.35); g.sound.chime(Math.min(6, n)); score(`<em>+${add}</em>`);
      if (await g.choose(['Xé tiếp', `Dừng, lấy ${keo} kẹo`], { cls: 'two low' }) === 1) break;
    }
    g.stats.tui = { so: n, keo, id: got }; return { thang: true, tieu: `Ôm ${keo} viên kẹo về!`, giai: `Bạn dừng ở túi thứ ${n} và giữ được ${NGUOI_TUYET[got][0]}. Biết đủ là khó nhất đấy.` };
  }
};
