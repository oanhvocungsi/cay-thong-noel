// Bên trong hộp quà: ngôi nhà 6 cửa sổ. Mỗi cửa sổ là một trò, thắng thì sáng đèn, thắng 3 cửa hoặc chơi đủ 6 cửa thì cửa chính mở ra dây ảnh
import { cl, dot } from './shapes.js';
import { drawFolk } from './snowfolk.js';
import { CHUC_TRO } from '../noi-dung.js';
import { Finale } from './finale.js';
import { candid } from './photo.js';
import lyBach from './tro/ly-bach.js';
import demMu from './tro/dem-mu.js';
import dungBam from './tro/dung-bam.js';
import docNghi from './tro/doc-nghi.js';
import tuiMu from './tro/tui-mu.js';
import chupChung from './tro/chup-chung.js';
import chuMau from './tro/chu-mau.js';

const el = (html, cls = '') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; return d; };
const button = (text, f, cls = '') => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = text; b.onclick = f; return b; };
const NEED = 3, GAMES = [lyBach, demMu, dungBam, docNghi, tuiMu, chupChung], ALL = [...GAMES, chuMau], SPOT = [[66, 196], [210, 196], [66, 298], [210, 298], [66, 400], [210, 400]];
const bulbs = Array.from({ length: 13 }, (_, i) => { const u = i / 12, left = u < 0.5, k = left ? u * 2 : (1 - u) * 2, x = left ? 18 + 162 * k : 342 - 162 * k; return `<circle class="bulb" style="--i:${i}" cx="${x}" cy="${174 - 144 * k}" r="5" fill="${['#ffce70', '#ff7882', '#96e2b4', '#ffb0d6'][i % 4]}"/>`; }).join('');
const planks = Array.from({ length: 10 }, (_, i) => `<path d="M40 ${204 + i * 40}h280" stroke="#58244a" stroke-opacity=".35" stroke-width="2"/>`).join('');
const HOUSE = `<svg viewBox="0 0 360 620" aria-hidden="true"><defs><linearGradient id="wl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a4258"/><stop offset="1" stop-color="#6a2f4e"/></linearGradient><linearGradient id="rf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffafc"/><stop offset="1" stop-color="#cdbfe6"/></linearGradient></defs>
<path d="M262 40h40v84h-40z" fill="#5a2745"/><path d="M256 32q26-14 52 0v14h-52z" fill="#fff"/><path d="M40 160h280v444H40z" fill="url(#wl)"/>${planks}
<path d="M180 22L350 180q-17 18-34 0q-17 18-34 0q-17 18-34 0q-17 18-34 0q-17 18-34 0q-17 18-34 0q-17 18-34 0q-17 18-34 0q-17 18-34 0q-17 18-34 0z" fill="url(#rf)"/><circle cx="180" cy="118" r="25" fill="#3a1736" stroke="#ffd27a" stroke-width="5"/><path d="M180 96v44M158 118h44" stroke="#ffd27a" stroke-width="4"/><path d="M22 600q158-26 316 0v20H22z" fill="#f4ecff"/>${bulbs}</svg>`;
const EXIT = Symbol('thoat');

export class World {
  constructor(env) {
    const { cam, ...rest } = env; Object.assign(this, rest, { cam, t: 0, jobs: [], frames: new Set(), stats: {}, lit: {}, shown: '' });
    this.flakes = Array.from({ length: 54 }, (_, i) => ({ x: Math.random(), y: Math.random(), v: 0.012 + Math.random() * 0.03, r: 2 + Math.random() * 5, p: i })); this.final = new Finale(this);
  }
  has(id) { return ALL.some(g => g.id === id); }
  q(s) { return this.root.querySelector(s); }
  open({ name, refused, solo }) {
    this.name = name; this.single = solo; this.stats = { chua: refused || 0 }; this.lit = {}; this.fresh = ''; this.root.hidden = false;
    this.root.innerHTML = '<canvas class="dust" aria-hidden="true"></canvas><div class="home"></div><div class="play" hidden></div><div class="result" hidden></div><div class="line" hidden></div>';
    document.body.classList.add('in-box'); this.sky(); this.sound.lamp(0, 2); solo ? this.start(solo) : this.home();
  }
  close() { if (this.root.hidden) return; this.stopGame(); this.final.stop(); this.root.hidden = true; this.root.innerHTML = ''; document.body.classList.remove('in-box'); this.shown = ''; }
  resize() { this.sky(); if (this.shown === 'line') this.final.layout(); }
  sky() {
    const c = this.q('.dust'), d = Math.min(1.5, devicePixelRatio || 1); this.W = innerWidth; this.H = innerHeight; this.U = Math.min(this.W, this.H * 0.56);
    c.width = this.W * d; c.height = this.H * d; this.x = c.getContext('2d'); this.x.setTransform(d, 0, 0, d, 0, 0);
  }
  panel(k) { for (const s of ['home', 'play', 'result', 'line']) this.q(`.${s}`).hidden = s !== k; this.shown = k; this.root.dataset.view = k; }
  pick(g) { return g.id === 'chup-chung' && !this.cam.on ? chuMau : g; } // không có camera thì đổi sang trò chữ màu
  slot(id) { return id === 'chu-mau' ? 'chup-chung' : id; }
  home() {
    this.panel('home'); this.sound.quiet(false); const played = Object.keys(this.lit).length, n = Object.values(this.lit).filter(v => v === 'thang').length, open = n >= NEED || played >= GAMES.length, box = this.q('.home');
    const tip = open ? n < 6 ? 'Cửa chính mở rồi! Vào luôn, hoặc chơi tiếp cho sáng hết nhà.' : 'Cả ngôi nhà sáng đèn. Vào thôi!' : played ? `<b>Thắng thêm ${NEED - n} ô</b> hoặc <b>chơi đủ 6 ô</b> là cửa chính mở.` : `Chạm một ô "?" để chơi. <b>Thắng ${NEED} ô</b> hoặc <b>chơi đủ 6 ô</b> là cửa chính mở.`;
    box.innerHTML = `<header><h2>Ngôi nhà bí ẩn</h2><p>${tip}</p></header><div class="house">${HOUSE}</div>`; const H = box.querySelector('.house');
    GAMES.forEach((g, i) => {
      const real = this.pick(g), done = this.lit[g.id], b = button(done ? '' : '?', () => this.start(real.id), `win${done === 'thang' ? ' on' : done ? ' off' : ''}${!played && !i ? ' first' : ''}${this.fresh === g.id ? ' new' : ''}`);
      b.style.left = `${SPOT[i][0] / 3.6}%`; b.style.top = `${SPOT[i][1] / 6.2}%`; b.setAttribute('aria-label', done ? `${real.ten}, ${done === 'thang' ? 'đã thắng' : 'chưa thắng'}, chơi lại` : `Ô bí ẩn số ${i + 1}`);
      if (done) { const c = document.createElement('canvas'); c.width = c.height = 168; drawFolk(c.getContext('2d'), i * 5 + 1, 84, 158, 138, done === 'thang' ? { arms: [0.5, 1.5] } : { arms: [-0.3, -0.3], turn: -0.12 }); b.append(c); b.append(done === 'thang' ? el('★', 'star') : el('Thử lại', 'retry')); } H.append(b);
    }); this.fresh = '';
    const d = button('', () => open ? this.finish() : (this.sound.boing(0), this.toast(`Cửa đang khóa. Thắng ${NEED} ô hoặc chơi đủ 6 ô nhé.`, 2.5)), `door${open ? ' open' : ''}`); d.innerHTML = open ? '<span>Vào<br>xem</span>' : `<span>${n}/${NEED}</span>`; d.setAttribute('aria-label', open ? 'Vào xem món quà cuối' : `Cửa chính, đã thắng ${n} trên ${NEED} ô`); H.append(d);
    if (this.cam.on) { const b = button('Camera đang bật. Tắt', () => { this.cam.stop(); b.remove(); this.toast('Đã tắt camera. Các trò vẫn chơi được.', 3); }, 'camoff quiet'); box.append(b); }
  }

  // ---- Chạy trò. Mỗi trò là { id, ten, moi, run(g) } và run trả về { thang, tieu, giai }
  stopGame() { this.ends?.forEach(f => f()); this.ends = []; this.dead?.(); this.dead = null; this.jobs = []; this.frames.clear(); this.faceCb = null; }
  async start(id) {
    this.stopGame(); const g = ALL.find(q => q.id === id), box = this.q('.play'), area = el('', 'area'); this.panel('play'); box.innerHTML = ''; box.dataset.game = id;
    let alive = true; const gone = new Promise((_, no) => { this.dead = () => { alive = false; no(EXIT); }; }); gone.catch(() => {}); const safe = p => Promise.race([p, gone]), back = () => this.single ? this.leave() : this.home();
    box.append(button(this.single ? 'Thoát' : 'Về nhà', () => { this.stopGame(); back(); }, 'back quiet'), area);
    const world = this, api = {
      box: area, get W() { return world.W; }, get H() { return world.H; }, sound: this.sound, calm: this.calm, name: this.name, cam: this.cam, stats: this.stats, stop: this.ends, el, get alive() { return alive; },
      wait: s => safe(new Promise(ok => this.jobs.push({ at: this.t + s, ok }))), till: f => safe(new Promise(f)), face: f => { this.faceCb = f; },
      frame: f => { if (alive) this.frames.add(f); return () => this.frames.delete(f); },
      canvas: () => { const c = document.createElement('canvas'), d = Math.min(1.5, devicePixelRatio || 1); c.className = 'stage'; c.width = this.W * d; c.height = this.H * d; const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); area.append(c); return x; },
      // Hiện các nút, trả về số thứ tự nút được chọn, hoặc -1 khi hết giờ
      choose: (list, { time = 0, cls = '' } = {}) => {
        const row = el('', `choices ${cls}`), p = new Promise(ok => {
          list.forEach((s, i) => { const b = button('', () => ok(i)); b.innerHTML = s; row.append(b); });
          if (time) { const bar = el('<i></i>', 'timer'), t0 = this.t; row.append(bar); const off = api.frame(() => { const k = (this.t - t0) / time; if (!row.isConnected) return off(); bar.firstChild.style.transform = `scaleX(${1 - cl(k)})`; if (k >= 1) { off(); ok(-1); } }); }
        }); area.append(row); return safe(p).finally(() => row.remove());
      },
      intro: async (title, text, go = 'Chơi luôn', art = '') => { const d = el(`${art}<h2>${title}</h2><p class="rule">${text}</p>`, 'card'); area.append(d); await api.choose([go], { cls: 'one' }).finally(() => d.remove()); },
      snap: (label, full) => { if (!this.cam.on || !this.cam.video.videoWidth) return false; this.photos.add(candid(this.cam.video, full), label, false); this.root.classList.remove('flash'); void this.root.offsetWidth; this.root.classList.add('flash'); return true; }
    };
    try { const r = await g.run(api); if (!alive) return; this.stopGame(); this.result(g, r); } catch (e) {
      if (e === EXIT || !alive) return; console.error(e); this.stopGame(); this.toast('Trò này vừa trục trặc, tính cho bạn luôn nhé.', 3); this.lit[this.slot(id)] ||= 'xong'; back();
    }
  }
  result(g, { thang, tieu, giai, anh }) {
    const s = this.slot(g.id), box = this.q('.result'); if (this.lit[s] !== 'thang') this.lit[s] = thang ? 'thang' : 'xong'; this.fresh = s; this.panel('result'); this.sound.quiet(false); thang ? this.sound.lamp(1, 2) : this.sound.boing(2);
    box.innerHTML = `<div class="card ${thang ? 'good' : 'oops'}"><div class="pic"></div><h2>${tieu}</h2><p>${giai}</p><p class="wish">${CHUC_TRO[g.id][thang ? 'dung' : 'sai']}</p><div class="row"></div></div>`; const pic = box.querySelector('.pic'), c = document.createElement('canvas'), last = this.photos.shots.at(-1);
    if (anh && last) { c.width = last.c.width; c.height = last.c.height; c.getContext('2d').drawImage(last.c, 0, 0); c.className = 'mini'; }
    else { c.width = c.height = 260; drawFolk(c.getContext('2d'), thang ? 7 : 2, 130, 240, 205, { arms: thang ? [1.7, 1.7] : [-0.3, -0.3], turn: thang ? 0 : -0.1 }); }
    pic.append(c); const first = button(this.single ? 'Chơi cả hành trình' : thang ? 'Bật đèn ô này' : 'Về ngôi nhà', () => this.single ? this.leave() : this.home()); box.querySelector('.row').append(first, button('Gửi để lừa bạn bè', () => this.share(g), 'quiet'), button('Chơi lại', () => this.start(g.id), 'text')); first.focus({ preventScroll: true });
  }
  async share(g) {
    const url = `${this.link()}?tro=${g.id}`; if (navigator.share) try { await navigator.share({ title: g.ten, text: g.moi, url }); return; } catch (e) { if (e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(`${g.moi} ${url}`); this.toast('Đã sao chép link, dán cho bạn bè nhé'); } catch { this.toast(`Bạn sao chép link này nhé: ${url}`, 10); }
  }
  leave() { location.href = this.link(); }
  finish() { this.cam.stop(); this.sound.chime(4); this.panel('line'); this.final.open(this.q('.line')); }
  onFace(count) { this.faceCb?.(count); }
  update(dt) {
    this.t += dt; const due = this.jobs.filter(j => j.at <= this.t); if (due.length) { this.jobs = this.jobs.filter(j => j.at > this.t); due.forEach(j => j.ok()); }
    if (this.faceCb) this.cam.look(); for (const f of [...this.frames]) f(dt, this.t); if (this.shown === 'line') return this.final.update(dt, this.t);
    const { x, W, H } = this; x.clearRect(0, 0, W, H);
    for (const f of this.flakes) { if (!this.calm) f.y += f.v * dt; if (f.y > 1.03) { f.y = -0.03; f.x = Math.random(); } dot(x, f.x * W + Math.sin(this.t * 0.6 + f.p) * 12, f.y * H, f.r, [255, 232, 214], 0.34 + 0.2 * Math.sin(this.t + f.p)); }
  }
}
