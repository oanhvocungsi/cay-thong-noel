// Dải ảnh kiểu photobooth: các tấm chụp trong hành trình xếp dọc trên nền đỏ, có nơ, người tuyết, tên và ngày.
// Bấm nút ở dây ảnh thì dải ảnh được "in" ra từ khe máy, rồi lưu về máy
import { DAY_ANH as C } from '../noi-dung.js';
import { el, button } from './story.js';
import { vungMat } from './photo.js';
import { drawFolk } from './snowfolk.js';
import { veNo } from './shapes.js';

const W = 750, PAD = 38, CW = W - PAD * 2, CH = 600, GAP = 24, TOP = 62, FOOT = 236;

export async function veDai(shots, name, date = new Date()) {
  await Promise.all([document.fonts.load('60px "Cherry Bomb One"', name), document.fonts.load('700 34px "Baloo 2"', 'Giáng')]).catch(() => {});
  const n = shots.length, H = TOP + n * CH + (n - 1) * GAP + FOOT, c = el('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, W * 0.4, H); g.addColorStop(0, '#cf2338'); g.addColorStop(1, '#97112a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  let s = 11; const R = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(255,240,236,${0.12 + R() * 0.3})`; x.beginPath(); x.arc(R() * W, R() * H, 1.5 + R() * 4.5, 0, 7); x.fill(); } // tuyết lấm tấm
  shots.forEach((shot, i) => {
    const Y = TOP + i * (CH + GAP); x.save(); x.shadowColor = 'rgba(60,4,20,.45)'; x.shadowBlur = 18; x.shadowOffsetY = 6; x.fillStyle = '#fff8f0'; x.beginPath(); x.roundRect(PAD, Y, CW, CH, 26); x.fill(); x.restore();
    x.save(); x.beginPath(); x.roundRect(PAD + 9, Y + 9, CW - 18, CH - 18, 19); x.clip(); x.imageSmoothingQuality = 'high'; x.drawImage(shot.c, ...vungMat(shot, (CW - 18) / (CH - 18)), PAD + 9, Y + 9, CW - 18, CH - 18); x.restore();
    if (i < n - 1) drawFolk(x, i * 5 + 1, i % 2 ? PAD + 62 : W - PAD - 62, Y + CH + GAP + 8, 150, { arms: [0.5, 1.4], turn: i % 2 ? 0.08 : -0.08 }); // người tuyết đứng trên mép tấm kế
  });
  x.save(); x.scale(2.1, 2.1); veNo(x, W / 4.2, 30); x.restore();
  x.textAlign = 'center'; x.fillStyle = '#fff8f0'; let z = 84; do { x.font = `${z}px "Cherry Bomb One", sans-serif`; z -= 3; } while (x.measureText(name).width > W - 90 && z > 30); x.fillText(name, W / 2, H - FOOT + 118);
  x.font = '700 36px "Baloo 2", sans-serif'; x.fillStyle = '#ffd98a'; x.fillText(`Giáng sinh ${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`, W / 2, H - FOOT + 178); return c;
}

// luu(blob): lưu hoặc chia sẻ. Trả về khung đã mở
export async function inDai({ box, shots, name, sound, calm, luu }) {
  const c = await veDai(shots, name), d = el('dialog', 'in-dai'), may = el('div', 'may'), giay = el('div', 'giay'), row = el('div', 'cay-nut');
  d.setAttribute('aria-label', C.dai); c.setAttribute('role', 'img'); c.setAttribute('aria-label', `Dải ${shots.length} ảnh của ${name}`); giay.append(c); may.append(el('i', 'khe'), giay);
  const save = button(C.luuDai, () => { save.disabled = true; c.toBlob(async b => { try { await luu(b); } finally { save.disabled = false; } }, 'image/jpeg', 0.93); }); row.append(save, button(C.dongDai, () => d.close(), 'quiet'));
  d.append(may, row); d.addEventListener('close', () => d.remove()); d.addEventListener('click', e => { if (e.target === d) d.close(); }); box.append(d); d.showModal();
  if (calm) return d; // máy in nhả giấy từng nấc, mỗi tấm một nấc
  const n = shots.length, step = 1 / (n + 0.4), key = [{ transform: 'translateY(-100%)' }]; for (let i = 1; i <= n; i++) { const y = `translateY(${(-100 * (1 - i / n)).toFixed(1)}%)`; key.push({ transform: y, offset: (i - 0.35) * step, easing: 'linear' }, { transform: y, offset: i * step, easing: 'cubic-bezier(.3,.1,.3,1)' }); } key.push({ transform: 'none' });
  sound?.whirl(0.55 * n); c.animate(key, { duration: 620 * n, fill: 'backwards', easing: 'cubic-bezier(.3,.1,.3,1)' }).finished.then(() => { if (!d.isConnected) return; sound?.chime(3); c.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-1.6deg)' }, { transform: 'rotate(1deg)' }, { transform: 'rotate(0)' }], { duration: 900, easing: 'ease-in-out' }); }, () => {});
  return d;
}
