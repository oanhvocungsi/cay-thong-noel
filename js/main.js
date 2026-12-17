// Mạch chính: mở đầu -> nhập tên -> sáu cảnh cử chỉ -> cây mang tên -> lưu, chia sẻ, chơi lại
import { LOI_CHUC, NHAC } from '../noi-dung.js';
import { Intro } from './intro.js';
import { Tracker } from './tracker.js';
import { drawGuide, warmGuide } from './guide.js';
import { coverMap, crownPose, PoseFilter, basis } from './head.js';
import { match, Hold } from './gestures.js';
import { make, cl, eio, TAU } from './shapes.js';
import { checkName, cleanName } from './names.js';
import { Tree } from './tree.js';
import { makeCard, saveCard, inApp } from './card.js';

const $ = s => document.querySelector(s), cam = $('#cam'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, DEBUG = new URLSearchParams(location.search).has('thongso');
const STEPS = [
  { shape: 'crown', look: 1.6 },
  { shape: 'star', hand: 'v', how: 'Giơ hai ngón tay chữ V' },
  { shape: 'snowman', hand: 'point', how: 'Giơ một ngón trỏ lên' },
  { shape: 'globe', hand: 'palms', how: 'Xòe hai bàn tay' },
  { shape: 'heart', hand: 'heart', how: 'Ghép hai tay thành hình tim, hoặc bắn tim bằng một tay' },
  { shape: 'gift', hand: 'thumbs', how: 'Giơ hai ngón cái', look: 2 }
];
const SIZE = { dust: 0.3, star: 0.25, snowman: 0.235, globe: 0.27, heart: 0.24, gift: 0.22 }, RX = { gift: -0.42, globe: -0.16 };
const LOOK = 3, WAIT = 8, MORPH = 1.5;

const tracker = new Tracker(), hold = new Hold(0.35), filter = new PoseFilter(), hc = $('#hand'), hx = hc.getContext('2d'), tc = $('#tree'), tx = tc.getContext('2d');
const intro = new Intro($('#movie'), $('#night'), showForm);
let loaded = null, stage = null, W = 1, H = 1, mode = 'intro', touch = false, name = '', step = 0, phase = '', clock = 0, t = 0, last = 0, turn = 0, denied = 0, log = [];
let sayTop = 0, chin = 0, tuck = 0, face = null, faceAt = -9, hands = [], handAt = 0, crownM = 0, crowned = 0, burst = 0, flash = null, gapSum = 0, gaps = 0, cap = 2, total = { time: 0, frames: 0 }, stream = null, toastTimer;
let tree = null, treeT = 0, from = null, giftAt = null, ended = false, card = null;
// Phần hạt tải riêng, để mở đầu không phải chờ. Máy không chạy được thì đi thẳng tới cây.
const stageReady = import('./particles.js').then(m => { loaded = new m.Stage($('#gl')); $('#gl').addEventListener('webglcontextlost', () => { loaded = stage = null; $('#gl').hidden = true; if (mode === 'play') startTree(); }); }).catch(e => console.warn('Không chạy được phần hạt:', e));

function resize() {
  W = innerWidth; H = innerHeight; const d = Math.min(2, devicePixelRatio || 1); loaded?.resize(cap);
  hc.width = W * d; hc.height = H * d; hx.setTransform(d, 0, 0, d, 0, 0); if (mode === 'intro') intro.resize(W, H, d);
  face = null; chin = sayTop = 0; filter.p = null; if (tree) buildTree(); // xoay máy thì tọa độ cũ không còn đúng
}
addEventListener('resize', resize); resize();
const wide = () => W > H * 1.1; // màn hình ngang: hướng dẫn bên trái, hình bên phải, chừa mặt ở giữa
const unit = () => Math.min(W, H * 0.56);
// Bàn tay hướng dẫn luôn nằm trên dòng chữ, kể cả khi màn hình thấp
const handAtY = U => { const top = $('#ask').hidden ? 0 : $('#say').offsetTop + $('#ask').offsetTop; if (top) sayTop = top; return Math.min(H * 0.765, (sayTop || H) - U * 0.56 * 0.45); };
function toast(s, time = 4) { $('#toast').textContent = s; $('#toast').classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('#toast').classList.remove('on'), time * 1000); }

function view(shape) {
  if (wide()) return { ...turnOf(shape), x: W * (chin ? 0.77 : 0.5), y: H * (shape === 'gift' ? 0.6 : 0.56), scale: unit() * SIZE[shape] };
  const U = unit(), scale = U * SIZE[shape] * (1 - 0.36 * tuck), low = H * (0.67 - 0.095 * tuck); // nằm dưới cằm để không che mặt
  const free = Math.min(H * (shape === 'gift' ? 0.545 : 0.5), handAtY(U) - U * 0.2 - scale * 0.95), y = chin ? Math.min(low, Math.max(free, chin + scale * (shape === 'gift' ? 1.35 : 1.05))) : free;
  return { ...turnOf(shape), x: W / 2, y, scale };
}
function turnOf(shape) { const sway = calm ? 0 : Math.sin(t * 0.7) * 0.4; return { ry: shape === 'gift' ? -0.55 + sway * 0.35 : shape === 'dust' ? t * 0.3 : sway, rx: RX[shape] || -0.06 }; }

// ---- Mở đầu và nhập tên
function showForm() { $('#pass').hidden = $('#light').hidden = true; $('#form').hidden = false; if (matchMedia('(pointer: fine)').matches) $('#name').focus(); }
function note(s, bad) { $('#note').textContent = s; $('#note').className = bad ? 'bad' : ''; $('#name').setAttribute('aria-invalid', !!bad); }
function takeName() {
  const e = checkName($('#name').value); if (e) { note(e, true); $('#name').focus(); return false; }
  name = cleanName($('#name').value); $('#name').value = name; card = null; music?.play().catch(() => {}); $('#mute').hidden = !music; return true;
}
$('#light').onclick = () => { $('#light').hidden = true; $('#pass').hidden = false; intro.play(); }; $('#pass').onclick = () => intro.jump();
$('#form').addEventListener('submit', e => { e.preventDefault(); if (takeName()) openCamera(); });
$('#nocam').onclick = () => { if (takeName()) play(true); };
$('#copy').onclick = () => copyLink(); $('#inapp').hidden = !inApp;
$('#name').addEventListener('input', () => { if ($('#note').className && !checkName($('#name').value)) note('Mình sẽ xin bật camera để đội vương miện cho bạn. Hình chỉ được xử lý trên máy này.'); });

// ---- Mạch cảnh
async function play(withTouch) {
  if (mode !== 'intro') return; mode = 'wait'; await Promise.all([Promise.race([stageReady, new Promise(r => setTimeout(r, 8000))]), document.fonts.load('40px "Cherry Bomb One"', name.toLocaleUpperCase('vi')).catch(() => {})]);
  touch = withTouch; step = 0; phase = 'form'; clock = 0; crownM = crowned = 0; log = []; total = { time: 0, frames: 0 }; filter.p = null; tree = null; from = null; hold.reset(); document.activeElement?.blur();
  $('#intro').classList.add('off'); setTimeout(() => { if (mode !== 'intro') $('#intro').hidden = true; }, 900); tc.hidden = true; hx.clearRect(0, 0, W, H);
  stage = loaded; if (!stage) return startTree(); mode = 'play'; stage.resize(cap); $('#gl').style.opacity = 1;
  stage.crown.shape('A', 'dust'); stage.crown.shape('B', 'crown'); stage.main.shape('A', 'dust'); stage.main.shape('B', 'star'); stage.main.set({ m: 0, alpha: 0, open: 0 });
  stage.snow.visible = stage.gold.visible = false; stage.gold.u.fade.value = 1;
}
function next() {
  if (step + 1 >= STEPS.length) return startTree();
  const S = STEPS[++step]; if (step > 1) { stage.main.shape('A', STEPS[step - 1].shape); stage.main.shape('B', S.shape); stage.main.set({ m: 0, open: 0 }); }
  phase = 'ask'; clock = 0; hold.reset(); hands = []; $('#ask').hidden = false; $('#how').textContent = S.how; $('#skip').classList.remove('on');
  if (step === STEPS.length - 1) buildTree(); // dựng cây sẵn trong lúc chờ, để lúc mở quà không khựng
}
function pass(how) { // làm đúng, hoặc chạm để qua
  if (phase !== 'ask' || mode !== 'play') return; log.push(`${STEPS[step].hand}: ${how === 'tay' ? clock.toFixed(1) + ' giây' : 'chạm'}`);
  phase = 'form'; burst = 0; flash = STEPS[step].hand; clock = 0; $('#ask').hidden = true; $('#how').textContent = '';
}
$('#skip').onclick = () => pass('chạm');

// ---- Camera
async function openCamera() {
  const go = $('#go'); go.disabled = true; tracker.start();
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error(), { name: 'NoCamera' });
    stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 } } });
    cam.srcObject = stream; await cam.play(); document.body.classList.add('live');
    stream.getVideoTracks()[0]?.addEventListener('ended', () => { if (mode === 'play') { stopCamera(); touch = true; toast('Camera vừa tắt. Bạn chạm để đi tiếp nhé.', 6); } }); await play(false);
  } catch (e) {
    stopCamera();
    if (e.name === 'NotAllowedError' && !denied++) { note('Camera đang bị chặn. Bạn cho phép camera trong cài đặt của trình duyệt rồi thử lại, hoặc chơi không cần camera.', true); go.textContent = 'Thử bật lại camera'; }
    else { play(true); toast({ NotReadableError: 'Camera đang được ứng dụng khác dùng. Bạn chơi bằng cách chạm nhé.', NotFoundError: 'Máy này không có camera. Bạn chơi bằng cách chạm nhé.', NotAllowedError: 'Chưa bật được camera. Bạn chơi bằng cách chạm nhé.' }[e.name] || 'Trình duyệt này không mở được camera. Bạn chơi bằng cách chạm nhé.', 6); }
  }
  go.disabled = false;
}
function stopCamera() { stream?.getTracks().forEach(k => k.stop()); stream = null; cam.srcObject = null; document.body.classList.remove('live'); face = null; hands = []; }
tracker.onFace = f => { if (f && !touch && stream) { face = crownPose(f, coverMap(cam.videoWidth, cam.videoHeight, W, H)); faceAt = t; } };
tracker.onHands = h => {
  hands = h; const dt = Math.min(0.2, t - handAt); handAt = t; if (mode !== 'play' || phase !== 'ask' || touch) return;
  if (hold.add(match(STEPS[step].hand, h, cam.videoWidth / cam.videoHeight), dt)) pass('tay');
};

// ---- Cây mang tên
function buildTree() {
  const d = Math.min(cap, devicePixelRatio || 1, Math.sqrt(4e6 / (W * H))), foot = H - $('#end').offsetTop;
  tc.width = W * d; tc.height = H * d; tx.setTransform(d, 0, 0, d, 0, 0); tree = new Tree({ name, wish: LOI_CHUC, w: W, h: H, d, foot, scale: cap > 1.5 ? 1 : 0.65 });
}
function startTree() {
  if (!tree) buildTree(); mode = 'tree'; phase = ''; flash = null; hx.clearRect(0, 0, W, H); treeT = 0; from = null; ended = false; giftAt = stage && view('gift'); $('#ask').hidden = true; tc.hidden = false; tc.style.opacity = 0; $('#wish').textContent = `${LOI_CHUC} Cây thông xếp từ tên ${name}.`;
}
function finish() { ended = true; tc.setAttribute('aria-label', `Cây thông xếp từ tên ${name}`); const end = $('#end'); end.inert = false; end.classList.add('on'); $('#wish').focus({ preventScroll: true }); setTimeout(() => { if (ended) getCard().catch(() => {}); }, 1500); }
const getCard = () => card ||= makeCard(name, LOI_CHUC).catch(e => { card = null; throw e; });
$('#save').onclick = async () => {
  $('#save').disabled = true;
  try { const blob = await getCard(), r = await saveCard(blob, name); if (r === 'saved') toast('Đã tải ảnh xuống'); if (r === 'show') showPhoto(blob); } catch { toast('Chưa tạo được ảnh. Bạn chụp màn hình giúp mình nhé.'); }
  $('#save').disabled = false;
};
function showPhoto(blob) { const img = $('#photo img'); if (img.src) URL.revokeObjectURL(img.src); img.src = URL.createObjectURL(blob); $('#photo').showModal(); }
$('#close').onclick = () => $('#photo').close();
const link = location.origin + location.pathname;
async function copyLink() { try { await navigator.clipboard.writeText(link); toast('Đã sao chép link'); } catch { toast(`Bạn sao chép link này nhé: ${link}`, 10); } }
$('#share').onclick = async () => {
  if (!navigator.share) return copyLink();
  try { await navigator.share({ title: document.title, text: 'Mình vừa có cây thông mang tên mình. Thử tên của bạn nhé!', url: link }); } catch (e) { if (e.name !== 'AbortError') copyLink(); }
};
$('#again').onclick = () => { // giữ tên cũ trong ô, không phát lại video
  ended = false; mode = 'intro'; denied = 0; $('#end').inert = true; $('#end').classList.remove('on'); $('#go').textContent = 'Bắt đầu'; note('Mình sẽ xin bật camera để đội vương miện cho bạn. Hình chỉ được xử lý trên máy này.');
  $('#intro').hidden = false; intro.resize(W, H, Math.min(2, devicePixelRatio || 1)); requestAnimationFrame(() => $('#intro').classList.remove('off')); if (matchMedia('(pointer: fine)').matches) $('#name').select();
};

// ---- Nhạc nền
const music = NHAC ? Object.assign(new Audio(NHAC), { loop: true, volume: 0.45, preload: 'auto' }) : null;
$('#mute').onclick = e => { music.muted = !music.muted; e.currentTarget.textContent = music.muted ? 'Bật nhạc' : 'Tắt nhạc'; e.currentTarget.setAttribute('aria-pressed', music.muted); };

// ---- Mỗi khung hình
function headPose(dt) { // bám theo mặt, mất mặt quá 1 giây thì về giữa phía trên
  const rest = { x: W / 2, y: H * 0.2, scale: unit() * 0.17, ex: [1, 0, 0], ey: [0, 1, 0], ez: [0, 0, 1] }, seen = face && t - faceAt < 1; return { seen, pose: filter.push(seen ? face : rest, dt) };
}
const wobble = () => calm ? 0 : Math.sin(t * 0.8) * 0.1;
function updatePlay(dt) {
  const S = STEPS[step], U = unit(); if (stream && !tracker.busy) tracker.send(phase === 'ask' && tracker.ready.hand && turn++ % 3 ? 'hand' : 'face', cam);
  const { seen, pose } = headPose(dt), slow = 1 - Math.exp(-dt * 3.5);
  chin = touch ? 0 : seen ? (chin ? chin + (face.chin - chin) * slow : face.chin) : chin; tuck += ((chin && !wide() && phase === 'ask' ? 1 : 0) - tuck) * slow;
  if (crownM < 1 && (seen || touch || clock > 5)) { if (!crownM && seen) filter.p = face; crownM = Math.min(1, crownM + dt / MORPH); }
  const cv = { ...pose, frame: pose, rx: -0.2, ry: wobble() }; stage.crown.put('B', cv); stage.crown.put('A', { ...cv, scale: pose.scale * 1.7, ry: t * 0.3 });
  stage.crown.set({ t, m: crownM, spread: calm ? 0 : U * 0.12, size: Math.max(4.2, pose.scale * 0.092), alpha: Math.min(1, crownM + (step ? 1 : cl(clock * 1.5))) });

  const M = stage.main, was = step > 1 ? STEPS[step - 1].shape : 'dust', to = step ? S.shape : 'star', A = view(was), B = view(to), m = step && phase !== 'ask' ? Math.min(1, clock / MORPH) : 0, after = clock - MORPH;
  if (to === 'heart' && after > 0 && !calm) { const p = x => Math.exp(-(((after - x) * 7) ** 2)); B.scale *= 1 + 0.2 * (p(0.35) + 0.6 * p(0.62) + p(1.35) + 0.6 * p(1.62)); }
  const open = to === 'gift' && phase !== 'ask' ? eio(cl((after - 0.6) / 0.55)) : 0;
  M.put('A', A); M.put('B', B); M.set({ t, m, open, spread: calm ? 0 : U * 0.24, size: U * 0.0185 * (1 - 0.25 * tuck), alpha: M.u.alpha.value + ((step ? 1 : 0) - M.u.alpha.value) * (1 - Math.exp(-dt * 3)) });
  // tuyết rơi từ cảnh người tuyết, bị cuốn vào quả cầu ở cảnh sau
  const q = to === 'globe' ? eio(m) : 0, snow = step && to === 'snowman' ? cl(m * 1.5 - 0.3) : to === 'globe' ? 1 : 0; stage.snow.visible = snow > 0 && q < 1;
  Object.entries({ t, amount: snow, pull: q, size: U * 0.02 }).forEach(([k, v]) => (stage.snow.u[k].value = v)); stage.snow.u.hub.value.set(B.x, B.y, 0);
  if (open > 0.2) goldFrom(B, after - 0.75);

  if (phase === 'ask') { if ((clock > WAIT || touch && clock > 1.2 || tracker.failed) && !$('#skip').classList.contains('on')) $('#skip').classList.add('on'); }
  else if (step ? m >= 1 && after > (S.look || LOOK) : crownM >= 1 && (crowned += dt) > S.look) next();
  drawHand(dt, U);
}
function goldFrom(B, since) { const g = stage.gold; g.visible = true; g.u.since.value = since; g.u.size.value = unit() * 0.022; g.u.hub.value.set(B.x, B.y - B.scale * 0.35, B.scale * 0.8); }
function updateTree(dt) {
  treeT += dt; const T = tree.T, tt = calm ? T.end : treeT, U = unit(), still = tt < 0.9; tc.style.opacity = eio(cl(treeT / 1.5));
  if (still && stream && !tracker.busy) tracker.send('face', cam); if (stream && treeT > 1.6) stopCamera(); // trời đã che kín hình, tắt camera
  if (stage) {
    if (still || !from) from = headPose(dt).pose; const c = tree.crownAt(tt, from), a = -0.16 * c.u, mix = (p, q) => p.map((v, i) => v + (q[i] - v) * c.v);
    const spin = tt > T.land || tt < T.crown ? 0 : c.u * TAU, v = { x: c.x, y: c.y, scale: c.scale, frame: basis(mix(from.ex, [Math.cos(a), Math.sin(a), 0]), mix(from.ey, [-Math.sin(a), Math.cos(a), 0])), rx: -0.2 - 0.08 * c.u, ry: wobble() + spin };
    stage.crown.put('A', v); stage.crown.put('B', v); stage.crown.set({ t, m: 1, spread: 0, size: Math.max(3.6, c.scale * 0.092), alpha: 1 });
    // hộp quà trượt xuống gốc rồi tan vào cây, hạt vàng tắt dần
    const k = eio(cl(treeT / 1.1)), B = { ...view('gift') }; for (const [p, q] of [['x', tree.cx], ['y', tree.groundY - U * 0.06], ['scale', U * 0.11]]) B[p] = giftAt[p] + (q - giftAt[p]) * k;
    const gone = 1 - cl((treeT - 1.1) / 0.8); stage.main.put('A', B); stage.main.put('B', B); stage.main.set({ t, m: 1, open: 1, alpha: gone, size: U * 0.0185 * (1 - 0.45 * k) });
    stage.snow.visible = false; goldFrom(B, STEPS.at(-1).look - 0.75 + treeT); stage.gold.u.fade.value = gone; stage.gold.visible = gone > 0;
  }
  tree.draw(tx, tt, stage ? from : null); if (!ended && tt > T.greet) finish();
}
function drawHand(dt, U) {
  hx.clearRect(0, 0, W, H); const x = W * (wide() ? 0.23 : 0.5), y = handAtY(U), z = U * 0.56;
  if (phase === 'ask') { // gập ngón rồi duỗi, lặp lại chậm
    const k = (Math.max(0, clock - 1.1) % 3.2) / 3.2; drawGuide(hx, STEPS[step].hand, x, y, z, { gather: eio(cl(clock)), fold: calm ? 1 : eio(cl(k * 4)) * (1 - eio(cl((k - 0.82) / 0.18))), burst: 0 }, t);
  } else if (flash) { burst += dt / 0.6; if (burst >= 1) flash = null; else drawGuide(hx, flash, x, y, z, { gather: 1, fold: 1, burst }, t); }
}
function update(dt) {
  t += dt; clock += dt; if (!$('#intro').hidden) intro.draw(t, dt);
  if (mode === 'play') updatePlay(dt); else if (mode === 'tree') updateTree(dt); if (stage && mode !== 'intro') stage.render();
}
function loop(now) {
  const gap = (now - last) / 1000; last = now;
  if (gap < 0.5 && mode !== 'intro' && mode !== 'wait') { // bỏ qua quãng trang bị ẩn
    total.time += gap; total.frames++; gapSum += gap; gaps++;
    if (gaps >= 120) { if (gapSum / gaps > 0.026 && cap > 1) { cap = cap > 1.5 ? 1.5 : 1; stage?.resize(cap); if (mode === 'tree') buildTree(); } gapSum = gaps = 0; } // máy yếu thì giảm độ nét trước
  }
  update(Math.min(0.05, gap)); requestAnimationFrame(loop);
}
requestAnimationFrame(n => { last = n; requestAnimationFrame(loop); });

// ---- Tải ngầm: video trước, rồi tới phần nhận diện. Máy bật tiết kiệm dữ liệu thì chỉ tải khi mở camera
const movie = $('#movie'), prepare = () => { if (!navigator.connection?.saveData) tracker.start(); }; let prepared = false; const once = () => { if (!prepared) { prepared = true; prepare(); } };
movie.readyState > 3 ? once() : movie.addEventListener('canplaythrough', once); setTimeout(once, 4000);
stageReady.then(() => {
  const warm = [...STEPS.slice(1).map(s => () => warmGuide(s.hand))]; if (loaded) warm.push(...STEPS.map(s => () => make(s.shape, s.shape === 'crown' ? loaded.crown.n : loaded.main.n, s.shape === 'crown' ? 3 : 9)), () => loaded?.r.compile(loaded.scene, loaded.cam));
  (function idle() { const f = warm.shift(); if (f) { f(); setTimeout(idle, 30); } })();
});

if (DEBUG) { // mở trang với ?thongso để xem tốc độ; chạm vào bảng để sao chép
  const fps = () => total.time ? Math.round(total.frames / total.time) : 0, text = () => [`${fps()} khung/giây, nét x${stage?.r.getPixelRatio() ?? '-'}`, `mặt ${tracker.ms('face') ?? '-'} ms, tay ${tracker.ms('hand') ?? '-'} ms`, `${tracker.where}, ${tracker.kind.hand || 'đang nạp'}${tracker.failed ? ', lỗi ' + tracker.failed : ''}`, `tay: ${hands.map(h => `${h.label || '-'} ${h.score.toFixed(1)}`).join(', ') || '-'}`, ...log].join('\n');
  const box = $('#stats'); box.hidden = false; setInterval(() => (box.textContent = text()), 300); box.onclick = () => navigator.clipboard.writeText(`${text()}\nMàn hình ${W}x${H}\n${navigator.userAgent}`).then(() => toast('Đã sao chép thông số'), () => toast('Bạn chụp màn hình giúp mình nhé.'));
  window.__thu = { update, tracker, intro, get stage() { return stage; }, get s() { return { mode, step, phase, clock, touch, treeT, ended, name, tree, log, seen: t - faceAt, stream: !!stream, hands, hold: hold.value }; } };
}
