import { LO_SUOI as COPY, THU } from '../noi-dung.js';
import { Hearth } from './hearth.js';

export function el(tag, cls = '', text = '') {
  const node = document.createElement(tag);
  node.className = cls;
  node.textContent = text;
  return node;
}

export function button(text, click, cls = '') {
  const b = el('button', cls, text);
  b.type = 'button';
  b.onclick = click;
  return b;
}

export function envelope() {
  const cover = el('div', 'envelope');
  cover.setAttribute('aria-hidden', 'true');
  cover.append(el('i'), el('b'), el('span'));
  return cover;
}

// Đồng hồ của cảnh chỉ chạy khi người xem đang mở trang.
export class Story {
  constructor(album) {
    this.album = album;
    this.w = album.w;
    this.root = el('section', 'fireside');
    this.root.hidden = true;
    this.canvas = el('canvas', 'hearth');
    this.canvas.setAttribute('aria-hidden', 'true');
    this.content = el('div', 'reading');
    this.root.append(this.canvas, this.content);
    album.box.append(this.root);
  }

  start() {
    if (!this.root.hidden) return;
    this.w.sound.quiet(true);
    this.album.box.querySelector('.scroll').inert = true;
    this.album.box.querySelector('.more-below').hidden = true;
    this.root.hidden = false;
    this.root.tabIndex = -1;
    this.root.focus({ preventScroll: true });
    document.querySelector('#tune').hidden = true;
    this.time = 0;
    this.nextCrackle = 0;
    this.view = 'fade';
    document.fonts.load('24px "Patrick Hand"', 'Để yêu thương').catch(() => {});
    this.fire = new Hearth(this.canvas, this.album.best?.c, this.w.calm);
  }

  update(dt) {
    if (this.root.hidden) return false;
    this.time += dt;
    // 1,5 giây tối dần, 2,4 giây tĩnh lặng, sau đó mới có lửa.
    if (this.view === 'fade') {
      const alpha = Math.min(1, this.time / 1.5);
      this.root.style.opacity = alpha;
      if (alpha === 1) {
        this.w.root.querySelector('.dust').hidden = true;
        this.album.box.querySelector('.scroll').hidden = true;
        this.soundBar = document.querySelector('#sound');
        this.wasHidden = this.soundBar.hidden;
        this.soundBar.hidden = true;
        const music = this.w.sound;
        if (music.ctx) {
          music.bus.gain.cancelScheduledValues(music.ctx.currentTime);
          music.bus.gain.setValueAtTime(0, music.ctx.currentTime);
        }
        this.view = 'dark';
      }
      return true;
    }
    const age = this.time - 3.9;
    if (age < 0) return true;
    if (this.view === 'dark') {
      this.soundBar.hidden = this.wasHidden;
      this.root.classList.add('lit');
      this.view = 'flame';
    }
    this.fire.draw(age);
    if (this.time >= this.nextCrackle) this.crackle();
    if (this.view === 'flame' && age > 3.45) this.ask();
    if (this.view === 'envelope' && this.time >= this.openAt) this.showLetter();
    if (this.view === 'writing') this.write(this.time - this.writeAt);
    return true;
  }

  crackle() {
    this.nextCrackle = this.time + .24 + Math.random() * .58;
    const m = this.w.sound;
    if (!m.ctx || m.muted) return;
    const t = m.ctx.currentTime;
    m.noise(t, .39, 320, .095, m.master);
    for (let i = 0; i < 3; i++) {
      m.noise(t + Math.random() * .17, .025 + .085 * Math.random(),
        900 + 3300 * Math.random(), .035 + Math.random() * .08, m.master);
    }
  }

  ask() {
    this.view = 'mood';
    const panel = el('div', 'moods'), choices = el('div', 'mood-choices');
    const title = el('h2', '', COPY.hoi);
    choices.append(...THU.map(letter => button(letter.mood, () => {
      this.letter = letter;
      this.view = 'envelope';
      this.openAt = this.time + (this.w.calm ? .05 : 1.8);
      this.content.replaceChildren(envelope());
      this.root.focus({ preventScroll: true });
    })));
    title.tabIndex = -1;
    panel.append(title, choices);
    this.content.replaceChildren(panel);
    title.focus({ preventScroll: true });
  }

  showLetter(instant = false) {
    const paper = el('article', 'page-letter'), prose = el('p'), verse = el('p','verse');
    const signature = el('div', 'signature'), seals = el('div', 'wax');
    const hint = el('p', 'riddle', COPY.goiY);
    hint.hidden = true;
    const finish = button(COPY.xem, () => this.write(Infinity), 'finish-letter');
    for (const [icon, label] of [['moon', COPY.trang], ['compass', COPY.laBan]]) {
      const seal = button('', () => {
        hint.hidden = !hint.hidden;
        for (const b of seals.children) b.setAttribute('aria-expanded', String(!hint.hidden));
        if (!hint.hidden) hint.scrollIntoView({ block: 'nearest' });
      }, 'seal ' + icon);
      seal.setAttribute('aria-label', label);
      seal.setAttribute('aria-expanded', 'false');
      seals.append(seal);
    }
    signature.append(el('p', '', COPY.ky), seals, hint);
    this.decorate?.(signature);
    signature.hidden = true;
    paper.append(prose, verse, finish, signature);
    const scroll = el('div', 'letter-scroll');
    scroll.tabIndex = 0;
    scroll.append(paper);
    this.content.replaceChildren(scroll);
    this.view = 'writing';
    this.writeAt = this.time;
    const text = this.letter.text.replace('{tên}', () => this.w.name);
    const count = text.length + this.letter.poem.length;
    let last = -1;
    this.write = elapsed => {
      const n = Math.min(count, Math.floor(elapsed * 36));
      if (n === last) return;
      if (last < text.length) prose.textContent = text.slice(0, n);
      if (n > text.length) verse.textContent = this.letter.poem.slice(0, n - text.length);
      last = n;
      if (n === count) {
        const focus = document.activeElement === finish;
        finish.remove(); paper.onclick = null;
        signature.hidden = false;
        this.view = 'letter';
        this.read?.();
        if (focus) scroll.focus({ preventScroll: true });
      }
    };
    paper.onclick = () => this.write(Infinity);
    this.write(this.w.calm || instant ? Infinity : 0);
    scroll.focus({ preventScroll: true });
  }

  stop() {
    if (this.view === 'dark') this.soundBar.hidden = this.wasHidden;
    this.w.sound.quiet(false);
    document.querySelector('#tune').hidden = this.w.sound.list.length < 2;
    this.root.remove();
    this.fire = this.write = null;
  }
}
