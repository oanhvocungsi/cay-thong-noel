// Mưa ảnh ở cảnh kết: ảnh người chơi trước chia sẻ rơi xuống sau lời chúc. Chạm vào ảnh để xem to, thả tim.
// Cuối cảnh mời người xem chia sẻ một tấm ảnh trong hành trình (dây ảnh, ảnh chụp chung) kèm vài lời.
import { anhDs, anhGui, anhTai, anhTim, anhXem, anhXoa, anhUrl, anhCuaMinh } from './cloud.js';
import { MUA_ANH as M } from '../noi-dung.js';

const el = (tag, cls = '', text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const nut = (text, f, cls = '') => { const b = el('button', cls, text); b.type = 'button'; b.onclick = f; return b; };
const r = (a, b) => a + Math.random() * (b - a);
let ds = null;
export const taiDs = () => (ds ||= anhDs().then(v => Array.isArray(v) ? v : [], () => [])); // tải một lần mỗi lượt mở trang

// Nén ảnh trước khi gửi: vẽ lại vào canvas mới (bỏ mọi thông tin kèm theo ảnh), cạnh dài 560px, dưới 190 KB
async function nen(src) {
  const k = Math.min(1, 560 / Math.max(src.width, src.height)), c = el('canvas'); c.width = Math.round(src.width * k); c.height = Math.round(src.height * k); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  const blob = (type, q) => new Promise(ok => c.toBlob(ok, type, q));
  for (const q of [0.8, 0.68, 0.55]) { let b = await blob('image/webp', q); if (!b || b.type !== 'image/webp') b = await blob('image/jpeg', q + 0.04); if (b && b.size < 190000) return b; }
  return blob('image/jpeg', 0.45);
}

export class MuaAnh {
  constructor(box, { calm = false, toast = () => {} } = {}) {
    Object.assign(this, { box, calm, toast, items: [], k: 0, seen: new Set(), dang: 0 });
    this.layer = el('div', 'mua'); this.layer.setAttribute('aria-label', 'Mưa ảnh của những người chơi trước'); box.append(this.layer);
    this.max = innerWidth < 700 ? 4 : 6;
  }
  start(items) { // vài tấm rơi lệch nhịp nhau, hết danh sách thì quay vòng
    this.items = items.slice(); if (!this.items.length) return;
    for (let i = 0; i < Math.min(this.max, this.items.length); i++) setTimeout(() => this.roi(), this.calm ? i * 400 : i * 1700);
    setTimeout(() => { const ids = [...this.seen].slice(0, 12); if (ids.length) anhXem(ids).catch(() => {}); }, 10000);
  }
  them(it) { this.items.unshift(it); this.k = 1; this.roi(it, true); } // ảnh vừa gửi rơi xuống ngay
  roi(it, force) {
    if (!this.box.isConnected || !this.items.length) return;
    it ||= this.items[this.k++ % this.items.length]; if (!force && this.dang >= this.max) return;
    const p = nut('', () => this.xem(it), 'pola' + (it.team ? ' team' : '') + (it.mine ? ' mine' : '')), img = new Image();
    img.decoding = 'async'; img.alt = ''; img.onload = () => { if (img.naturalWidth > img.naturalHeight) p.classList.add('ngang'); }; img.src = it.src || anhUrl(it.path); p.append(img, el('span', 'cap', it.loi || it.ten));
    p.setAttribute('aria-label', `Ảnh của ${it.ten}${it.loi ? ': ' + it.loi : ''}`);
    p.style.cssText = `--x:${r(2, 82).toFixed(1)}%;--dur:${r(12, 17).toFixed(1)}s;--r:${r(-12, 12).toFixed(1)}deg;--w:${r(-16, 16).toFixed(0)}px`;
    p.addEventListener('animationend', e => { if (e.target !== p) return; p.remove(); this.dang--; this.roi(); });
    this.layer.append(p); this.dang++; if (it.id && !it.mine) this.seen.add(it.id);
  }
  xem(it) { // khung xem to: ảnh, lời, tên, thả tim; ảnh của mình thì xóa được
    const back = el('div', 'mua-xem'), card = el('figure', 'pola-to'), img = new Image(), cap = el('figcaption');
    img.onload = () => { if (img.naturalWidth > img.naturalHeight) card.classList.add('ngang'); }; img.src = it.src || anhUrl(it.path); img.alt = it.loi || `Ảnh của ${it.ten}`; // ảnh chụp trên máy tính là ảnh ngang, khung theo đúng tỉ lệ ảnh
    if (it.loi) cap.append(el('p', 'loi', it.loi)); cap.append(el('p', 'ten', '— ' + it.ten)); if (it.team) cap.append(el('p', 'nhan', M.team)); if (it.mine) cap.append(el('p', 'nhan', M.cuaBan));
    const close = () => back.remove(), row = el('div', 'mua-nut'), daTha = anhCuaMinh.timRoi().has(it.id);
    const tim = nut(`${daTha ? '❤️' : '🤍'} ${it.tim || 0}`, async () => {
      if (!it.id || anhCuaMinh.timRoi().has(it.id)) return; anhCuaMinh.tha(it.id); it.tim = (it.tim || 0) + 1; tim.textContent = `❤️ ${it.tim}`; tim.classList.add('pop');
      anhTim(it.id).then(n => { if (typeof n === 'number') { it.tim = n; tim.textContent = `❤️ ${n}`; } }, () => {});
    }, 'tim'); tim.setAttribute('aria-label', 'Thả tim');
    row.append(tim);
    const mine = anhCuaMinh.list().find(x => x.id === it.id);
    if (mine) row.append(nut(M.xoa, async () => { try { await anhXoa(mine.chu); anhCuaMinh.drop(it.id); this.items = this.items.filter(x => x.id !== it.id); this.layer.querySelectorAll('.pola.mine').forEach(p => p.remove()); close(); this.toast(M.daXoa); } catch { this.toast(M.loiMang); } }, 'quiet'));
    row.append(nut(M.dong, close, 'mua-dong'));
    card.append(img, cap); back.append(card, row); back.onclick = e => { if (e.target === back) close(); };
    back.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    this.box.append(back); row.querySelector('.mua-dong').focus({ preventScroll: true });
  }
}

// Mời chia sẻ: thẻ nhỏ hiện sau lời chúc, chọn ảnh rồi viết vài lời
export function moiChiaSe(box, { shots, name, delay = 0, rain, toast }) {
  if (!shots.length) return { mo: () => {} };
  const card = el('div', 'mua-moi'); card.style.setProperty('--d', delay + 's');
  card.append(el('p', 'moi', M.moi), el('p', 'phu', M.moiPhu));
  const row = el('div', 'mua-nut'); row.append(nut(M.chon, () => mo(), 'warm'), nut(M.deSau, () => card.remove(), 'quiet')); card.append(row);
  const host = box.querySelector('.post-actions'); // nằm ngay trên hàng nút, theo dòng bố cục nên không đè lên gì
  if (host) host.prepend(card); else box.append(card);
  function mo() {
    card.remove(); box.querySelector('.mua-gui')?.remove();
    const sheet = el('div', 'mua-gui'), panel = el('div', 'khung'); sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-label', M.tieuDe);
    const thumbs = el('div', 'thumbs'); let pick = shots.reduce((b, s, i) => (s.smile || 0) > (shots[b].smile || 0) ? i : b, 0);
    shots.forEach((s, i) => { const b = nut('', () => { pick = i; mark(); }), c = el('canvas'), h = 132, w = Math.round(h * s.c.width / s.c.height); c.width = w; c.height = h; c.getContext('2d').drawImage(s.c, 0, 0, w, h); b.append(c); if (s.label) b.setAttribute('aria-label', s.label); thumbs.append(b); });
    const mark = () => [...thumbs.children].forEach((b, i) => b.setAttribute('aria-pressed', i === pick));
    const loi = el('input'); loi.maxLength = 80; loi.placeholder = M.loi; loi.setAttribute('aria-label', M.loi);
    const ten = el('input'); ten.maxLength = 40; ten.value = (name || '').slice(0, 40); ten.setAttribute('aria-label', M.ten); ten.placeholder = M.ten;
    const note = el('p', 'luu-y', M.luuY), go = nut(M.gui, send, 'warm'), later = nut(M.deSau, () => sheet.remove(), 'quiet'), hang = el('div', 'mua-nut'); hang.append(go, later);
    panel.append(el('h3', '', M.tieuDe), thumbs, loi, ten, note, hang); sheet.append(panel); box.append(sheet); mark();
    thumbs.children[pick]?.scrollIntoView({ inline: 'center', block: 'nearest' });
    async function send() {
      const t = ten.value.trim() || name || 'Bạn'; go.disabled = true; go.textContent = M.dangGui; note.textContent = M.luuY; note.classList.remove('bad');
      try {
        const blob = await nen(shots[pick].c), r = await anhGui(t, loi.value.trim(), blob); await anhTai(r.path, blob);
        anhCuaMinh.add({ id: r.id, chu: r.chu, path: r.path }); sheet.remove(); toast(M.xong, 5);
        rain?.them({ id: r.id, ten: t, loi: loi.value.trim(), path: r.path, src: URL.createObjectURL(blob), mine: true, tim: 0 });
      } catch (e) { note.textContent = e?.code === 'anh_nhieu' ? M.nhieu : M.loiMang; note.classList.add('bad'); go.disabled = false; go.textContent = M.gui; }
    }
  }
  return { mo };
}
