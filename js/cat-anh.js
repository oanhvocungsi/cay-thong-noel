// Chọn một tấm ảnh trong hành trình, lấy ngón tay vẽ viền quanh người để cắt ra làm đồ treo cây. Mọi thứ nằm trên máy người chơi
import { CAT_ANH as C } from '../noi-dung.js';
import { el, button } from './story.js';

const TAU = Math.PI * 2, GOLD = '#ffc83d';
// Bỏ bớt điểm sát nhau rồi bo tròn góc (Chaikin), nét vẽ tay run vẫn ra đường cong mượt
export function muot(pts, gap = 0.012) {
  let p = pts.filter((q, i) => !i || Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) > 1e-6), keep = [];
  for (const q of p) if (!keep.length || Math.hypot(q[0] - keep.at(-1)[0], q[1] - keep.at(-1)[1]) >= gap) keep.push(q);
  p = keep; for (let k = 0; k < 2 && p.length > 2; k++) p = p.flatMap((a, i) => { const b = p[(i + 1) % p.length]; return [[a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]]; }); return p;
}
export const dienTich = p => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
const trace = (x, p, k = 1, dx = 0, dy = 0) => { x.beginPath(); p.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](q[0] * k + dx, q[1] * k + dy)); x.closePath(); };

// Cắt theo đường p (đơn vị: bề ngang ảnh = 1), viền vàng, gắn khoen và móc treo. Điểm treo nằm đúng giữa mép trên của tấm vuông
export function catRa(img, p, S = 1000) {
  const xs = p.map(q => q[0]), ys = p.map(q => q[1]), top = p.reduce((a, q) => q[1] < a[1] ? q : a), half = Math.max(top[0] - Math.min(...xs), Math.max(...xs) - top[0]), tall = Math.max(...ys) - top[1];
  const HOOK = 130, edge = S * 0.012, k = Math.min((S / 2 - edge * 2) / half, (S - HOOK - edge * 2) / tall), dx = S / 2 - top[0] * k, dy = HOOK - top[1] * k, c = el('canvas'), x = c.getContext('2d'); c.width = c.height = S; x.imageSmoothingQuality = 'high';
  x.save(); trace(x, p, k, dx, dy); x.clip(); x.drawImage(img, dx, dy, k, k * img.height / img.width); x.restore();
  x.lineJoin = 'round'; for (const [w, f] of [[edge * 2, '#8a5a12'], [edge * 1.5, GOLD], [edge * 0.5, '#fff0b8']]) { trace(x, p, k, dx, dy); x.lineWidth = w; x.strokeStyle = f; x.stroke(); }
  x.lineCap = 'round'; for (const [w, f] of [[13, '#8a5a12'], [9, GOLD], [3, '#fff0b8']]) { x.lineWidth = w; x.strokeStyle = f; x.beginPath(); x.arc(S / 2, HOOK - 22, 22, 0, TAU); x.moveTo(S / 2, HOOK - 44); x.lineTo(S / 2, 8); x.stroke(); }
  c.phu = dienTich(p) * k * k / S / S; return c; // phu: hình chiếm bao nhiêu phần tấm vuông
}

// shots: ảnh trong hành trình { c, mat }. best: tấm chọn sẵn. xong(canvas): đã cắt xong
export function catAnh({ shots, best, calm = false, xong }) {
  const box = el('section', 'cat-anh'), title = el('h2', '', C.tieuDe), tip = el('p', 'cat-tip', C.goiY), stage = el('div', 'cat-khung'), cv = el('canvas'), x = cv.getContext('2d'), row = el('div', 'cat-nut'), strip = el('div', 'cat-dai');
  title.tabIndex = -1; tip.setAttribute('aria-live', 'polite'); cv.setAttribute('aria-label', C.goiY);
  let shot = best || shots[0], raw = [], path = null, drawing = false, W = 1, H = 1, ink = null, t0 = performance.now();
  const ready = () => { doneB.classList.toggle('mo', !path); again.disabled = !path && !raw.length; };
  const clear = () => { raw = []; path = null; tip.textContent = C.goiY; t0 = performance.now(); ready(); };
  const again = button(C.lai, clear, 'quiet'), whole = button(C.caAnh, () => { // cả ảnh, bo góc
    const h = shot.c.height / shot.c.width, r = 0.07, a = (cx, cy, s) => Array.from({ length: 7 }, (_, i) => [cx + Math.cos(s + i / 6 * TAU / 4) * r, cy + Math.sin(s + i / 6 * TAU / 4) * r]);
    raw = []; path = [...a(r, r, Math.PI), ...a(1 - r, r, -Math.PI / 2), ...a(1 - r, h - r, 0), ...a(r, h - r, Math.PI / 2)]; tip.textContent = C.du; ready();
  }, 'quiet'), doneB = button(C.xong, () => { if (!path) { tip.textContent = C.chua; return; } xong(catRa(shot.c, path)); }, 'xong');
  shots.forEach(s => { const b = button('', () => { shot = s; mark(); clear(); }), t = el('canvas'), h = 128, w = Math.round(h * Math.min(1.4, s.c.width / s.c.height)), q = Math.max(w / s.c.width, h / s.c.height); t.width = w; t.height = h; t.getContext('2d').drawImage(s.c, (w - s.c.width * q) / 2, (h - s.c.height * q) / 2, s.c.width * q, s.c.height * q); b.setAttribute('aria-label', s.label || C.tieuDe); b.append(t); b.shot = s; strip.append(b); });
  const mark = () => [...strip.children].forEach(b => b.setAttribute('aria-pressed', b.shot === shot)); mark();
  const at = e => { const r = cv.getBoundingClientRect(); return [Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), Math.max(0, Math.min(H / W, (e.clientY - r.top) / r.width))]; };
  cv.onpointerdown = e => { if (!e.isPrimary) return; drawing = true; path = null; raw = [at(e)]; ink = raw[0]; try { cv.setPointerCapture(e.pointerId); } catch {} e.preventDefault(); };
  cv.onpointermove = e => { if (!drawing || !e.isPrimary) return; for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) raw.push(at(q)); ink = raw.at(-1); };
  cv.onpointerup = cv.onpointercancel = () => { if (!drawing) return; drawing = false; ink = null; const p = muot(raw); if (p.length > 8 && dienTich(p) > 0.012) { path = p; raw = []; tip.textContent = C.du; } else { raw = []; tip.textContent = C.nho; } ready(); };
  const paint = now => {
    if (!box.isConnected) return; requestAnimationFrame(paint);
    const img = shot.c, d = Math.min(2, devicePixelRatio || 1), room = stage.getBoundingClientRect(), fit = Math.min(room.width / img.width, room.height / img.height), w = Math.round(img.width * fit), h = Math.round(img.height * fit); if (w < 2) return;
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = w * d; cv.height = h * d; cv.style.width = w + 'px'; cv.style.height = h + 'px'; } W = w; H = h; x.setTransform(d, 0, 0, d, 0, 0);
    const line = path || raw, t = (now - t0) / 1000; x.drawImage(img, 0, 0, w, h); if (line.length) { x.fillStyle = 'rgba(255,255,255,.55)'; x.fillRect(0, 0, w, h); }
    if (line.length > 2) { x.save(); trace(x, line, w); x.clip(); x.drawImage(img, 0, 0, w, h); x.restore(); }
    x.lineJoin = x.lineCap = 'round';
    const pen = (p, close) => { for (const [lw, f] of [[7, 'rgba(90,50,0,.55)'], [4.5, GOLD], [1.5, '#fff3c4']]) { x.lineWidth = lw; x.strokeStyle = f; x.beginPath(); p.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](q[0] * w, q[1] * w)); if (close) x.closePath(); x.stroke(); } };
    if (line.length > 1) pen(line, !!path);
    if (raw.length > 6) { const a = raw[0], b = raw.at(-1); x.setLineDash([7, 8]); x.lineWidth = 2.5; x.strokeStyle = GOLD; x.beginPath(); x.moveTo(b[0] * w, b[1] * w); x.lineTo(a[0] * w, a[1] * w); x.stroke(); x.setLineDash([]); }
    if (!line.length) { // chưa vẽ: ngón tay mẫu đi một vòng quanh người
      const m = shot.mat || [0.3, 0.2, 0.7, 0.55], cx = (m[0] + m[2]) / 2 * w, cy = Math.min(h * 0.62, (m[1] + m[3]) / 2 * h + (m[3] - m[1]) * h * 0.25), rx = Math.min(w * 0.44, (m[2] - m[0]) * w * 0.75 + 14), ry = Math.min(h * 0.36, (m[3] - m[1]) * h * 0.95 + 14), k = calm ? 0.8 : Math.min(1, (t % 3.2) / 2.5), g = -Math.PI / 2 + k * TAU;
      x.setLineDash([9, 9]); x.lineWidth = 4; x.strokeStyle = GOLD; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, -Math.PI / 2, g); x.stroke(); x.setLineDash([]); x.font = '34px system-ui, sans-serif'; x.textAlign = 'center'; x.fillText('👆', cx + Math.cos(g) * rx + 4, cy + Math.sin(g) * ry + 32);
    }
    if (ink && drawing) { // kính lúp: ngón tay che mất chỗ đang vẽ nên phóng to ở góc trên
      const R = Math.min(56, w * 0.2), X = ink[0] < 0.5 ? w - R - 8 : R + 8, Y = R + 8, z = 2.2; x.save(); x.beginPath(); x.arc(X, Y, R, 0, TAU); x.fillStyle = '#1b0f33'; x.fill(); x.clip(); x.translate(X - ink[0] * w * z, Y - ink[1] * w * z); x.scale(z, z); x.drawImage(img, 0, 0, w, h); x.lineWidth = 2.4; x.strokeStyle = GOLD; x.beginPath(); raw.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](q[0] * w, q[1] * w)); x.stroke(); x.restore();
      x.lineWidth = 3; x.strokeStyle = GOLD; x.beginPath(); x.arc(X, Y, R, 0, TAU); x.stroke();
    }
  };
  stage.append(cv); row.append(whole, again, doneB); box.append(title, tip, stage, strip, row); strip.hidden = shots.length < 2; ready(); requestAnimationFrame(paint);
  return box;
}
