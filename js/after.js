import { Story, button, el } from './story.js';
import { HEN as C, LO_SUOI } from '../noi-dung.js';
import { field, panel, sendMail, popMail } from './postcard.js';
import { allLetters, myTree } from './cloud.js';
import { ending } from './ending.js';
import { MuaAnh, moiChiaSe, taiDs } from './mua-anh.js';
import { cayAnh } from './cay-anh.js';
import { locXoay } from './loc-xoay.js';
import { khungTuyet } from './khung-tuyet.js';
import { goiNhom } from './loi.js';
import { MUA_ANH, CHIA_WEB, VE_LAI } from '../noi-dung.js';
import { getLocal, setLocal, limits } from './keepsakes.js';

export class Journey extends Story {
  constructor(album) {
    super(album);
    this.key = 'wish:' + this.w.name.normalize('NFC').toLocaleLowerCase('vi');
    this.wish = getLocal(this.key);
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

  makeWish() {
    const form = panel(goiNhom(C.hoiUoc, this.w.name)), wish = field(C.uoc, limits.wish, true);
    wish.input.value = this.wish;
    wish.count();
    const row = el('div', 'post-actions');
    row.append(el('button', '', C.gap), button(C.sau, () => this.send(), 'later'));
    form.append(wish.group, row); khungTuyet(form, this.w.calm);
    form.onsubmit = async e => {
      e.preventDefault();
      const value = wish.input.value.trim();
      if (!value) { wish.input.focus(); return; }
      this.wish = value;
      const saved = setLocal(this.key, value);
      this.view = 'folded';
      form.inert = true;
      this.tabs.hidden = true;
      if (!this.w.calm) {
        const bounds = this.canvas.getBoundingClientRect();
        const dx = bounds.left + bounds.width * .15 - innerWidth / 2;
        const dy = bounds.top + bounds.height * .29 - innerHeight / 2;
        const star = el('i', 'flying-star');
        this.content.append(star);
        form.animate([{ transform: 'rotateX(0)' }, { transform: 'rotateX(80deg) scale(.12)', opacity: 0 }],
          { duration: 580, fill: 'forwards', easing: 'ease-in' });
        await star.animate([
          { opacity: 0, transform: 'scale(.2)' },
          { opacity: 1, transform: 'translateY(-26px) rotate(36deg)' },
          { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.32) rotate(145deg)' }
        ], { duration: 1200, delay: 300, fill: 'both', easing: 'ease-in-out' }).finished.catch(() => {});
        if (!form.isConnected) return;
      }
      this.tree(true);
      if (!saved) this.w.toast(C.tam);
    };
    this.present('wish', form);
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
    if (this.wish) {
      const star = button('', () => {
        note.hidden = !note.hidden;
        star.setAttribute('aria-expanded', String(!note.hidden));
      }, 'wish-star' + (arriving ? ' landing' : ''));
      const note = el('p', 'wish-note', this.wish);
      note.hidden = !arriving;
      star.setAttribute('aria-label', C.xem);
      star.setAttribute('aria-expanded', String(arriving));
      frame.append(star, note);
    }
    this.treeView.append(frame);
    if (arriving) this.treeView.append(button(C.tiep, () => this.send(), 'next-post'));
    this.mark(1);
  }
}
