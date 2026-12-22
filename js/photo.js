// Chụp ảnh trong lúc chơi: nhắc tạo dáng, đếm 3 giây, chụp trọn màn hình, chớp sáng, ảnh thu nhỏ bay vào túi thư đỏ ở góc. Ảnh chỉ nằm trong bộ nhớ của trang
export const LEAD = 1, COUNT = 3, SHOT = LEAD + COUNT, DONE = SHOT + 1.15, PW = 720, PH = 960; // giây: đọc lời nhắc, rồi đếm 3 2 1
const BAG = '<svg viewBox="0 0 100 100"><path d="M20 40h60l8 46q0 8-8 8H20q-8 0-8-8z" fill="#d8283c"/><path d="M12 80q38 12 76 0l0 6q0 8-8 8H20q-8 0-8-8z" fill="#a5142c"/><path d="M22 18q28 12 56 0l4 24q-32 9-64 0z" fill="#e8394b"/><path d="M17 36h66v12H17z" fill="#fff"/><path d="M50 56l4 9 10 1-8 6 3 10-9-6-9 6 3-10-8-6 10-1z" fill="#ffd27a"/></svg>';
export class Photos {
  constructor(sound, calm) {
    Object.assign(this, { sound, calm, shots: [], n: 0 }); this.box = document.createElement('div'); this.box.id = 'snap'; this.box.hidden = true; this.box.innerHTML = `<div class="view"><i></i><i></i><i></i><i></i></div><p class="pose">Tạo dáng dễ thương nha!</p><b></b><small>Chạm màn hình để chụp luôn</small><div class="pop"></div><div class="bag">${BAG}</div>`; document.body.append(this.box);
  }
  reset() { this.shots = []; this.n = 0; this.box.hidden = true; }
  begin(r, pose = 'Tạo dáng dễ thương nha!') { this.box.querySelector('.pose').textContent = pose; const v = this.box.querySelector('.view').style; v.left = `${r.x}px`; v.top = `${r.y}px`; v.width = `${r.w}px`; v.height = `${r.h}px`; this.r = r; this.last = 0; this.side = this.n % 2 ? 'r' : 'l'; this.box.className = `on ${this.side}`; this.box.querySelector('.pop').replaceChildren(); this.box.hidden = false; }
  tick(clock) { // clock: giây từ lúc bắt đầu đếm
    const n = clock < LEAD ? COUNT + 1 : COUNT - Math.floor(clock - LEAD), b = this.box.querySelector('b'); if (n === this.last) return; this.last = n; this.box.classList.toggle('ready', n > COUNT); this.box.classList.toggle('counting', n > 0); if (n < 1 || n > COUNT) { b.textContent = ''; return; } b.textContent = n; this.sound.tick(); if (!this.calm) b.animate([{ opacity: 0, transform: 'scale(1.8)' }, { opacity: 1, transform: 'none', offset: 0.3 }, { opacity: 1, transform: 'none', offset: 0.8 }, { opacity: 0.2, transform: 'scale(.85)' }], { duration: 1000, easing: 'cubic-bezier(.23,1,.32,1)' });
  }
  add(canvas, label, smile = 0, fly = true) {
    this.shots.push({ c: canvas, label, smile }); this.n++; this.sound.shutter(); this.box.classList.add('flash'); if (!fly) return; const r = this.r, f = document.createElement('figure'); f.className = 'polaroid'; f.style.width = canvas.width > canvas.height ? `min(78vw, ${Math.round(46 * canvas.width / canvas.height)}vh)` : `min(58vw, ${Math.round(46 * canvas.width / canvas.height)}vh)`; f.append(canvas); this.box.querySelector('.pop').append(f);
    const w = f.offsetWidth, h = f.offsetHeight, cx = innerWidth / 2 - w / 2, cy = innerHeight * 0.46 - h / 2, bag = this.box.querySelector('.bag').getBoundingClientRect(), ex = bag.left + bag.width / 2 - w / 2, ey = bag.top + bag.height * 0.2 - h / 2, tilt = this.side === 'l' ? -5 : 5;
    const at = (x, y, s, a, o = 1) => ({ transform: `translate(${x}px, ${y}px) scale(${s}) rotate(${a}deg)`, opacity: o });
    f.animate([{ ...at(r.x + r.w / 2 - w / 2, r.y + r.h / 2 - h / 2, r.w / w, 0), easing: 'cubic-bezier(.23,1,.32,1)' }, { ...at(cx, cy, 1, tilt), offset: 0.36 }, { ...at(cx, cy - 8, 1, tilt), offset: 0.58, easing: 'cubic-bezier(.6,0,.8,.4)' }, { ...at((cx * 1 + ex * 2) / 3, Math.min(cy, ey) + 20, 0.42, tilt * -2), offset: 0.82 }, at(ex, ey, 0.08, tilt * 5, 0.6)], { duration: 1080, fill: 'forwards' }).onfinish = () => { f.remove(); this.box.classList.add('got'); };
  }
  end() { this.box.classList.remove('on'); setTimeout(() => { if (!this.box.classList.contains('on')) this.box.hidden = true; }, 260); }
}
// Vùng cắt [x, y, rộng, cao] theo tỉ lệ rộng/cao cho trước, lấy đủ từ chóp mũ tới cằm. mat là khung bao mặt lúc chụp (0..1),
// ảnh không nhớ chỗ mặt (chụp lén trong trò, ảnh lần trước) thì lấy khoảng giữa hơi chếch lên
export function vungMat({ c, mat }, ratio) {
  const W = c.width, H = c.height, [a, b, d, e] = mat || [0.5, 0.2, 0.5, 0.66], full = Math.min(W, H * ratio);
  const w = mat ? Math.min(full, Math.max((d - a) * W * 1.1, (e - b) * H * 1.12 * ratio, full * 0.45)) : full, h = w / ratio, keep = (v, max) => Math.max(0, Math.min(max, v));
  return [keep((a + d) / 2 * W - w / 2, W - w), keep((b + e) / 2 * H - h / 2, H - h), w, h].map(Math.round);
}
// Ảnh chụp lén từ camera trong trò chơi, đã soi gương
export function candid(video, full) { // full: lấy trọn khung camera để đủ mặt mọi người
  const c = document.createElement('canvas'), a = video.videoWidth / video.videoHeight, W = full ? Math.round(PH * Math.min(1, a)) * (a > 1 ? a : 1) : PW, H = full && a < 1 ? Math.round(W / a) : PH; c.width = W; c.height = H; const x = c.getContext('2d'), s = Math.max(c.width / video.videoWidth, c.height / video.videoHeight), w = video.videoWidth * s, h = video.videoHeight * s; x.translate(c.width, 0); x.scale(-1, 1); drawCam(x, video, (c.width - w) / 2, (c.height - h) / 2, w, h); return c;
}
// Ảnh tối thì vẽ chồng thêm vài lượt cho sáng lên, ảnh đủ sáng thì giữ nguyên
let probe = null;
export function gain(light) { return light >= 96 ? 1 : Math.min(2.5, 112 / Math.max(20, light)); }
export function drawCam(x, video, X, Y, w, h) {
  if (!probe) { probe = document.createElement('canvas'); probe.width = 32; probe.height = 24; } const p = probe.getContext('2d', { willReadFrequently: true }); p.drawImage(video, 0, 0, 32, 24); const d = p.getImageData(6, 3, 20, 18).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; let more = gain(s / (d.length / 4)) - 1;
  x.drawImage(video, X, Y, w, h); x.save(); x.globalCompositeOperation = 'lighter'; while (more > 0.03) { x.globalAlpha = Math.min(1, more); x.drawImage(video, X, Y, w, h); more -= 1; } x.restore();
}
