// Cây thư: cả làng hiện ra (ở màn mở lại hoặc cảnh kết), khung hình đẩy lại gần cây thông, thư treo trên cây lắc lắc và sáng lên.
// Thư người thật có dấu đỏ, thư người tuyết có dấu xanh, lá chưa tới ngày thì niêm phong kèm thẻ ngày
import { CAY_THU as C, NGUOI_TUYET, CAY_TOI, GUI_THU } from '../noi-dung.js';
import { el, button } from './story.js';
import { nghe, inbox } from './cloud.js';
import { ngheGiong } from './music.js';
import { snowLetters } from './loi.js';
import { drawFolk } from './snowfolk.js';

const SPOTS = 14;
const fill = (s, o) => s.replace(/\{(tên|số|ngày)\}/g, (_, k) => o[k] ?? '');

// Gửi link viết thư theo mã cây: máy có nút chia sẻ thì mở, không thì sao chép
export async function shareCode(ma, say) {
  const url = location.origin + location.pathname + '#gui=' + ma, copy = () => navigator.clipboard.writeText(url).then(() => say(GUI_THU.daChep), () => say(url));
  if (!navigator.share) return copy();
  try { await navigator.share({ text: CAY_TOI.dang, url }); } catch (e) { if (e.name !== 'AbortError') copy(); }
}

export class Mailbox {
  constructor(intro, root, calm) { Object.assign(this, { intro, root, calm }); }
  get isOpen() { return !!this.box; }

  // letters: thư người thật; snow: có kèm thư người tuyết không; failed: mạng lỗi
  // start: chữ trên nút dưới cùng. empty: câu nhắc khi chưa có thư người thật. share: nút gửi mã cây cho bạn bè
  open({ name, letters, snow = true, failed = false, onStart, onReply, start = C.batDau, empty, share, shareLabel }) {
    this.close();
    const seen = inbox.seen(), real = letters.map(l => ({ ...l, fresh: !seen.has(l.id) }));
    const sn = snow ? snowLetters() : [];
    // Thư mới lên trước, rồi thư đã đọc, thư người tuyết đã mở, cuối cùng là lá còn khóa
    this.list = [...real.filter(l => l.fresh), ...real.filter(l => !l.fresh), ...sn.filter(l => !l.locked).reverse(), ...sn.filter(l => l.locked)];
    Object.assign(this, { name, onStart, onReply });
    const fresh = real.filter(l => l.fresh).length, readable = this.list.filter(l => !l.locked).length;
    const box = (this.box = el('section', 'mailtree'));
    box.setAttribute('aria-label', fill(C.khong, { tên: name }));
    const head = el('h2', 'mt-title', fresh && real.length > fresh ? fill(C.moi, { số: fresh }) : readable ? fill(C.co, { số: readable }) : fill(C.khong, { tên: name }));
    head.tabIndex = -1;
    const hang = el('div', 'mt-hang'), foot = el('div', 'mt-foot');
    foot.append(button(start, () => { this.close(); onStart(); }, 'mt-start'));
    if (share) foot.prepend(button(shareLabel, share, 'warm'));
    if (empty && !real.length) foot.prepend(el('p', 'mt-note', empty));
    if (failed) foot.prepend(el('p', 'mt-note', C.mang));
    box.append(head, hang, foot);
    this.root.append(box);
    this.hang = hang;
    this.place();
    this.onResize = () => this.place();
    addEventListener('resize', this.onResize);
    head.focus({ preventScroll: true });
  }

  // Kéo khung hình lại gần cây thông rồi rải phong bì lên tán cây
  place() {
    if (!this.box) return; if (!this.intro.village && this.intro.w) this.intro.prepare(); /* làng chưa vẽ lại sau khi đổi cỡ màn hình */
    const v = this.intro.village?.big; if (!v) return;
    const W = innerWidth, H = innerHeight, z = Math.max(1, Math.min(2.6, H * 0.56 / v.s)), ox = v.cx, oy = v.by - v.s * 0.55;
    const intro = this.root; intro.classList.add('mt-zoom'); intro.style.setProperty('--mt-o', `${ox}px ${oy}px`); intro.style.setProperty('--mt-z', z);
    const at = (x, y) => [ox + (x - ox) * z, oy + (y - oy) * z], size = Math.max(38, Math.min(64, v.s * z * 0.11));
    const shown = this.list.slice(0, SPOTS), more = this.list.length - shown.length;
    this.hang.replaceChildren(...shown.map((l, i) => {
      const n = shown.length, k = 0.2 + 0.72 * (i + 0.5) / n, q = (i % 2 ? 1 : -1) * (0.3 + 0.5 * ((i * 0.618) % 1)), [X, Y] = at(v.cx + q * v.s * 0.3 * k, v.by - v.s + k * v.s);
      const last = more > 0 && i === n - 1, b = button(last ? '+' + (more + 1) : '', () => this.read(i), `env${l.snow != null ? ' snow' : ''}${l.fresh ? ' new' : ''}${l.locked ? ' locked' : ''}`);
      b.style.cssText = `left:${X}px;top:${Y}px;--w:${size}px;--d:${(i * 0.11).toFixed(2)}s;--r:${(q * 9).toFixed(1)}deg`;
      b.setAttribute('aria-label', l.locked ? fill(C.khoa, { ngày: l.day }) : `Thư của ${l.from}`);
      b.append(el('span', 'seal'));
      if (l.locked) b.append(el('small', '', l.day));
      return b;
    }));
  }

  read(i) {
    const l = this.list[i];
    if (l.locked) { this.toast(fill(C.khoa, { ngày: l.day })); return; }
    if (l.id) { inbox.markSeen([l.id]); l.fresh = false; this.hang.children[i]?.classList.remove('new'); }
    this.reader?.remove();
    const wrap = (this.reader = el('div', 'mt-read')), page = el('article', 'page-letter mt-page');
    page.setAttribute('role', 'dialog'); page.setAttribute('aria-modal', 'true');
    if (l.snow != null) { // hình đúng người tuyết đã ký
      const c = document.createElement('canvas'); c.width = 220; c.height = 230; c.className = 'mt-folk'; c.setAttribute('aria-hidden', 'true');
      const id = Math.max(0, NGUOI_TUYET.findIndex(([n]) => n === l.from)); drawFolk(c.getContext('2d'), id, 110, 218, 190, { arms: [0.6, 1.5] }); page.append(c);
    } else if (l.to) page.append(el('p', 'mt-to', 'Gửi ' + l.to));
    const heading = el('h2', '', l.snow != null ? l.from + ' gửi bạn' : l.from); heading.tabIndex = -1;
    page.append(heading, el('p', 'mt-msg', l.message));
    const row = el('div', 'mt-row');
    if (l.audio) { let player; row.append(button('🎙️ ' + C.nghe, () => { player ||= ngheGiong(new Audio(nghe(l.audio))); player.currentTime = 0; player.play().catch(() => this.toast(C.mang)); }, 'warm')); this.stopAudio = () => player?.pause(); }
    const next = this.list.findIndex((x, k) => k > i && !x.locked);
    if (next > 0) row.append(button(C.tiep + ' ›', () => this.read(next)));
    if (l.snow == null && this.onReply) row.append(button(fill(C.vietLai, { tên: l.from }), () => { this.shut(); this.onReply(l.from); }, 'later'));
    row.append(button(C.dong, () => this.shut(), 'later'));
    page.append(row); wrap.append(page); wrap.onclick = e => { if (e.target === wrap) this.shut(); };
    wrap.onkeydown = e => { if (e.key === 'Escape') this.shut(); };
    this.box.append(wrap); heading.focus({ preventScroll: true });
  }
  shut() { this.stopAudio?.(); this.stopAudio = null; this.reader?.remove(); this.reader = null; this.box?.querySelector('.mt-title')?.focus({ preventScroll: true }); }
  toast(s) { const t = el('p', 'mt-toast', s); t.setAttribute('role', 'status'); this.box?.append(t); setTimeout(() => t.remove(), 2600); }
  close() {
    this.shut(); this.box?.remove(); this.box = null;
    this.root.classList.remove('mt-zoom'); if (this.onResize) removeEventListener('resize', this.onResize);
  }
}
