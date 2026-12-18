// Kết thúc: dây đèn chạy chéo ziczac từ góc trái xuống, treo các ảnh đã chụp, người tuyết ngồi trên dây
import { drawFolk } from './snowfolk.js';
import { Village } from './village.js';
import { profile } from './profile.js';
import { cl, dot } from './shapes.js';
import { LOI_CHUC, NGUOI_TUYET } from '../noi-dung.js';

const LIGHT = ['#ffce70', '#ff7882', '#96e2b4', '#ffb0d6', '#9ccfff'], PIN = ['#ffd27a', '#ff5b63', '#7fd6b4', '#b98aff'];
const today = () => { const d = new Date(); return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`; };
const still = (id, opt) => { const c = document.createElement('canvas'); c.width = 260; c.height = 280; drawFolk(c.getContext('2d'), id, 130, 262, 220, opt); return c; };
export class Finale {
  constructor(world) { this.w = world; this.cards = []; }
  stop() { this.cards = []; this.box = null; this.tree = null; }
  async open(box) {
    const { w } = this; this.box = box; this.who = profile(w.stats); box.innerHTML = '<canvas class="town" aria-hidden="true"></canvas><div class="scroll" tabindex="0"><header><h2></h2><p></p></header><div class="ropes"></div><footer></footer></div>';
    box.querySelector('h2').textContent = `Giáng sinh của ${w.name}`; box.querySelector('header p').textContent = LOI_CHUC; this.cards = [];
    const shots = w.photos.shots.slice(0, 8), add = (node, label, cls = '', big = null) => { const f = document.createElement('figure'); f.className = `hang ${cls}`; f.innerHTML = '<s></s>'; const k = document.createElement('figcaption'); k.textContent = label; f.append(node, k); if (big) { f.tabIndex = 0; f.setAttribute('role', 'button'); f.setAttribute('aria-label', `Phóng to ảnh: ${label}`); f.onclick = big; f.onkeydown = e => { if (e.key === 'Enter') big(); }; } this.cards.push(f); return f; };
    const copy = c => { const n = document.createElement('canvas'); n.width = c.width; n.height = c.height; n.getContext('2d').drawImage(c, 0, 0); return n; }, zoom = c => c.toBlob(b => b && w.big(b), 'image/jpeg', 0.92);
    shots.forEach(s => add(copy(s.c), s.label, '', () => zoom(s.c)));
    const sheet = document.createElement('div'); sheet.className = 'sheet'; sheet.innerHTML = `<small>Hồ sơ tâm lý (cho vui)</small><strong>${this.who.title}</strong><ul>${this.who.lines.map(l => `<li>${l}</li>`).join('')}</ul>`; add(sheet, 'Danh hiệu của bạn', 'note');
    if (w.stats.tui?.id >= 0) { const [ten, boi] = NGUOI_TUYET[w.stats.tui.id]; add(still(w.stats.tui.id, { arms: [1.2, 1.5] }), `${ten}: ${boi}`, 'toy'); }
    const foot = box.querySelector('footer'), b = (text, f, cls = '') => { const k = document.createElement('button'); k.type = 'button'; k.textContent = text; k.className = cls; k.onclick = f; foot.append(k); return k; };
    const save = b('Lưu ảnh kỷ niệm', async () => { save.disabled = true; try { await w.save(await this.poster(), w.name); } catch (e) { console.warn(e); w.toast('Chưa tạo được ảnh. Bạn chụp màn hình giúp mình nhé.'); } save.disabled = false; }); b('Chia sẻ', () => document.querySelector('#share').click(), 'quiet'); b('Chơi lại', () => w.again(), 'quiet');
    this.layout(); w.card().then(async blob => { this.tree = await createImageBitmap(blob); if (this.box !== box) return; const c = document.createElement('canvas'); c.width = 540; c.height = 720; c.getContext('2d').drawImage(this.tree, 0, this.tree.height * 0.11, this.tree.width, this.tree.width * 4 / 3, 0, 0, 540, 720); const f = add(c, 'Cây thông tên bạn', '', () => zoom(c)); this.cards.splice(Math.min(shots.length, 4), 0, this.cards.pop()); this.layout(); f.classList.add('in'); }).catch(() => {});
  }
  // Dây đi từ trái sang phải rồi từ phải sang trái, mỗi đoạn thấp dần
  layout() {
    const { box, w } = this; if (!box) return; const W = innerWidth, H = innerHeight, d = Math.min(1.5, devicePixelRatio || 1), town = box.querySelector('.town'), ropes = box.querySelector('.ropes'); town.width = W * d; town.height = H * d; const x = town.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); new Village(W, H, d).draw(x, 1, 1); x.fillStyle = 'rgba(46, 20, 66, .34)'; x.fillRect(0, 0, W, H);
    const per = W > 1000 ? 4 : W > 640 ? 3 : 2, cw = Math.min(W / per * 0.8, 236), ch = cw * 4 / 3 + 46, fall = per === 2 ? ch * 1.98 : per === 3 ? ch * 1.62 : ch * 1.5, seg = Math.ceil(this.cards.length / per), all = seg * fall + ch * 0.75, at = (k, u) => [(k % 2 ? 1 - u : u) * W, (k + u) * fall * 0.98 + 16 + Math.sin(Math.PI * u) * ch * 0.1]; let path = '', lights = '';
    for (let k = 0; k < seg; k++) { const N = 16; for (let i = 0; i <= N; i++) { const [a, b] = at(k, i / N); path += `${i || k ? 'L' : 'M'}${a.toFixed(1)} ${b.toFixed(1)}`; } const n = per * 4; for (let i = 1; i < n; i++) { const [a, b] = at(k, i / n); lights += `<g style="--i:${(k * n + i) % 9}"><circle cx="${a.toFixed(1)}" cy="${(b + 8).toFixed(1)}" r="17" fill="${LIGHT[(k + i) % 5]}" opacity=".34"/><circle cx="${a.toFixed(1)}" cy="${(b + 8).toFixed(1)}" r="7.500" fill="${LIGHT[(k + i) % 5]}"/></g>`; } }
    ropes.style.height = `${all}px`; ropes.innerHTML = `<svg width="${W}" height="${all}" aria-hidden="true"><path class="rope" d="${path}" pathLength="1"/>${lights}</svg>`;
    this.cards.forEach((f, i) => { const k = Math.floor(i / per), u = (i % per + 0.5) / per * 0.94 + 0.03, [a, b] = at(k, u); f.style.left = `${Math.max(cw / 2 + 6, Math.min(W - cw / 2 - 6, a))}px`; f.style.top = `${b}px`; f.style.width = `${cw}px`; f.style.setProperty('--a', `${[-4, 3, -2, 5, -5, 2][i % 6]}deg`); f.style.setProperty('--d', `${(i * 0.16).toFixed(2)}s`); f.style.setProperty('--pin', PIN[i % 4]); ropes.append(f); });
    for (let k = 0; k < seg; k++) { const u = per === 2 ? 0.02 : 0.5 / per * 0.2, [a, b] = at(k, per === 2 ? 0.5 : 1 / per), c = still((k * 5 + 4) % 12, { arms: [0.6, 1.6], turn: (k % 2 ? -1 : 1) * 0.08 }); c.className = 'sit'; c.style.left = `${a}px`; c.style.top = `${b + 6 + u}px`; c.style.width = `${Math.min(76, cw * 0.44)}px`; c.style.setProperty('--d', `${k * 0.4}s`); ropes.append(c); }
  }
  update(dt, t) { // tuyết rơi nhẹ trước phố
    const { x, W, H, flakes, calm } = this.w; x.clearRect(0, 0, W, H); for (const f of flakes) { if (!calm) f.y += f.v * dt * 1.6; if (f.y > 1.03) { f.y = -0.03; f.x = Math.random(); } dot(x, f.x * W + Math.sin(t * 0.6 + f.p) * 14, f.y * H, f.r * 1.1, [255, 250, 255], 0.5); }
  }
  // Ảnh dọc 1080x1920 để đăng story: bốn ảnh, cây tên và danh hiệu
  async poster() {
    const W = 1080, H = 1920, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), v = new Village(360, 640, 3); x.save(); x.scale(3, 3); v.draw(x, 1, 1); x.restore(); x.fillStyle = 'rgba(46, 20, 66, .42)'; x.fillRect(0, 0, W, H); await document.fonts.load('60px "Cherry Bomb One"', 'Ệ'); x.textAlign = 'center'; x.fillStyle = '#fff6f2';
    const text = (s, y, size, max = W - 120, color = '#fff6f2') => { let z = size; do { x.font = `${z}px "Cherry Bomb One", sans-serif`; z -= 2; } while (x.measureText(s).width > max && z > 20); x.fillStyle = color; x.shadowColor = 'rgba(40, 10, 50, .7)'; x.shadowBlur = 18; x.fillText(s, W / 2, y); x.shadowBlur = 0; }; text(`Giáng sinh của ${this.w.name}`, 130, 84);
    x.globalAlpha = 1; const all = this.w.photos.shots, pics = [...all.slice(0, 4), ...all.slice(4)], four = pics.length > 4 ? [...all.slice(0, 2), ...all.slice(-2)] : pics.slice(0, 4), list = four.map(s => [s.c, s.label]); if (list.length < 4 && this.tree) { const q = document.createElement('canvas'); q.width = 540; q.height = 720; q.getContext('2d').drawImage(this.tree, 0, this.tree.height * 0.11, this.tree.width, this.tree.width * 4 / 3, 0, 0, 540, 720); list.push([q, 'Cây thông tên bạn']); }
    const spot = [[290, 250], [790, 330], [790, 1000], [290, 1080]], ropeY = (a, b, u) => a + (b - a) * u + Math.sin(Math.PI * u) * 46; x.lineCap = 'round'; for (const [y0, y1, dir] of [[190, 330, 1], [330 + 620, 1080, -1]]) { x.strokeStyle = '#f3cf9a'; x.lineWidth = 7; x.beginPath(); for (let i = 0; i <= 30; i++) { const u = i / 30; x.lineTo(dir > 0 ? u * W : W - u * W, ropeY(y0, y1, u)); } x.stroke(); for (let i = 1; i < 15; i++) { const u = i / 15, X = dir > 0 ? u * W : W - u * W, Y = ropeY(y0, y1, u) + 16; dot(x, X, Y, 44, [255, 214, 130], 0.4); x.fillStyle = LIGHT[i % 5]; x.beginPath(); x.arc(X, Y, 11, 0, 7); x.fill(); } }
    list.forEach(([p, label], i) => { const [X, Y] = spot[i], a = [-0.05, 0.045, -0.04, 0.05][i]; x.globalAlpha = 1; x.save(); x.translate(X, Y + 20); x.rotate(a); x.shadowColor = 'rgba(30, 6, 40, .55)'; x.shadowBlur = 30; x.shadowOffsetY = 12; x.fillStyle = '#fffdf8'; x.fillRect(-212, 0, 424, 620); x.shadowColor = 'transparent'; x.drawImage(p, -194, 18, 388, 517); x.fillStyle = '#4a2340'; let z = 38; do { x.font = `700 ${z}px "Baloo 2", sans-serif`; z -= 2; } while (x.measureText(label).width > 384 && z > 18); x.fillText(label, 0, 588); x.fillStyle = PIN[i]; x.fillRect(-13, -30, 26, 62); x.restore(); });
    text(this.who.title, 1808, 76, W - 160, '#ffd27a'); text(`${LOI_CHUC}  ${today()}`, 1876, 40); return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('Không tạo được ảnh')), 'image/png'));
  }
}
