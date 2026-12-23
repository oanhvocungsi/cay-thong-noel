// Bảng xếp hạng kẹo của trò túi mù: bảng nhỏ trong lúc chơi và bảng ghi tên trong thẻ kết quả. Người chơi bấm ghi tên thì mới lên bảng, lần sau phá kỷ lục thì tự nâng
import { keoBang, keoGhi, keoCuaMinh } from './cloud.js';
import { cleanName } from './names.js';
import { XEP_HANG as X } from '../noi-dung.js';
const el = (tag, cls = '', text = '') => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };

const dong = (v, i, minh) => { const li = el('li', minh ? 'minh' : ''); li.dataset.h = i; li.append(el('span', '', v.ten), el('b', '', X.keo.replace('{số}', v.keo))); return li; };

// Bảng nhỏ nằm ngay trong trò: dòng của người đang chơi leo dần theo số kẹo. cap(keo) để cập nhật. Mạng lỗi thì chỉ có dòng của mình
export function bangDangChoi(name) {
  const box = el('section', 'bxh dang'), ds = el('ol'), ten = name === 'bạn' ? X.ban : name; let top = [], keo = 0, cu = 99; box.append(el('h3', '', X.tieuDe), ds);
  const ve = () => {
    const hon = top.filter(v => v.keo >= keo && keo || !keo).length, minh = dong({ ten, keo }, !keo ? '–' : top.length > 9 && hon === top.length ? '10+' : hon + 1, true); if (hon < cu && keo) minh.classList.add('len'); cu = hon;
    ds.replaceChildren(...top.slice(0, hon).map((v, i) => dong(v, i + 1)), minh, ...top.slice(hon, 9).map((v, i) => dong(v, hon + i + 2)));
  };
  ve(); keoBang().then(r => { top = r.top; ve(); }, () => {});
  return { box, cap: k => { keo = k; ve(); } };
}

// keo, so: số kẹo và số túi của lượt vừa chơi, 0 là gặp quỷ
export function bangKeo({ keo = 0, so = 0, name = '' }) {
  const box = el('section', 'bxh'), ds = el('ol'), note = el('p', '', X.tai); note.setAttribute('aria-live', 'polite'); box.append(el('h3', '', X.tieuDe), note, ds);
  const ve = async loi => { // loi: hàm nhận hạng, trả về câu báo
    const r = await keoBang(keo), cua = keoCuaMinh.tim(name)?.id;
    ds.replaceChildren(...r.top.map((v, i) => dong(v, i + 1, v.id === cua)));
    note.textContent = r.top.length ? loi?.(r) || '' : X.trong; ds.querySelector('.minh')?.scrollIntoView({ block: 'nearest' });
  };
  const ghi = async (ten, cau) => {
    const r = await keoGhi(ten, keo, so, keoCuaMinh.tim(ten)?.chu); keoCuaMinh.giu({ ten, id: r.id, chu: r.chu, keo: r.keo }); name = ten;
    await ve(v => { const i = v.top.findIndex(x => x.id === r.id); return cau.replace('{hạng}', i < 0 ? v.hang - 1 : i + 1); });
  };
  const cu = keoCuaMinh.tim(name), hong = () => { note.textContent = X.loi; };
  if (!keo) ve().catch(hong);
  else if (cu) (keo > cu.keo ? ghi(name, X.moi) : ve(() => X.cu.replace('{số}', cu.keo))).catch(hong);
  else {
    const f = el('form'), o = el('input'), b = el('button', '', X.nut); o.maxLength = 40; o.value = name === 'bạn' ? '' : name; o.placeholder = o.ariaLabel = X.o; o.autocomplete = 'off'; f.append(o, b); note.after(f); // mở trò từ link lẻ thì chưa có tên
    f.onsubmit = async e => {
      e.preventDefault(); const ten = cleanName(o.value); if (!ten) return o.focus(); b.disabled = true; b.textContent = X.dangGhi;
      try { await ghi(ten, X.xong); f.remove(); } catch { note.textContent = X.loiGhi; b.disabled = false; b.textContent = X.nut; }
    };
    ve(r => X.hang.replace('{hạng}', r.hang)).catch(hong);
  }
  return box;
}
