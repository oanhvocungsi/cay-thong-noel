// Cảnh kết: màn hình tối dần, bầu trời theo giờ (mặt trời mọc hoặc trăng và cực quang), làng dựng lại từ dưới lên,
// cây thông mọc, từng nhà sáng đèn với ảnh người chơi trong cửa sổ, người tuyết vẫy tay, xe tuần lộc bay, sao rơi,
// rồi chữ rơi từng chữ. Khuya thì đèn tắt dần, chỉ còn nhà có ảnh của bạn sáng. Chạm để tua nhanh
import { Village } from './village.js';
import { Aurora } from './aurora.js';
import { Effects } from './effects.js';
import { drawFolk, readyFolk } from './snowfolk.js';
import { make, cloudStill, dot, cl, eio } from './shapes.js';
import { greet } from './loi.js';
import { el, button } from './story.js';
import { pixelRatio, quality } from './quality.js';
import { Mailbox, shareCode } from './mailbox.js';
import { inbox } from './cloud.js';
import { HOP_THU as M } from '../noi-dung.js';

const SKY = { sang: ['#2b2a5a', '#ff9e7a', '#ffd9a0'], trua: ['#4ea6f2', '#a9dcff', '#fff1dc'], chieu: ['#43489e', '#ff9468', '#ffd08a'], toi: ['#0b0c2a', '#2a1650', '#5a2a6a'], khuya: ['#05061a', '#120c33', '#2a1848'] };
const LINE1 = 'Đến đây là phải kết thúc rồi!';
// Mốc thời gian (giây). Lời chúc rơi liền sau câu đầu, không để khoảng lặng kẻo người chơi tưởng hết
const T = { sky: 1.2, sun: 1.6, town: 2.2, lamps: 4, folk: 4.6, line1: 5.8 }, STEP1 = 0.11, STEP2 = 0.08;

// Chữ rơi từng chữ, mỗi dòng thơ (cách bằng \n) là một hàng. Trả về lúc chữ cuối bắt đầu rơi
const words = (box, text, at, step) => { let i = 0; for (const line of text.split('\n')) { const row = el('div', 'ln'); for (const w of line.split(' ')) { const s = el('span', '', w); s.style.setProperty('--d', (at + i++ * step).toFixed(2) + 's'); row.append(s, ' '); } box.append(row); } return at + (i - 1) * step; };

// mail: { load, onReply, onShare, ma } để hiện hộp thư dưới lời chúc
export function ending(name, actions, { photos = [], hat = 'santa', calm = false, hour = new Date().getHours(), mail } = {}) {
  const { scene, text } = greet(hour, name), night = scene === 'toi' || scene === 'khuya';
  const flat = text.replace(/\n/g, ' '), box = el('section', `ending ${scene}${calm ? ' fast' : ''}`), c = el('canvas'), say = el('h2', 'falling'), row = el('div', 'post-actions');
  c.setAttribute('aria-hidden', 'true'); say.tabIndex = -1; say.setAttribute('aria-label', LINE1 + ' ' + flat);
  const l1 = el('div', 'l1'), l2 = el('div', 'l2'); l1.setAttribute('aria-hidden', 'true'); l2.setAttribute('aria-hidden', 'true');
  const line2 = words(l1, LINE1, T.line1, STEP1) + 0.35, done = words(l2, text, line2, STEP2) + 0.7; say.append(l1, l2);
  row.style.setProperty('--d', done + 's');
  row.append(...actions.map(([label, f, cls]) => button(label, f, cls)));
  box.append(c, say);
  // Hộp thư: bấm vào thì khung hình kéo lại gần cây thông, thư treo lắc lư trên cây
  if (mail) {
    const got = mail.load().catch(() => ({ letters: [], failed: true })), mb = new Mailbox({ get village() { return v; } }, box, calm);
    box.openMail = async () => { const r = await got; mb.open({ name, letters: r.letters, failed: r.failed, onStart: () => {}, start: M.quay, onReply: mail.onReply, ...(mail.ma && { empty: M.chuaCo.replace('{mã}', mail.ma), share: () => shareCode(mail.ma, s => mb.toast(s)), shareLabel: M.chiaSe }) }); };
    const call = button('', () => box.openMail(), 'mail-call');
    call.append(el('span', 'icon', '📬'), el('span', '', M.goi)); call.style.setProperty('--d', done + 's');
    got.then(r => { const seen = inbox.seen(), n = r.letters.filter(l => !seen.has(l.id)).length; if (n) call.append(el('b', '', M.moi.replace('{số}', n))); });
    box.append(call);
  }
  box.append(row);

  let W, H, x, v, sky, fx, au, bigWin, start = performance.now(), last = start, skip = 0;
  const fit = () => {
    W = innerWidth; H = innerHeight; const d = pixelRatio(W, H, devicePixelRatio); c.width = W * d; c.height = H * d;
    x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); v = new Village(W, H, d, { noSky: true }); bigWin = Array.from({ length: 6 }, (_, i) => v.wins.filter(q => q.house === i).sort((a, b) => b.w * b.h - a.w * a.h)[0]); /* cửa sổ lớn nhất mỗi nhà, tính một lần */
    const g = x.createLinearGradient(0, 0, 0, v.hz); SKY[scene].forEach((s, i) => g.addColorStop(i / 2, s)); sky = g;
    fx = new Effects(); fx.resize(W, H, Math.min(W, H * 0.56)); fx.calm = calm; au = night ? new Aurora(W, v.hz) : null; readyFolk();
  };
  let fitAt = 0; const onResize = () => { cancelAnimationFrame(fitAt); fitAt = requestAnimationFrame(fit); }; // kéo đổi cỡ cửa sổ chỉ dựng lại làng một lần mỗi khung
  fit(); addEventListener('resize', onResize);
  const raw = () => (performance.now() - start) / 1000, age = () => raw() + skip;
  box.addEventListener('pointerdown', e => { if (!e.target.closest('button')) skip = Math.max(skip, done - raw()); });
  if (calm) skip = done;

  const frame = now => {
    if (!box.isConnected) { removeEventListener('resize', onResize); return; }
    requestAnimationFrame(frame); /* hẹn khung sau trước, lỡ một khung vẽ lỗi thì cảnh vẫn chạy tiếp */
    const t = age(), dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (skip && !box.classList.contains('fast')) box.classList.add('fast');
    x.clearRect(0, 0, W, H);
    const k = s => eio(cl((t - s) / 1.4)), big = v.big, u = Math.min(W, H * 0.56);
    // bầu trời, mặt trời hoặc mặt trăng mọc
    x.globalAlpha = k(T.sky); x.fillStyle = sky; x.fillRect(0, 0, W, H); x.globalAlpha = 1; /* trời phủ kín màn hình, làng mọc lên trên nền trời chứ không trên nền đen */
    if (night) for (let i = 0, n = quality.count(70); i < n; i++) dot(x, (i * 0.618 % 1) * W, (i * 0.377 % 1) * v.hz * 0.9, 1.2 + (i % 3) * 0.6, [255, 246, 230], k(T.sky) * (0.4 + 0.4 * Math.sin(t * 2 + i)));
    const rise = eio(cl((t - T.sun) / 3)), orb = { x: W * 0.78, y: v.hz - rise * (v.hz - H * 0.13), r: u * (night ? 0.06 : 0.075) };
    if (rise > 0) { dot(x, orb.x, orb.y, orb.r * 3.2, night ? [255, 240, 210] : [255, 214, 150], 0.25 * rise); dot(x, orb.x, orb.y, orb.r, night ? [255, 246, 222] : [255, 238, 190], rise); }
    if (au) au.draw(x, calm ? 0 : t, 0.8 * k(T.sun));
    // làng dựng lên từ dưới: nhà gần trước, cây thông sau cùng
    const up = eio(cl((t - T.town) / 2.4)), top = big ? big.by - big.s - u * 0.06 : v.hz - u * 0.3, line = H - up * (H - top);
    if (up > 0) {
      x.save(); try { /* luôn trả lại vùng vẽ, kẻo lỗi một khung làm nửa trên màn hình đứng hình */
      x.beginPath(); x.rect(0, line, W, H - line); x.clip(); x.translate(0, (1 - up) * u * 0.06);
      const lit = i => { const on = eio(cl((t - T.lamps - i * 0.14) / 0.4)); if (scene === 'khuya') { const off = cl((t - done - 1.5 - i * 0.2) / 1.2); return i === 0 ? on : on * (1 - off) + 0.04; } return night ? on : on * 0.35; };
      v.draw(x, calm ? 0 : t, lit);
      // ảnh người chơi trong cửa sổ lớn nhất của mỗi nhà, sáng lên cùng đèn
      photos.slice(0, 6).forEach((p, i) => { if (!p?.width || !p.height) return;
        const w = bigWin[i]; if (!w || w.w < 6) return;
        const a = eio(cl((t - T.lamps - i * 0.14) / 0.6)), s = Math.max(w.w / p.width, w.h / p.height); if (a <= 0) return;
        x.save(); try { x.globalAlpha = a; x.beginPath(); x.rect(w.x, w.y, w.w, w.h); x.clip(); x.drawImage(p, w.x + (w.w - p.width * s) / 2, w.y + (w.h - p.height * s) / 2, p.width * s, p.height * s);
        x.fillStyle = 'rgba(255,190,110,.22)'; x.fillRect(w.x, w.y, w.w, w.h); } finally { x.restore(); }
      });
      } finally { x.restore(); }
      if (up < 1) { const g = x.createLinearGradient(0, line - 30, 0, line + 6); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,250,255,.55)'); x.fillStyle = g; x.fillRect(0, line - 30, W, 36); }
    }
    // người tuyết nhảy và vẫy tay chào, một chú đội đúng chiếc mũ bạn chọn
    const f = eio(cl((t - T.folk) / 1)); if (f > 0) {
      const n = W > H ? 7 : 5, tall = u * 0.2;
      for (let i = 0; i < n; i++) {
        const X = W * (i + 0.5) / n, hop = calm ? 0 : Math.abs(Math.sin(t * 3 + i * 1.3)) * u * 0.025, wave = calm ? 1 : Math.sin(t * 7 + i), Y = H - u * 0.02 - hop + (1 - f) * u * 0.3;
        drawFolk(x, (i * 5 + 2) % 12, X, Y, tall, { arms: i % 2 ? [0.5, 1.2 + 0.5 * wave] : [1.2 + 0.5 * wave, 0.5], turn: Math.sin(t + i) * 0.08, alpha: f });
        if (i === Math.floor(n / 2)) cloudStill(x, make(hat, 900, 3), { x: X, y: Y - tall * 0.98, scale: tall * 0.2, ry: Math.sin(t) * 0.3, rx: -0.2, t }, 2, f);
      }
    }
    if (t > T.folk) { fx.fly(x, t - T.folk - 0.5); fx.shower = calm ? 0 : 0.35 * quality.density; fx.drawFire(x, dt); }
  };
  requestAnimationFrame(frame);
  return box;
}
