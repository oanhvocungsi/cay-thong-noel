import { Story, button, el } from './story.js';
import { HEN as C, LO_SUOI } from '../noi-dung.js';
import { field, panel, sendMail, popMail } from './postcard.js';
import { allLetters, myTree } from './cloud.js';
import { ending } from './ending.js';
import { MuaAnh, moiChiaSe, taiDs } from './mua-anh.js';
import { cayAnh } from './cay-anh.js';
import { locXoay } from './loc-xoay.js';
import { khungTuyet } from './khung-tuyet.js';
import { splitNames } from './names.js';
import { SanUoc, MAU_SAO } from './gap-uoc.js';
import { goiNhom } from './loi.js';
import { MUA_ANH, CHIA_WEB, VE_LAI } from '../noi-dung.js';
import { getLocal, setLocal, limits } from './keepsakes.js';

export class Journey extends Story {
  constructor(album) {
    super(album);
    // Mỗi người một điều ước, nhớ theo tên từng người. Hai người trùng tên thì người sau thêm số
    this.uoc = splitNames(this.w.name).map((ten, i, all) => { const k = all.slice(0, i).filter(v => v === ten).length, key = 'wish:' + ten.normalize('NFC').toLocaleLowerCase('vi') + (k ? '#' + (k + 1) : ''); return { ten, key, loi: getLocal(key) }; });
    setLocal('xong', '1'); setLocal('ten', this.w.name); /* lần sau mở web vào thẳng cây thư */
    this.scroll = album.box.querySelector('.scroll');
    this.hint = album.box.querySelector('.more-below');
    this.dust = this.w.root.querySelector('.dust');
    this.image = el('canvas');
    this.painted = false;
    this.treeView = el('section', 'kept-tree');
    this.treeView.hidden = true;
    this.tabs = el('nav', 'return-tabs');
    this.tabs.append(
      button(C.anh, () => this.switchTo('photos')),
      button(C.cay, () => this.tree()),
      this.tabThu = button(C.laThu, () => this.moThu()),
      ...(this.tabCuoi = [button(VE_LAI.tabTreo, () => this.moCayTreo()), button(VE_LAI.tabKet, () => this.ketThuc())])
    );
    this.tabThu.hidden = true; this.tabCuoi.forEach(b => { b.hidden = true; }); // hai nút cuối chỉ hiện khi đã tới cảnh kết
    album.box.append(this.treeView, this.tabs);
    this.mark(0);
  }

  mark(i) {
    [...this.tabs.children].forEach((b, n) => b.setAttribute('aria-pressed', String(i === n)));
  }

  // Chạm hộp quà cuối dây ảnh: ảnh xoáy vào giữa, hiện ra đủ mọi tấm rồi bay lên treo thành cây thông, xong mới tới lò sưởi. Đã xem rồi, không có ảnh hoặc máy không vẽ được 3D thì vào thẳng
  async nhanQua() {
    const { shots } = this.w.photos, { box, cards } = this.album; if (this.xoay) return;
    if (this.fire || !shots.length || !document.createElement('canvas').getContext('webgl2')) return this.start();
    this.xoay = true; this.scroll.inert = true; this.hint.hidden = this.tabs.hidden = true; this.w.sound.rest(true);
    const den = await locXoay(cards.filter(f => !f.classList.contains('surprise')), box, this.w); if (!box.isConnected) return; this.dust.hidden = this.scroll.hidden = true; // cảnh dưới bị che kín, khỏi vẽ
    const tiep = () => { this.w.sound.rest(false); cards.forEach(f => { f.style.visibility = ''; }); this.start(); setTimeout(() => den.remove(), 1700); /* lò sưởi tối dần trong 1,5 giây, lúc đó mới gỡ lớp đen */ };
    if (!this.treoAnh(tiep)) tiep();
  }
  // Mở cảnh ảnh treo thành cây thông, bấm Tiếp tục thì gọi xong. Trả về false khi máy không vẽ được
  treoAnh(xong) {
    let show = null; try { show = cayAnh({ shots: this.w.photos.shots, name: this.w.name, sound: this.w.sound, calm: this.w.calm, xong: () => { show.remove(); xong(); } }); } catch (e) { console.warn('Bỏ qua cảnh treo ảnh lên cây:', e); }
    if (!show) return false; this.album.box.append(show); show.querySelector('h2').focus({ preventScroll: true }); return true;
  }
  // Các nút quay về từng phần ở cảnh kết. Cây ảnh mở đè lên rồi về đúng chỗ đang xem
  moThu() { this.switchTo('story'); this.showLetter(true); }
  moCayTreo() {
    const z = this.root.style, ve = () => { z.visibility = ''; if (this.view === 'end') this.w.sound.rest(false); }; z.visibility = 'hidden'; // cảnh phía dưới bị che kín, khỏi vẽ
    if (!this.treoAnh(ve)) { ve(); this.w.toast('Máy này chưa vẽ được cây ảnh.', 3); }
  }

  start() {
    if (!this.fire) {
      super.start();
      this.tabs.hidden = true;
      this.mark(-1);
      return;
    }
    this.switchTo('story');
    if (this.view === 'letter' || this.view === 'folded') this.showLetter(true);
    else if (this.view === 'mood') this.ask();
  }

  switchTo(page) {
    if (this.san && !this.san.vong) this.san.cv.hidden = page !== 'story'; // đang viết dở mà xem trang khác thì giấu mấy ngôi sao đi
    const album = page === 'photos', story = page === 'story';
    this.root.hidden = !story; this.root.classList.remove('toi');
    this.scroll.inert = this.scroll.hidden = !album;
    this.dust.hidden = !album;
    this.treeView.hidden = page !== 'tree';
    this.treeView.replaceChildren();
    this.hint.hidden = true;
    if (story) this.w.sound.byFire({ reading: !!this.letter });
    else this.w.sound.quiet(false);
    this.tabs.hidden = false;
    this.mark(album ? 0 : story && this.letter ? 2 : story ? -1 : 1);
    if (album) {
      this.album.checkHint();
      this.scroll.focus({ preventScroll: true });
    } else if (story) this.content.querySelector('h2')?.focus({ preventScroll: true });
  }

  ask() {
    this.tabs.hidden = false;
    super.ask();
  }

  decorate(signature) {
    signature.append(button(LO_SUOI.tiep, () => this.makeWish(), 'warm'));
  }

  read() {
    setLocal('read', '1');
    this.tabThu.hidden = false;
    this.mark(2);
  }

  present(view, form) {
    this.view = view;
    this.mark(-1);
    const wrap = el('div', 'post-wrap');
    wrap.append(form);
    this.content.replaceChildren(wrap);
    form.querySelector('h2').focus({ preventScroll: true });
  }

  // Chơi nhóm thì lần lượt từng người viết. Sao của người trước treo phía trên, người sau chỉ thấy tên chứ không thấy lời ước
  makeWish(i = 0) {
    const n = this.uoc.length, u = this.uoc[i], sau = this.uoc[i + 1]; if (!i) { this.san?.dung(); this.san = this.w.calm ? null : new SanUoc(this.album.box, n, this.w); this.moi = false; }
    const form = panel(n > 1 ? C.uocNhom.replace('{tên}', () => u.ten) : C.hoiUoc), wish = field(C.uoc, limits.wish, true);
    if (n > 1) { const luot = el('p', 'uoc-luot'); luot.append(...this.uoc.map((v, k) => { const b = el('b', k < i ? 'roi' : k === i ? 'nay' : '', v.ten); b.style.setProperty('--m', MAU_SAO[k % 3][1]); return b; })); form.append(luot, el('p', 'uoc-chuyen', sau ? C.uocChuyen.replace('{tên}', () => sau.ten) : C.uocCuoi)); }
    wish.input.value = u.loi; wish.count();
    const row = el('div', 'post-actions'), tiep = () => sau ? this.makeWish(i + 1) : this.xongUoc();
    row.append(el('button', '', C.gap), button(n > 1 && sau ? C.uocNhuong.replace('{tên}', () => sau.ten) : C.sau, tiep, 'later'));
    form.append(wish.group, row); khungTuyet(form, this.w.calm);
    form.onsubmit = async e => {
      e.preventDefault();
      const value = wish.input.value.trim();
      if (!value) { wish.input.focus(); return; }
      u.loi = value; this.moi = true; form.inert = true; wish.input.blur();
      if (!setLocal(u.key, value)) this.w.toast(C.tam);
      if (this.san) {
        const khung = form.getBoundingClientRect(); this.tabs.hidden = true; form.classList.add('gap-lai'); await Promise.race([document.fonts.load('24px "Patrick Hand"', value).catch(() => {}), new Promise(r => setTimeout(r, 500))]); // phông chưa về kịp thì dùng phông khác, không để màn hình trống
        await this.san.gapGiay(i, { ten: n > 1 ? u.ten : '', loi: value, khung, treo: n > 1 }); if (!form.isConnected) return; this.tabs.hidden = false;
      }
      tiep();
    };
    this.present('wish', form);
  }
  // Mọi người viết xong: các ngôi sao cùng bay lên cây. Không ai viết thì đi tiếp luôn
  async xongUoc() {
    if (!this.moi) { this.san?.dung(); this.san = null; return this.send(); }
    this.view = 'folded'; if (!this.san) return this.tree(true); const san = this.san, box = this.treeView; this.content.replaceChildren(); this.tabs.hidden = true;
    await san.bayLen(() => { this.tree(true); this.tabs.hidden = true; }, () => san.sao.map(s => { const b = box.querySelector(`[data-uoc="${s.i}"]`)?.getBoundingClientRect(); return b ? [b.left + b.width / 2, b.top + b.height / 2, b.width / 2] : [innerWidth / 2, innerHeight / 2]; }));
    this.san = null; this.tabs.hidden = false; box.classList.remove('cho-sao');
  }

  send() {
    this.switchTo('story');
    this.present('mail', sendMail(() => this.ketThuc()));
  }
  ketThuc() { // cảnh kết, nhạc vẫn chạy. Dưới lời chúc là hộp thư người khác gửi cho bạn
    const shots = this.w.photos.shots, list = taiDs(); let share = { mo: () => {} };
    const lai = this.daKet; this.daKet = true; this.root.hidden = false; this.switchTo('story'); this.w.sound.rest(false); this.tabs.hidden = true; this.tabCuoi.forEach((b, i) => { b.hidden = !i && !shots.length; });
    const end = ending(this.w.name, [...(shots.length ? [[MUA_ANH.nut, () => share.mo(), 'khoe']] : []), [CHIA_WEB.ket, () => this.w.chiaSe(), 'khoe'], ['🔄 Chơi lại', () => this.w.again?.(), 'khoe'],
      [VE_LAI.anh, () => { this.switchTo('photos'); this.scroll.scrollTop = 0; }, 've'], [VE_LAI.ten, () => this.tree(), 've'], ...(shots.length ? [[VE_LAI.treo, () => this.moCayTreo(), 've']] : []), ...(this.letter ? [[VE_LAI.thu, () => this.moThu(), 've']] : [])],
      { hat: (this.w.hat || 'santa').split(',')[0], calm: this.w.calm, mail: { load: allLetters, onReply: who => popMail({ to: who }), ma: myTree()?.ma } });
    // Mưa ảnh: ảnh người chơi trước rơi xuống lúc lời chúc hiện; nút Chia sẻ ảnh mở khung chọn ảnh của mình
    const rain = new MuaAnh(end, { calm: this.w.calm, toast: (t, s) => this.w.toast(t, s) });
    setTimeout(() => list.then(items => rain.start(items)), this.w.calm ? 0 : 5600);
    share = moiChiaSe(end, { shots, name: this.w.name, rain, toast: (t, s) => this.w.toast(t, s) });
    this.present('end', end); if (lai) end.dispatchEvent(new Event('pointerdown')); // quay lại từ phần khác thì chữ hiện luôn, khỏi chờ rơi lại
  }

  tree(arriving = false) {
    this.switchTo('tree');
    const frame = el('div', 'kept-frame'), image = this.image;
    image.setAttribute('role', 'img');
    image.setAttribute('aria-label', C.cay + ' · ' + this.w.name);
    const paint = bitmap => {
      this.painted = true;
      image.width = bitmap.width; image.height = bitmap.height;
      image.getContext('2d').drawImage(bitmap, 0, 0);
    };
    if (!this.painted && this.album.tree) paint(this.album.tree);
    else if (!this.painted) this.w.card().then(async blob => {
      if (!frame.isConnected) return;
      const bitmap = await createImageBitmap(blob);
      paint(bitmap); bitmap.close();
    }).catch(() => this.switchTo('photos'));
    frame.append(image);
    const co = this.uoc.map((u, i) => ({ ...u, i })).filter(u => u.loi), nhieu = this.uoc.length > 1; this.treeView.classList.toggle('cho-sao', !!(arriving && this.san)); // sao còn đang bay tới thì chưa hiện sao thật
    if (co.length) {
      const note = el('p', 'wish-note'), doc = u => { note.replaceChildren(...(nhieu ? [el('b', '', C.uocCua.replace('{tên}', () => u.ten))] : []), u.loi); };
      const stars = co.map(u => {
        const star = button('', () => { const mo = star.getAttribute('aria-expanded') === 'true'; stars.forEach(b => b.setAttribute('aria-expanded', String(b === star && !mo))); note.hidden = mo; if (!mo) doc(u); }, 'wish-star' + (nhieu ? ' nhom' : ''));
        const [sang, giua, toi] = MAU_SAO[nhieu ? u.i % 3 : 0]; star.style.cssText = `--s:${sang};--g:${giua};--t:${toi}` + (nhieu ? `;left:${50 + (u.i - (this.uoc.length - 1) / 2) * 30}%` : ''); star.dataset.uoc = u.i;
        star.setAttribute('aria-label', nhieu ? C.uocCua.replace('{tên}', () => u.ten) : C.xem); star.setAttribute('aria-expanded', String(arriving && !nhieu)); if (nhieu) star.append(el('span', '', u.ten)); return star;
      });
      if (nhieu) note.textContent = C.uocCham; else doc(co[0]); note.hidden = !arriving; frame.append(...stars, note);
    }
    this.treeView.append(frame);
    if (arriving) this.treeView.append(button(C.tiep, () => this.send(), 'next-post'));
    this.mark(1);
  }
}
