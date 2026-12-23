// Xé tiếp hay dừng: mỗi túi thêm kẹo, gặp quỷ là về 0. Túi to nhỏ dài ngắn chỉ để đánh lừa, bên trong không liên quan gì tới dáng túi
import { drawFolk } from '../snowfolk.js';
import { GRIN } from '../opening.js';
import { bangKeo } from '../xep-hang.js';
import { keoBang } from '../cloud.js';
import { NGUOI_TUYET, TUI_MU as C } from '../../noi-dung.js';
const RISK = [0, 0.14, 0.22, 0.3, 0.38, 0.46, 0.55], GOLD = 11; // túi đầu luôn an toàn, càng về sau càng dễ gặp quỷ
const DANG = [[180, 250], [232, 304], [84, 100], [92, 304], [236, 112], [136, 172], [64, 190], [234, 204]]; // rộng, cao
const ngau = n => Math.floor(Math.random() * n);
// Trong túi có gì, n là số túi đã xé. Máy chủ chặn trên 30 kẹo mỗi túi (supabase/migrations/20261223090000_xep_hang_keo.sql)
export function trongTui(n, r = Math.random) { if (r() < (RISK[n] ?? 0.6)) return { quy: true, keo: 0 }; const hiem = r() < 0.07; return { hiem, keo: hiem ? 30 : 1 + Math.floor(r() * 25) }; }
export default {
  id: 'tui-mu', ten: 'Túi mù: xé tiếp hay dừng?', moi: 'Xé túi mù lấy kẹo, gặp quỷ là mất sạch. Bạn dừng được ở túi thứ mấy?',
  async run(g) {
    const vao = g.intro('Xé tiếp hay dừng?', 'Mỗi túi mù có <b>người tuyết và kẹo</b>. Nhưng có túi giấu <b>con quỷ</b>, gặp nó là <b>về 0 kẹo</b>. Nghi túi nào thì bỏ qua, được <b>3 lần</b>. Dừng lúc nào cũng được.<em class="ky-luc"></em>', 'Chơi luôn');
    keoBang().then(({ top: [dau] }) => { const e = g.box.querySelector('.ky-luc'); if (dau && e) e.textContent = C.kyLuc.replace('{tên}', dau.ten).replace('{số}', dau.keo); }).catch(() => {}); await vao;
    let keo = 0, n = 0, boQua = 3, got = null, dang = 0; const left = [...NGUOI_TUYET.keys()].filter(i => i !== GOLD), top = g.el('', 'score'), bag = g.el('', 'bagbox'), score = (add = '') => { top.innerHTML = `Đã xé <b>${n}</b> túi &nbsp; Kẹo: <b>${keo}</b> ${add}`; }; g.box.append(top, bag);
    for (;;) {
      dang = (dang + 1 + ngau(DANG.length - 1)) % DANG.length; const [w, h] = DANG[dang]; // khác dáng túi trước
      score(); bag.className = 'bagbox shut'; bag.innerHTML = `<div class="sachet b${ngau(4)}" style="--w:${w}px;--h:${h}px"><i></i><b>?</b></div><div class="inside"></div>`; g.sound.tick(); await g.wait(0.4);
      const nut = [['xe', C.xe], ...(boQua ? [['bo', C.bo.replace('{số}', boQua)]] : []), ...(n ? [['dung', C.dung.replace('{số}', keo)]] : [])], chon = nut[await g.choose(nut.map(v => v[1]), { cls: 'tui low' })][0];
      if (chon === 'dung') break;
      if (chon === 'bo') { boQua--; bag.className = 'bagbox bay'; g.sound.whoosh(); await g.wait(0.35); continue; }
      const trong = trongTui(n++); bag.className = 'bagbox rip'; if (g.sound.ctx) g.sound.noise(g.sound.ctx.currentTime, 0.3, 2600, 0.5, g.sound.master); const inside = bag.querySelector('.inside');
      if (trong.quy) { const mat = keo; keo = 0; inside.innerHTML = `<div class="evil">${GRIN}</div><h3>Á! Con quỷ!</h3>`; await g.wait(0.35); score(`<em class="mat">−${mat}</em>`); g.sound.growl(1); await g.wait(1.5); g.stats.tui = { so: n, mat }; return { thang: false, tieu: `Mất sạch ${mat} viên kẹo!`, giai: `Túi thứ ${n} có quỷ, lượt này về 0. Đang thắng thì ai cũng nghĩ "thêm một túi nữa thôi", lòng tham nó thế.`, them: bangKeo({ name: g.name }) }; }
      const id = trong.hiem || !left.length ? GOLD : left.splice(ngau(left.length), 1)[0], c = document.createElement('canvas'); keo += trong.keo; if (got !== GOLD) got = id; c.width = c.height = 300; drawFolk(c.getContext('2d'), id, 150, 280, 235, { arms: [1.1, 1.5] });
      const [ten, boi] = NGUOI_TUYET[id]; inside.append(c, g.el(`<h3>${ten}</h3><p>${boi}</p>`)); inside.classList.toggle('rare', id === GOLD); await g.wait(0.35); g.sound.chime(Math.min(6, n)); score(`<em>+${trong.keo}</em>`); await g.wait(1.8);
    }
    g.stats.tui = { so: n, keo, id: got }; return { thang: true, tieu: `Ôm ${keo} viên kẹo về!`, giai: `Bạn dừng ở túi thứ ${n} và giữ được ${NGUOI_TUYET[got][0]}. Biết đủ là khó nhất đấy.`, them: bangKeo({ keo, so: n, name: g.name }) };
  }
};
