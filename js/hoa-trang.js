// Bảng hóa trang ở phòng chụp chung (js/tro/chup-chung.js): chọn mũ, phụ kiện, nền. Mỗi người một bộ khi chơi nhóm
import { HATS, make, cloud } from './shapes.js';
import { PHU_KIEN, bieuTuong } from './phu-kien.js';
import { HOA_TRANG as C } from '../noi-dung.js';

const NEN = [['', C.nen.khong], ['star', C.nen.sao], ['flow', C.nen.tim], ['tuyet', C.nen.tuyet], ['men', C.nen.men], ['keo', C.nen.keo], ['kim', C.nen.kim], ['cuc', C.nen.cuc], ['den', C.nen.den]];
const hat = (id, n = 900) => { const c = document.createElement('canvas'), x = c.getContext('2d'), deer = id === 'deer', v = { scarf: [28, -54, 20], beard: [28, 18, 21] }[id] || [28, deer ? 26 : id === 'santa' ? 35 : 33, deer ? 12 : id === 'santa' ? 16 : 19], phang = id === 'beard' || id === 'scarf'; c.width = c.height = 112; x.scale(2, 2); cloud(x, make(id, n, 3), { x: v[0], y: v[1], scale: v[2], ry: phang ? 0 : 0.25, rx: phang ? 0 : -0.25, t: 1 }, 1.5, 1); return c; };

// ai, doi: đọc và đổi người đang được chọn đồ. loi: câu nhắc, len: nút chính, de: nút phụ (bỏ trống thì không có). Trả về true khi bấm nút chính
export async function hoaTrang(g, nut, many, ai, doi, { loi, de = '', len }) {
  const b = g.booth, tray = g.el(`<p>${loi}</p><div class="ai"></div><div class="the" role="tablist"></div><div class="do"></div><div class="len"></div>`, 'tray hoa'), q = s => tray.querySelector(s), marks = []; let the = 0; const mark = () => marks.forEach(([k, on]) => k.setAttribute('aria-pressed', on()));
  const mon = (box, ten, hinh, f, on) => { const k = nut('', () => { f(); mark(); }, 'item'); k.setAttribute('aria-label', ten); k.title = ten; if (hinh) k.append(hinh); else k.textContent = ten; marks.push([k, on]); box.append(k); };
  if (many) b.ten.forEach((n, i) => { const k = nut(n, () => { doi(i); mark(); }); marks.push([k, () => ai() === i]); q('.ai').append(k); }); else q('.ai').remove();
  const TRANG = [
    box => { mon(box, C.boMu, null, () => b.mac(ai(), { hat: -1 }), () => b.bo(ai()).hat < 0); HATS.forEach((h, i) => mon(box, h.name, hat(h.id), () => b.mac(ai(), { hat: b.bo(ai()).hat === i ? -1 : i }), () => b.bo(ai()).hat === i)); },
    box => { mon(box, 'Râu ông già Noel', hat('beard', 1600), () => b.mac(ai(), { beard: !b.bo(ai()).beard }), () => b.bo(ai()).beard); mon(box, 'Khăn quàng cổ', hat('scarf', 1300), () => b.mac(ai(), { scarf: !b.bo(ai()).scarf }), () => b.bo(ai()).scarf); for (const m of PHU_KIEN) mon(box, m.ten, bieuTuong(m.id), () => b.mac(ai(), { mon: m.id, bo: m.nhom ? PHU_KIEN.filter(k => k.nhom === m.nhom && k !== m).map(k => k.id) : [] }), () => !!b.bo(ai()).mon.get(m.id)?.on); },
    box => { for (const [k, n] of NEN) mon(box, n, null, () => b.nen(k), () => k ? b.state.nen.has(k) : !b.state.nen.size); box.classList.add('chu'); }
  ];
  const mo = i => { the = i; marks.length = many ? b.nhom : 0; const box = q('.do'); box.className = 'do'; box.replaceChildren(); TRANG[i](box); [...q('.the').children].forEach((k, j) => k.setAttribute('aria-selected', j === i)); mark(); box.scrollLeft = 0; };
  C.the.forEach((n, i) => { const k = nut(n, () => { g.sound.tap(); mo(i); }); k.setAttribute('role', 'tab'); q('.the').append(k); }); mo(1);
  g.box.append(tray); const ok = await g.till(done => q('.len').append(...(de ? [nut(de, () => done(false), 'quiet')] : []), nut(len, () => done(true), 'chup-chung'))); tray.classList.add('hide'); await g.wait(0.35); tray.remove(); return ok;
}
