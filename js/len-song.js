// Lên sóng: hóa trang, rồi một buổi livestream giả để web "chấm độ hot", cuối cùng chụp ảnh kỷ niệm. Mọi thứ nằm trên máy, không phát đi đâu
import { HATS, make, cloud, cl, TAU } from './shapes.js';
import { PHU_KIEN, bieuTuong } from './phu-kien.js';
import { drawFolk } from './snowfolk.js';
import { stamp } from './stamps.js';
import { score } from './people.js';
import { LEN_SONG as C } from '../noi-dung.js';

const NEN = [['', C.nen.khong], ['star', C.nen.sao], ['flow', C.nen.tim], ['tuyet', C.nen.tuyet], ['men', C.nen.men], ['keo', C.nen.keo], ['kim', C.nen.kim], ['cuc', C.nen.cuc], ['den', C.nen.den]];
const chuNho = (x, z, dam = 700) => { x.font = `${dam} ${z}px "Baloo 2", system-ui, sans-serif`; };
const hat = (id, n = 900) => { const c = document.createElement('canvas'), x = c.getContext('2d'), deer = id === 'deer', v = { scarf: [28, -54, 20], beard: [28, 18, 21] }[id] || [28, deer ? 26 : id === 'santa' ? 35 : 33, deer ? 12 : id === 'santa' ? 16 : 19], phang = id === 'beard' || id === 'scarf'; c.width = c.height = 112; x.scale(2, 2); cloud(x, make(id, n, 3), { x: v[0], y: v[1], scale: v[2], ry: phang ? 0 : 0.25, rx: phang ? 0 : -0.25, t: 1 }, 1.5, 1); return c; };
export const soGon = n => n < 1000 ? String(Math.round(n)) : n.toLocaleString('vi-VN', { maximumFractionDigits: 0 });
// Số người xem: vài giây đầu nhích từ từ, rồi tăng vọt, sau 14 giây thì chậm lại
export const nguoiXem = t => t <= 0 ? 0 : 3 + 14 * t + 26000 * cl((t - 1) / 13) ** 2.4 + Math.max(0, t - 14) * 260;
export function xuongDong(x, s, rong) { const rows = []; let cur = ''; for (const w of s.split(' ')) { const q = cur ? cur + ' ' + w : w; if (cur && x.measureText(q).width > rong) { rows.push(cur); cur = w; } else cur = q; } rows.push(cur); return rows; }

// Lớp livestream vẽ thẳng lên hình, nên chụp ra là có sẵn trong ảnh
class Live {
  constructor(g, ten) { Object.assign(this, { g, ten, t: 0, cm: [], tim: [], bong: [], sau: 0.4, bongSau: 5.5, timSau: 0, moc: 0, bao: null, dung: [], hot: 40, im: 0, cu: null, z: Math.max(14, Math.min(17, g.W * 0.037)) }); { const d = g.el(''); d.style.cssText = 'position:fixed;top:var(--top)'; g.box.append(d); this.y0 = d.getBoundingClientRect().top; d.remove(); } /* chừa tai thỏ của điện thoại */ this.bai = this.tron(C.binhLuan); this.khen = this.tron(C.khen); this.nguoi = this.tron(C.nguoi.map((n, i) => [n, i])); }
  tron(l) { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  lay(k, goc) { if (!this[k].length) this[k] = this.tron(goc); return this[k].pop(); }
  // Câu hợp với việc người chơi đang làm, mỗi loại chỉ nói một lần
  phanUng() {
    const b = this.g.booth, bo = Array.from({ length: b.nhom }, (_, i) => b.bo(i)), co = id => bo.some(d => d.mon.get(id)?.on), biet = { cuoi: b.smile() > 0.55, rau: bo.some(d => d.beard), nhom: b.dem() > 1, dung: this.im > 5, mui: co('mui'), kinh: co('kinh-sao') || co('kinh-tim'), canh: co('canh') };
    const k = Object.keys(biet).find(k => biet[k] && !this.dung.includes(k)); if (!k) return ''; this.dung.push(k); return C.phanUng[k];
  }
  them() {
    const [ai, i] = this.lay('nguoi', C.nguoi.map((n, i) => [n, i])), x = document.createElement('canvas').getContext('2d'), z = this.z, d = 2, rong = Math.min(this.g.W * 0.62, 330) - z * 3.4, noi = ((this.cm.n = (this.cm.n || 0) + 1) % 3 === 0 && this.phanUng() || this.lay('bai', C.binhLuan)).replaceAll('{tên}', this.ten);
    chuNho(x, z, 600); const rows = xuongDong(x, noi, rong); chuNho(x, z * 0.9); const w = Math.max(x.measureText(ai).width, ...rows.map(r => (chuNho(x, z, 600), x.measureText(r).width))) + z * 3.6, h = z * (1.75 + rows.length * 1.22), c = x.canvas; c.width = Math.ceil(w * d); c.height = Math.ceil(h * d); x.scale(d, d);
    x.fillStyle = 'rgba(34, 14, 46, .66)'; x.beginPath(); x.roundRect(0, 0, w, h, z * 1.05); x.fill(); x.save(); x.beginPath(); x.arc(z * 1.4, z * 1.45, z * 0.98, 0, TAU); x.fillStyle = ['#ffd27a', '#ff9db6', '#9fd8c4', '#b9a6ff'][i % 4]; x.fill(); x.clip(); drawFolk(x, i % 12, z * 1.4, z * 3.1, z * 3.1); x.restore();
    x.textBaseline = 'middle'; chuNho(x, z * 0.9); x.fillStyle = '#ffd98a'; x.fillText(ai, z * 2.75, z * 0.95); chuNho(x, z, 600); x.fillStyle = '#fff'; rows.forEach((r, k) => x.fillText(r, z * 2.75, z * (2.05 + k * 1.22))); this.cm.push({ c, w, h, a: 0 }); if (this.cm.length > 6) this.cm.shift();
  }
  thaTim(n = 1) { for (let i = 0; i < n && this.tim.length < 60; i++) this.tim.push({ x: this.g.W - 42 - Math.random() * 26, y: this.g.H - 96, a: 0, s: 9 + Math.random() * 13, ph: Math.random() * TAU, k: ['pink', 'rose', 'white'][Math.floor(Math.random() * 3)], v: 0.75 + Math.random() * 0.5 }); }
  // Bong bóng lời khen mọc quanh mặt, hai bên thay phiên, không đè lên mặt
  moBong(mat) {
    const m = mat.length ? mat[this.bong.length % mat.length] : { x: this.g.W / 2, y: this.g.H * 0.4, r: this.g.W * 0.2 }, x = document.createElement('canvas').getContext('2d'), z = Math.max(17, Math.min(25, this.g.W * 0.05)), noi = this.lay('khen', C.khen); x.font = `400 ${z}px "Cherry Bomb One", "Baloo 2", sans-serif`; const w = x.measureText(noi).width + z * 1.7, h = z * 2.1, c = x.canvas; c.width = (w + 8) * 2; c.height = (h + z * 0.9) * 2; x.scale(2, 2); x.translate(4, 4);
    let X, Y, i = 0; const vuong = () => this.bong.some(q => Math.abs(q.X - X) < (q.w + w) / 2 + 4 && Math.abs(q.Y - Y) < (q.h + h) / 2);
    do { this.phia = -(this.phia || -1); X = Math.max(w / 2 + 8, Math.min(this.g.W - w / 2 - 8, m.x + this.phia * (m.r + w * 0.42) * (0.75 + 0.4 * Math.random()))); Y = Math.max(168, Math.min(this.g.H * 0.6, m.y - m.r * (0.2 + (1 + i * 0.12) * Math.random() * 1.5))); } while (vuong() && ++i < 14); if (i > 13) return; // hết chỗ thì thôi, không chồng lên nhau
    const [n, v] = [['#fff', '#ff5f8f'], ['#fff3c9', '#d9730d'], ['#ffe3ee', '#c2185b'], ['#e4f6ff', '#1b6fb0']][Math.floor(Math.random() * 4)], tx = Math.max(z, Math.min(w - z, w / 2 + (m.x - X) * 0.5));
    x.font = `400 ${z}px "Cherry Bomb One", "Baloo 2", sans-serif`; x.fillStyle = n; x.strokeStyle = v; x.lineWidth = 2.5; x.lineJoin = 'round'; x.beginPath(); x.roundRect(0, 0, w, h, h / 2); x.stroke(); x.fill(); x.beginPath(); x.moveTo(tx - 8, h - 2); x.lineTo(tx + (m.x > X ? 9 : -9), h + z * 0.6); x.lineTo(tx + 8, h - 2); x.fill(); x.stroke(); x.fillRect(tx - 7, h - 5, 14, 5); x.fillStyle = v; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(noi, w / 2, h / 2 + 1); this.bong.push({ c, w: w + 8, h: h + z * 0.9, X, Y, a: 0 });
  }
  draw(x, t, dt, mat) {
    const { g } = this, { W, H } = g, z = this.z; this.t += dt; const xem = nguoiXem(this.t), cuoi = g.booth.smile(); this.hot += (Math.min(99, 52 + 24 * cl(this.t / 9) + 24 * cuoi) - this.hot) * (1 - Math.exp(-dt * 0.7));
    if (mat[0]) { const c = this.cu || mat[0]; this.im = Math.hypot(c.x - mat[0].x, c.y - mat[0].y) > mat[0].r * 0.12 ? 0 : this.im + dt; if (!this.im || !this.cu) this.cu = { ...mat[0] }; }
    if ((this.sau -= dt) < 0) { this.them(); this.sau = (this.t < 3 ? 0.8 : 0.5) + Math.random() * 0.5; } if ((this.timSau -= dt) < 0) { this.thaTim(); this.timSau = this.t < 3 ? 0.35 : 0.13; } if ((this.bongSau -= dt) < 0) { this.moBong(mat); this.bongSau = 1.15; g.sound.tap(); }
    for (const [n, s] of C.moc) if (xem >= n && this.moc < n) { this.moc = n; this.bao = { s, a: 0 }; this.thaTim(8); }
    // bình luận trôi từ dưới lên, câu cũ mờ dần
    const tran = W < H ? H * 0.60 : H * 0.44; let y = H - 96; for (let i = this.cm.length - 1; i >= 0; i--) { const q = this.cm[i]; q.a += dt; const e = 1 - (1 - cl(q.a / 0.3)) ** 3; y -= (q.h + 7) * e; x.globalAlpha = e * cl((y - tran) / 46 + 1); if (x.globalAlpha < 0.02) break; /* không trôi lên che mặt */ x.drawImage(q.c, 12 - (1 - e) * 26, y, q.w, q.h); } x.globalAlpha = 1;
    this.tim = this.tim.filter(q => (q.a += dt * q.v * 0.5) < 1); for (const q of this.tim) stamp(x, q.k, q.x + Math.sin(q.a * 7 + q.ph) * 20 - q.a * 24, q.y - q.a * H * 0.55, q.s * (0.6 + 0.6 * cl(q.a * 6)), 1 - q.a ** 2, Math.sin(q.a * 9 + q.ph) * 0.3);
    this.bong = this.bong.filter(q => (q.a += dt) < 3.6); for (const q of this.bong) { const e = cl(q.a / 0.28), k = e < 1 ? 1 + 1.9 * (e - 1) ** 3 + 0.9 * (e - 1) ** 2 : 1, out = cl((3.6 - q.a) / 0.3); x.save(); x.globalAlpha = out; x.translate(q.X, q.Y + Math.sin(t * 2 + q.X) * 4); x.rotate(Math.sin(t * 1.7 + q.Y) * 0.03); x.scale(k, k); x.drawImage(q.c, -q.w / 2, -q.h / 2, q.w, q.h); x.restore(); }
    this.thanh(x, xem, z); if (this.bao && (this.bao.a += dt) < 2.4) { const a = cl(this.bao.a * 5) * cl((2.4 - this.bao.a) * 4); x.globalAlpha = a; x.font = `400 ${Math.min(30, W * 0.07)}px "Cherry Bomb One", "Baloo 2", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 7; x.lineJoin = 'round'; x.strokeStyle = '#8a0f2c'; x.strokeText(this.bao.s, W / 2, 104 + z); x.fillStyle = '#ffe28a'; x.fillText(this.bao.s, W / 2, 104 + z); x.globalAlpha = 1; } x.textAlign = 'left'; x.textBaseline = 'alphabetic';
  }
  thanh(x, xem, z) { // hàng trên: tên, LIVE, số người xem, độ hot
    const { W } = this.g, h = z * 2.05, y0 = this.y0, o = (a, b, w, hh, f, r = hh / 2) => { x.fillStyle = f; x.beginPath(); x.roundRect(a, b, w, hh, r); x.fill(); }; x.textBaseline = 'middle'; x.textAlign = 'left';
    chuNho(x, z); const most = W * 0.40; let ten = this.ten; while (x.measureText(ten).width > most && ten.length > 4) ten = ten.slice(0, -2) + '…'; const w1 = x.measureText(ten).width + h + z * 0.9; o(12, y0, w1, h, 'rgba(34,14,46,.66)'); x.fillStyle = '#ffd27a'; x.beginPath(); x.arc(12 + h / 2, y0 + h / 2, h * 0.4, 0, TAU); x.fill(); x.save(); x.beginPath(); x.arc(12 + h / 2, y0 + h / 2, h * 0.4, 0, TAU); x.clip(); drawFolk(x, 0, 12 + h / 2, y0 + h * 1.2, h * 1.25); x.restore(); x.fillStyle = '#fff'; x.fillText(ten, 12 + h, y0 + h / 2 + 1);
    chuNho(x, z * 0.95, 800); const lw = x.measureText('LIVE').width + z * 2, lx = 12 + w1 + 7, nhap = 0.5 + 0.5 * Math.sin(this.t * 5); x.save(); x.shadowColor = 'rgba(255,40,60,.95)'; x.shadowBlur = 10 + 12 * nhap; o(lx, y0 + h * 0.08, lw, h * 0.84, '#e8142c', 8); x.restore(); x.fillStyle = `rgba(255,255,255,${0.45 + 0.55 * nhap})`; x.beginPath(); x.arc(lx + z * 0.75, y0 + h / 2, z * 0.27, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.fillText('LIVE', lx + z * 1.3, y0 + h / 2 + 1);
    chuNho(x, z); const s = soGon(xem), vw = x.measureText(s).width + z * 2.5, vx = W - 12 - vw; const vy = vx < lx + lw + 6 ? y0 + h + 7 : y0; o(vx, vy, vw, h, 'rgba(34,14,46,.66)', 9); x.strokeStyle = x.fillStyle = '#fff'; x.lineWidth = 1.8; x.beginPath(); x.ellipse(vx + z, vy + h / 2, z * 0.55, z * 0.34, 0, 0, TAU); x.stroke(); x.beginPath(); x.arc(vx + z, vy + h / 2, z * 0.16, 0, TAU); x.fill(); x.fillText(s, vx + z * 1.95, vy + h / 2 + 1);
    const by = y0 + h + 7, bw = Math.min(210, W * 0.46), p = this.hot / 100; o(12, by, bw, h * 0.86, 'rgba(34,14,46,.66)', 9); const gr = x.createLinearGradient(12, 0, 12 + bw, 0); gr.addColorStop(0, '#ffb02e'); gr.addColorStop(1, '#ff2f56'); o(15, by + 3, Math.max(8, (bw - 6) * p), h * 0.86 - 6, gr, 7); x.fillStyle = '#fff'; chuNho(x, z * 0.92); x.fillText(`🔥 ${C.doHot} ${Math.round(this.hot)}%`, 22, by + h * 0.43 + 1);
  }
}

export default {
  id: 'len-song', ten: C.ten,
  async run(g) {
    const b = g.booth, nut = (text, f, cls = '') => { const k = document.createElement('button'); k.type = 'button'; k.className = cls; k.textContent = text; k.onclick = f; return k; };
    if (!g.cam.on && !(await g.till(done => g.cam.open().then(done)))) return; if (!(await g.till(done => b.start().then(done)))) return; g.stop.push(() => b.stop()); document.querySelector('#world .play .back').hidden = true;
    const many = b.nhom > 1, ten = g.name; let ai = 0; b.nen('star'); for (let i = 0; i < b.nhom; i++) b.mac(i, { scarf: true });
    for (;;) { // hóa trang → lên sóng → chụp. Chụp lại thì quay về màn đang live
      if (!(await this.hoaTrang(g, nut, many, () => ai, i => { ai = i; }))) return;
      await this.gioiThieu(g); const live = new Live(g, ten); b.ve = (...a) => live.draw(...a); const r = await this.dangLive(g, nut, live); b.ve = null; if (r === 'tiep') return; // 'do': đổi đồ rồi live lại
    }
  },
  // Bảng chọn đồ và nền, trò chụp chung cũng dùng (js/tro/chup-chung.js). Trả về true khi bấm nút chính, false khi để sau. de bỏ trống thì không có nút để sau
  async hoaTrang(g, nut, many, ai, doi, { loi = C.chonDo, de = C.de, len = C.len, cls = 'do-live' } = {}) {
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
    g.box.append(tray); const ok = await g.till(done => q('.len').append(...(de ? [nut(de, () => done(false), 'quiet')] : []), nut(len, () => done(true), cls))); tray.classList.add('hide'); await g.wait(0.35); tray.remove(); return ok;
  },
  async gioiThieu(g) {
    const d = g.el(`<i>LIVE</i><p>${C.bao}</p>`, 'bao-live'); g.box.append(d); await g.wait(3.4); d.remove();
    for (const s of ['3', '2', '1', C.batDau]) { const n = g.el(s, 'dem-live'); g.box.append(n); g.sound[s.length > 1 ? 'whoosh' : 'tick'](); await g.wait(s.length > 1 ? 0.7 : 0.85); n.remove(); }
  },
  async dangLive(g, nut, live) {
    const b = g.booth, row = g.el('', 'live-nut'), chup = nut('', null, 'chup'), tim = nut('', () => { live.thaTim(7); g.sound.tap(); }, 'tim'); chup.setAttribute('aria-label', C.chup); tim.setAttribute('aria-label', C.tim); chup.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.600"/></svg>'; tim.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20S4 15 4 9.500A4.200 4.200 0 0 1 12 7.600a4.200 4.200 0 0 1 8 1.900C20 15 12 20 12 20z"/></svg>'; row.append(g.el(C.go, 'go'), chup, tim); g.box.append(row);
    const moi = g.el(`<p>${C.moi}</p><b aria-hidden="true">👇</b>`, 'moi-chup'); let hen = false; const off = g.frame(() => { if (!hen && live.t > 11) { hen = true; g.box.append(moi); chup.classList.add('goi'); g.sound.chime(0); } });
    try {
      for (;;) {
        await g.till(done => { chup.onclick = () => done(); }); moi.remove(); hen = true; row.classList.add('an'); await g.till(done => b.shoot(C.nhanAnh).then(done)); const shots = g.photos.shots, shot = shots.at(-1); if (!shot) { row.classList.remove('an'); continue; }
        const xem = g.el(`<figure></figure><p><b>${C.doHot}: ${Math.max(Math.round(live.hot), score(shot.smile))}%</b> · ${soGon(nguoiXem(live.t))} ${C.nguoiXem}</p><div class="row"></div>`, 'xem-live'), c = document.createElement('canvas'), k = Math.min(1, 900 / Math.max(shot.c.width, shot.c.height)); c.width = shot.c.width * k; c.height = shot.c.height * k; c.getContext('2d').drawImage(shot.c, 0, 0, c.width, c.height); xem.style.setProperty('--r', c.width / c.height); xem.querySelector('figure').append(c); g.box.append(xem);
        const chon = await g.till(done => xem.querySelector('.row').append(nut(C.lai, () => done('lai'), 'quiet'), nut(C.doiDo, () => done('do'), 'quiet'), nut(C.tiep, () => done('tiep')))); xem.remove();
        if (chon === 'tiep') { shots.splice(Math.min(4, shots.length - 1), 0, shots.pop()); return chon; } shots.pop(); if (chon === 'do') return chon; row.classList.remove('an'); chup.classList.add('goi'); // dây ảnh chỉ treo 8 tấm đầu nên ảnh live chen lên trước
      }
    } finally { off(); row.remove(); moi.remove(); }
  }
};
