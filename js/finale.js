// Kết thúc: dây đèn chạy chéo ziczac từ góc trái xuống, treo các ảnh đã chụp, người tuyết ngồi trên dây
import { drawFolk } from './snowfolk.js';
import { Village } from './village.js';
import { notesFor } from './notes.js';
import { Journey } from './after.js';
import { moSan } from './loc-xoay.js';
import { basket } from './basket.js';
import { score } from './people.js';
import { inDai } from './dai-anh.js';
import { goiNhom } from './loi.js';
import { cl, dot } from './shapes.js';
import { LOI_CHUC, DAY_ANH } from '../noi-dung.js';

const LIGHT = ['#ffce70', '#ff7882', '#96e2b4', '#ffb0d6', '#9ccfff'], PIN = ['#ffd27a', '#ff5b63', '#7fd6b4', '#b98aff'];
const line = '<path d="M50 0v46" stroke="#f3cf9a" stroke-width="3"/>', TOY = [ // đồ treo xen giữa các ảnh
  `<svg viewBox="0 0 100 150">${line}<path d="M50 44l14 29 32 5-23 22 5 32-28-15-28 15 5-32-23-22 32-5z" fill="#ffd24a" stroke="#fff3c4" stroke-width="4" stroke-linejoin="round"/></svg>`,
  `<svg viewBox="0 0 100 150">${line}<rect x="42" y="42" width="16" height="12" rx="3" fill="#ffd27a"/><circle cx="50" cy="92" r="39" fill="#e2343f"/><path d="M13 82q37 18 74 0M15 106q35 16 70 0" stroke="#ffe6a3" stroke-width="5" fill="none"/><ellipse cx="36" cy="74" rx="9" ry="13" fill="#fff" opacity=".5" transform="rotate(28 36 74)"/></svg>`,
  `<svg viewBox="0 0 100 150">${line}<path d="M50 132C2 100 6 54 32 54q13 0 18 14 5-14 18-14c26 0 30 46-18 78z" fill="#ff6f9c" stroke="#ffd0e0" stroke-width="4"/></svg>`,
  `<svg viewBox="0 0 100 150">${line}<path d="M18 72h64v58H18z" fill="#2fae93"/><path d="M12 58h76v20H12z" fill="#45c9ad"/><path d="M43 58h14v72H43z" fill="#fff1cf"/><path d="M50 58c-26 2-26-22-11-20 8 1 11 12 11 20 0-8 3-19 11-20 15-2 15 22-11 20z" fill="none" stroke="#fff1cf" stroke-width="6"/></svg>`
];
const CROWN = '<svg class="king" viewBox="0 0 120 80" aria-hidden="true"><path d="M10 70L4 20l28 22L60 4l28 38 28-22-6 50z" fill="#ffc83a" stroke="#fff3c4" stroke-width="5" stroke-linejoin="round"/><circle cx="60" cy="52" r="8" fill="#e2343f"/><circle cx="32" cy="56" r="5" fill="#5fd0ff"/><circle cx="88" cy="56" r="5" fill="#5fd0ff"/></svg>';
const today = () => { const d = new Date(); return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`; };
const still = (id, opt) => { const c = document.createElement('canvas'); c.width = 260; c.height = 280; drawFolk(c.getContext('2d'), id, 130, 262, 220, opt); return c; };
export class Finale {
  constructor(world) { this.w = world; this.cards = []; }
  stop() {
    this.story?.stop();
    this.tree?.close?.();
    this.story = this.box = this.tree = this.best = this.checkHint = null;
    this.cards = [];
    this.shots = [];
  }
  async open(box) {
    const { w } = this; this.box = box; this.notes = notesFor(w.stats); box.innerHTML = '<canvas class="town" aria-hidden="true"></canvas><div class="scroll" tabindex="0"><header><h2></h2><p></p></header><div class="ropes"></div><footer></footer></div>';
    box.querySelector('h2').textContent = `Giáng sinh của ${w.name}`; box.querySelector('header p').textContent = LOI_CHUC; this.cards = [];
    this.shots = w.photos.shots.slice(0, 8);
    const { shots } = this;
    const add = (node, label, cls = '', big = null) => { const f = document.createElement('figure'); f.className = `hang ${cls}`; f.innerHTML = '<s></s>'; const k = document.createElement('figcaption'); k.textContent = label; f.append(node, k); if (big) { f.tabIndex = 0; f.setAttribute('role', 'button'); f.setAttribute('aria-label', `Phóng to ảnh: ${label}`); f.onclick = big; f.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); big(); } }; } f.ratio = node.width && node.height ? node.width / node.height : 0.75; this.cards.push(f); return f; };
    const copy = c => { const n = document.createElement('canvas'); n.width = c.width; n.height = c.height; n.getContext('2d').drawImage(c, 0, 0); return n; }, zoom = c => c.toBlob(b => b && w.big(b), 'image/jpeg', 0.92);
    this.best = shots.reduce((a, s) => !a || s.smile > a.smile ? s : a, null); box.querySelector('header p').innerHTML = this.best ? `${goiNhom('Điều vô giá tôi đã lấy của bạn', w.name)}: <b>nụ cười này, ${score(this.best.smile)}% tươi</b>` : LOI_CHUC;
    shots.forEach(s => { const f = add(copy(s.c), s.label, s === this.best ? 'best' : '', () => zoom(s.c)), e = document.createElement('em'); e.textContent = `${score(s.smile)}% tươi`; f.append(e); if (s === this.best) f.insertAdjacentHTML('beforeend', CROWN); });
    const tree = document.createElement('canvas');
    tree.width = 540; tree.height = 720;
    const treeFrame = add(tree, DAY_ANH.cay, '', () => zoom(tree));
    this.notes.forEach((note, i) => {
      const icon = document.createElement('span');
      icon.textContent = note.split(' ')[0];
      const card = add(icon, note.slice(icon.textContent.length + 1), 'memo');
      card.style.backgroundColor = ['#fff1a6', '#ffc9cd', '#bcebdc'][i];
    });
    const surprise = add(basket(), DAY_ANH.nhan, 'surprise', () => this.story.nhanQua());
    surprise.setAttribute('aria-label', DAY_ANH.nhan);
    const scroll = box.querySelector('.scroll'), hint = document.createElement('button');
    hint.className = 'more-below'; hint.type = 'button'; hint.textContent = DAY_ANH.cuon + ' ↓';
    hint.onclick = () => scroll.scrollBy({ top: scroll.clientHeight * .79, behavior: w.calm ? 'instant' : 'smooth' });
    box.append(hint);
    this.checkHint = () => {
      hint.hidden = scroll.inert || scroll.scrollTop + scroll.clientHeight >= scroll.scrollHeight - 34;
    };
    scroll.onscroll = this.checkHint;
    const foot = box.querySelector('footer'), b = (text, f, cls = '') => { const k = document.createElement('button'); k.type = 'button'; k.textContent = text; k.className = cls; k.onclick = f; foot.append(k); return k; };
    const save = b('Lưu ảnh kỷ niệm', async () => { save.disabled = true; try { await w.save(await this.poster(), w.name); } catch (e) { console.warn(e); w.toast('Chưa tạo được ảnh. Bạn chụp màn hình giúp mình nhé.'); } save.disabled = false; }); if (shots.length > 1) b(DAY_ANH.dai, () => inDai({ box, shots: shots.slice(0, 4), name: w.name, sound: w.sound, calm: w.calm, luu: blob => w.save(blob, w.name, 'dai-anh') }), 'hong'); b('Chia sẻ', () => document.querySelector('#share').click(), 'quiet'); b('Chơi lại', () => w.again(), 'quiet');
    this.story = new Journey(this); if (shots.length && !w.calm) setTimeout(() => { if (this.box === box) moSan(); }, 1200);
    this.layout();
    try {
      const bitmap = await createImageBitmap(await w.card());
      if (this.box !== box) { bitmap.close(); return; }
      this.tree = bitmap;
      tree.getContext('2d').drawImage(bitmap, 0, bitmap.height * .11, bitmap.width, bitmap.width * 4/3, 0, 0, 540, 720);
    } catch {
      if (this.box !== box) return;
      this.cards = this.cards.filter(f => f !== treeFrame);
      this.layout();
    }
  }
  // Mỗi hàng là một đoạn dây chéo, hết hàng thì dây vòng ra ngoài mép rồi quay lại. Ảnh chia đều theo bề ngang nên không che nhau
  layout() {
    const { box } = this; if (!box) return; const W = box.clientWidth, H = innerHeight, d = Math.min(1.5, devicePixelRatio || 1), town = box.querySelector('.town'), ropes = box.querySelector('.ropes'); town.width = W * d; town.height = H * d; const x = town.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); new Village(W, H, d).draw(x, 1, 1); x.fillStyle = 'rgba(46, 20, 66, .34)'; x.fillRect(0, 0, W, H);
    const side = W < 640 ? 9 : 36, gap = W < 640 ? 18 : 32;
    const base = Math.min(218, Math.floor((W - side * 2 - gap * 3) / 2), Math.max(148, H * .29));
    const sized = this.cards.map(f => {
      const last = f === this.cards.at(-1), memo = f.classList.contains('memo');
      const w = last ? Math.min(base * 1.85, W - 56) : base;
      const h = memo ? Math.max(236, base) : w / f.ratio + 65;
      return { f, w, h };
    });
    // Giữ một hàng riêng cho món quà. Ảnh ngang không làm lệch các hàng dọc.
    const gift = sized.pop(), rows = [];
    const columns = Math.max(1, Math.floor((W - side * 2 - gap) / (base + gap)));
    while (sized.length) rows.push(sized.splice(0, columns));
    rows.push([gift]);
    const drop = Math.min(84, W * 0.075), hang = [], toys = [], lights = []; let y = 22, path = '', n = 0;
    rows.forEach((row, k) => {
      const back = k % 2, tall = Math.max(...row.map(c => c.h)), at = u => [back ? W * (1 - u) : W * u, y + drop * u + Math.sin(Math.PI * u) * 20], free = W - side * 2 - row.reduce((s, c) => s + c.w, 0), space = free / (row.length + 1); let p = side + space; const spots = [p - space / 2];
      for (let i = 0; i <= 18; i++) { const [a, b] = at(i / 18); path += `${k || i ? 'L' : 'M'}${a.toFixed(1)} ${b.toFixed(1)}`; } for (const c of row) { const [a, b] = at((p + c.w / 2) / W); hang.push({ ...c, a, b }); p += c.w; spots.push(p + space / 2); p += space; }
      for (let i = 1; i < Math.round(W / 92); i++) lights.push(at(i / Math.round(W / 92))); spots.filter(() => space > 50).slice(k ? 0 : 1).forEach((s, i) => toys.push([...at(s / W), space, space > 70 && i % 2])); const end = at(1), next = y + drop + tall + 50; if (k < rows.length - 1) path += `C${back ? -90 : W + 90} ${end[1] + 10} ${back ? -90 : W + 90} ${next - 20} ${end[0]} ${next}`; y = next; n += row.length;
    });
    const all = y + 10; ropes.style.height = `${all}px`; ropes.innerHTML = `<svg width="${W}" height="${all}" aria-hidden="true"><path class="rope" d="${path}" pathLength="1"/>${lights.map(([a, b], i) => `<g style="--i:${i % 9}"><circle cx="${a.toFixed(1)}" cy="${(b + 8).toFixed(1)}" r="17" fill="${LIGHT[i % 5]}" opacity=".34"/><circle cx="${a.toFixed(1)}" cy="${(b + 8).toFixed(1)}" r="7.500" fill="${LIGHT[i % 5]}"/></g>`).join('')}</svg>`;
    hang.forEach(({ f, w, a, b }, i) => { const z = f.style; z.left = `${a}px`; z.zIndex = 1; z.top = `${b}px`; z.width = `${w}px`; z.setProperty('--a', `${[-2.5, 2, -1.5, 2.5, -2, 1.5][i % 6]}deg`); z.setProperty('--d', `${(i * 0.16).toFixed(2)}s`); z.setProperty('--pin', PIN[i % 4]); ropes.append(f); });
    toys.forEach(([a, b, room, hung], i) => { const s = Math.max(W < 640 ? 38 : 50, Math.min(88, room * 0.6)); let c; if (hung) { c = document.createElement('i'); c.innerHTML = TOY[i % TOY.length]; c.className = 'toyhang'; c.style.top = `${b}px`; } else { c = still((i * 5 + 4) % 12, { arms: [0.6, 1.6], turn: (i % 4 ? -1 : 1) * 0.08 }); c.className = 'sit'; c.style.top = `${b + 5}px`; } c.style.left = `${a}px`; c.style.width = `${s}px`; c.style.setProperty('--d', `${i * 0.35}s`); ropes.append(c); });
    this.checkHint();
  }
  update(dt, t) { // tuyết rơi nhẹ trước phố
    if (this.story?.update(dt) || this.story?.dust.hidden) return;
    const { x, W, H, flakes, calm } = this.w; x.clearRect(0, 0, W, H); for (const f of flakes) { if (!calm) f.y += f.v * dt * 1.6; if (f.y > 1.03) { f.y = -0.03; f.x = Math.random(); } dot(x, f.x * W + Math.sin(t * 0.6 + f.p) * 14, f.y * H, f.r * 1.1, [255, 250, 255], 0.5); }
  }
  // Ảnh dọc 1080x1920 để đăng story: bốn ảnh, cây tên và ghi chú
  async poster() {
    const W = 1080, H = 1920, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), v = new Village(360, 640, 3); x.save(); x.scale(3, 3); v.draw(x, 1, 1); x.restore(); x.fillStyle = 'rgba(46, 20, 66, .42)'; x.fillRect(0, 0, W, H); await document.fonts.load('60px "Cherry Bomb One"', 'Ệ'); x.textAlign = 'center'; x.fillStyle = '#fff6f2';
    const text = (s, y, size, max = W - 120, color = '#fff6f2') => { let z = size; do { x.font = `${z}px "Cherry Bomb One", sans-serif`; z -= 2; } while (x.measureText(s).width > max && z > 20); x.fillStyle = color; x.shadowColor = 'rgba(40, 10, 50, .7)'; x.shadowBlur = 18; x.fillText(s, W / 2, y); x.shadowBlur = 0; }; text(`Giáng sinh của ${this.w.name}`, 130, 84);
    x.globalAlpha = 1; const all = this.w.photos.shots, pics = [...all.slice(0, 4), ...all.slice(4)], four = pics.length > 4 ? [...new Set([this.best, all[1], ...all.slice(-1), ...all])].slice(0, 4).sort((a, b) => all.indexOf(a) - all.indexOf(b)) : pics.slice(0, 4), list = four.map(s => [s.c, s === this.best ? `Tươi nhất: ${score(s.smile)}%` : s.label]); if (list.length < 4 && this.tree) { const q = document.createElement('canvas'); q.width = 540; q.height = 720; q.getContext('2d').drawImage(this.tree, 0, this.tree.height * 0.11, this.tree.width, this.tree.width * 4 / 3, 0, 0, 540, 720); list.push([q, 'Cây thông tên bạn']); }
    const spot = [[290, 250], [790, 330], [790, 1000], [290, 1080]], ropeY = (a, b, u) => a + (b - a) * u + Math.sin(Math.PI * u) * 46; x.lineCap = 'round'; for (const [y0, y1, dir] of [[190, 330, 1], [330 + 620, 1080, -1]]) { x.strokeStyle = '#f3cf9a'; x.lineWidth = 7; x.beginPath(); for (let i = 0; i <= 30; i++) { const u = i / 30; x.lineTo(dir > 0 ? u * W : W - u * W, ropeY(y0, y1, u)); } x.stroke(); for (let i = 1; i < 15; i++) { const u = i / 15, X = dir > 0 ? u * W : W - u * W, Y = ropeY(y0, y1, u) + 16; dot(x, X, Y, 44, [255, 214, 130], 0.4); x.fillStyle = LIGHT[i % 5]; x.beginPath(); x.arc(X, Y, 11, 0, 7); x.fill(); } }
    list.forEach(([p, label], i) => { const [X, Y] = spot[i], a = [-0.05, 0.045, -0.04, 0.05][i]; x.globalAlpha = 1; x.save(); x.translate(X, Y + 20); x.rotate(a); x.shadowColor = 'rgba(30, 6, 40, .55)'; x.shadowBlur = 30; x.shadowOffsetY = 12; x.fillStyle = '#fffdf8'; x.fillRect(-212, 0, 424, 620); x.shadowColor = 'transparent'; { const z = Math.max(388 / p.width, 517 / p.height), sw = 388 / z, sh = 517 / z; x.drawImage(p, (p.width - sw) / 2, (p.height - sh) / 2, sw, sh, -194, 18, 388, 517); } x.fillStyle = '#4a2340'; let z = 38; do { x.font = `700 ${z}px "Baloo 2", sans-serif`; z -= 2; } while (x.measureText(label).width > 384 && z > 18); x.fillText(label, 0, 588); x.fillStyle = PIN[i]; x.fillRect(-13, -30, 26, 62); x.restore(); });
    const words = this.notes[0].split(' ');
    const half = Math.ceil(words.length / 2);
    const rows = this.notes[0].length > 36 ? [words.slice(0, half), words.slice(half)] : [words];
    rows.forEach((row, i) => text(row.join(' '), 1814 + (i + 1 - rows.length) * 51, 43, W - 110, '#ffe793'));
    text(`${LOI_CHUC}  ${today()}`, 1876, 40); return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('Không tạo được ảnh')), 'image/png'));
  }
}
