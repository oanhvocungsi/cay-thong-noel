// Mạch chính: làng tuyết -> video -> nhập tên -> bảy pha cử chỉ -> cây mang tên -> lưu, chia sẻ, chơi lại
import { LOI_CHUC, NHAC } from '../noi-dung.js';
import { Intro } from './intro.js';
import { Opening } from './opening.js';
import { Music } from './music.js';
import { Effects } from './effects.js';
import { Letter, GIFT } from './letter.js';
import { Tracker } from './tracker.js';
import { drawGuide, warmGuide } from './guide.js';
import { coverMap, crownPose, facePose, PoseFilter, basis } from './head.js';
import { match, nearChin, pointer, Hold, Swipe, Shake } from './gestures.js';
import { make, cloud, dot, cl, eio, TAU, HATS } from './shapes.js';
import { Village } from './village.js';
import { checkName, cleanName } from './names.js';
import { Tree } from './tree.js';
import { makeCard, saveCard, inApp } from './card.js';
import { Photos, SHOT, DONE, PW, PH } from './photo.js';
import { Pile, drawDive, DIVE } from './gifts.js';
import { World } from './world.js';
import { drawFolk } from './snowfolk.js';

const $ = s => document.querySelector(s), cam = $('#cam'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, DEBUG = new URLSearchParams(location.search).has('thongso');
// look: giây ngắm hình trước khi hiện cử chỉ kế tiếp
const STEPS = [
  { id: 'hat' },
  { id: 'hang', hand: 'v', how: 'Giơ hai ngón chữ V', look: 2.6 },
  { id: 'men', hand: 'point', how: 'Giơ một ngón trỏ', look: 1.6, snap: 'Đội quân người tuyết' },
  { id: 'globe', hand: 'palm', how: 'Xòe một bàn tay', look: 5 },
  { id: 'heart', hand: 'heart', how: 'Ghép tim hoặc bắn tim', look: 2.6, snap: 'Thả tim' },
  { id: 'beard', hand: 'chin', how: 'Đưa tay vuốt cằm', look: 1.3, snap: 'Ông già Noel đời mới' },
  { id: 'gift', hand: 'thumb', how: 'Giơ một ngón cái', look: GIFT.look }
];
const SIZE = { globe: 0.25, heart: 0.2, gift: 0.27 }, RX = { gift: -0.42, globe: -0.16 }, WAIT = 8, MORPH = 0.7;
const ASK = 'Mình sẽ xin bật camera để bạn đội mũ Noel. Sẽ có vài tấm ảnh chụp bất ngờ, ảnh chỉ nằm trên máy bạn.';

const tracker = new Tracker(), hold = new Hold(0.35), filter = new PoseFilter(), beardFilter = new PoseFilter(), fx = new Effects(), letter = new Letter(), music = new Music(NHAC), swipe = new Swipe(), okHold = new Hold(0.5), shake = new Shake(), hc = $('#hand'), hx = hc.getContext('2d'), tc = $('#tree'), tx = tc.getContext('2d');
const intro = new Intro($('#movie'), $('#night'), $('#village'), showForm, (i, n) => music.lamp(i, n));
const photos = new Photos(music, calm), pile = new Pile(); let snapAt = null, snapped = false, snapThen = null, snapName = '', diveT = 0, hot = null;
let loaded = null, stage = null, W = 1, H = 1, mode = 'intro', touch = false, name = '', step = 0, phase = '', clock = 0, t = 0, last = 0, turn = 0, denied = 0, log = [];
let sayTop = 0, face = null, beardAt = null, rawFace = null, faceAt = -9, hands = [], handAt = 0, hatM = 1, hat = 0, swiped = 0, shown = '', spot = null, want = null, mainM = 1, beardM = 0, flakes = 0, shaken = false, burst = 0, flash = null, drag = null, gapSum = 0, gaps = 0, cap = 2, total = { time: 0, frames: 0 }, stream = null, toastTimer;
let tree = null, treeT = 0, from = null, giftAt = null, heartAt = null, gulped = false, ended = false, card = null;
// Phần hạt tải riêng, để mở đầu không phải chờ. Máy không chạy được thì đi thẳng tới cây.
const stageReady = import('./particles.js').then(m => { loaded = new m.Stage($('#gl')); $('#gl').addEventListener('webglcontextlost', () => { loaded = stage = null; $('#gl').hidden = true; if (mode === 'play') startTree(); }); }).catch(e => console.warn('Không chạy được phần hạt:', e));

function resize() {
  if (mode === 'intro' && innerWidth === W && document.activeElement === $('#name')) return; // bàn phím điện thoại bật lên, không cần vẽ lại làng
  W = innerWidth; H = innerHeight; fx.calm = calm; fx.lite = cap < 1.5; fx.resize(W, H, unit()); const d = Math.min(2, devicePixelRatio || 1); loaded?.resize(cap);
  hc.width = W * d; hc.height = H * d; hx.setTransform(d, 0, 0, d, 0, 0); if (mode === 'intro') intro.resize(W, H, d);
  face = beardAt = null; sayTop = 0; spot = want = null; filter.p = beardFilter.p = null; if (fx.on.men) lane(fx.lane); if (mode === 'play') backdrop(); if (tree) { buildTree(); placeOpen(); } if (mode === 'world') world.resize(); // xoay máy thì tọa độ cũ không còn đúng
}
const lane = px => document.body.style.setProperty('--lane', `${Math.round(px)}px`);
const wide = () => W > H * 1.1; // màn hình ngang: hướng dẫn nằm bên trái, chừa mặt ở giữa
function unit() { return Math.min(W, H * 0.56); }
addEventListener('resize', resize); resize();
// Bàn tay hướng dẫn luôn nằm trên dòng chữ, kể cả khi màn hình thấp
const handAtY = U => { const top = $('#ask').hidden ? 0 : $('#say').offsetTop + $('#ask').offsetTop; if (top) sayTop = top; return (sayTop || H * 0.8) - U * 0.46 * 0.5; };
function toast(s, time = 4) { $('#toast').textContent = s; $('#toast').classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('#toast').classList.remove('on'), time * 1000); }

const sway = k => calm ? 0 : Math.sin(t * 0.8) * k;
const turnOf = id => ({ ry: id === 'gift' ? -0.55 + sway(0.12) : sway(0.3), rx: RX[id] || -0.06 });

// ---- Mở đầu và nhập tên
function showForm() { $('#pass').hidden = true; opening.stop(); $('#form').hidden = false; music.start(); soundBar(); if (matchMedia('(pointer: fine)').matches) $('#name').focus(); }
function note(s, bad) { $('#note').textContent = s; $('#note').className = bad ? 'bad' : ''; $('#name').setAttribute('aria-invalid', !!bad); }
function takeName() {
  const e = checkName($('#name').value); if (e) { note(e, true); $('#name').focus(); return false; }
  name = cleanName($('#name').value); $('#name').value = name; card = null; music.unlock(); return true;
}
note(ASK);
const opening = new Opening($('#opening'), music, () => intro.play(), calm);
$('#begin').addEventListener('click', () => { // nhờ lần chạm này mà cả tiếng mở đầu lẫn video phát được, kể cả khi video tự chạy ở nhánh chịu phạt
  music.unlock(); const m = $('#movie'); m.play().catch(() => {}); m.pause(); m.currentTime = 0; $('#pass').hidden = false;
}); $('#pass').onclick = () => intro.jump();
$('#form').addEventListener('submit', e => { e.preventDefault(); if (takeName()) openCamera(); });
$('#nocam').onclick = () => { if (takeName()) play(true); };
$('#copy').onclick = () => copyLink(); $('#inapp').hidden = !inApp;
$('#name').addEventListener('input', () => { if ($('#note').className && !checkName($('#name').value)) note(ASK); });

// ---- Mạch cảnh
async function play(withTouch) {
  if (mode !== 'intro') return; mode = 'wait'; await Promise.all([Promise.race([stageReady, new Promise(r => setTimeout(r, 8000))]), document.fonts.load('40px "Cherry Bomb One"', name.toLocaleUpperCase('vi')).catch(() => {})]);
  photos.reset(); touch = withTouch; step = 0; phase = 'hat'; clock = 0; log = []; total = { time: 0, frames: 0 }; filter.p = beardFilter.p = null; tree = null; from = null; hold.reset(); document.activeElement?.blur();
  hat = 0; hatM = 0; swiped = 0; shown = ''; spot = want = null; mainM = 1; beardM = 0; shaken = false; drag = null; fx.clear(); lane(0); fx.resize(W, H, unit());
  $('#intro').classList.add('off'); setTimeout(() => { if (mode !== 'intro') $('#intro').hidden = true; }, 900); tc.hidden = true; hx.clearRect(0, 0, W, H);
  stage = loaded; if (!stage) return startTree(); mode = 'play'; stage.resize(cap); $('#gl').style.opacity = 1;
  stage.crown.shape('A', 'dust'); stage.crown.shape('B', HATS[0].id); stage.beard.shape('A', 'dust'); stage.beard.shape('B', touch ? 'santaFace' : 'beard'); stage.main.shape('A', 'dust'); stage.main.shape('B', 'globe'); stage.main.set({ m: 0, alpha: 0, open: 0 }); stage.beard.set({ alpha: 0 });
  stage.snow.visible = stage.gold.visible = false; stage.gold.u.fade.value = 1; $('#hats').hidden = false; $('#hat-name').textContent = HATS[0].name; markHat(); $('#hat-say').textContent = touch ? 'Vuốt ngang hoặc chạm vào mũ để đổi' : 'Vuốt một ngón tay để đổi mũ'; backdrop(); fx.setName(name); letter.reset(name, calm); heartAt = null; okHold.reset(); hatTip(); dots(); music.chime(0);
}
function dots() { $('#steps').hidden = mode !== 'play'; [...$('#steps').children].forEach((li, i) => (li.className = i < step ? 'done' : i === step ? 'now' : '')); }
// Có camera thì mời giơ tay OK, nút bấm chỉ hiện sau 8 giây. Không có camera thì hiện nút ngay
function hatTip() { $('#hat-tip').hidden = touch; $('#hat-ok').hidden = !touch && clock < WAIT && !tracker.failed; $('#hat-tip').style.setProperty('--p', Math.min(1, okHold.value / okHold.need).toFixed(2)); }
function chooseHat() { if (phase !== 'hat' || mode !== 'play') return; $('#hats').hidden = true; fx.tip = tipAt = null; card = null; log.push(`mũ: ${HATS[hat].name}`); music.chime(1); snap('Chiếc mũ định mệnh', next); }
// Chụp ảnh: khung hình 3:4 quanh mặt, đếm 3 2 1 rồi ghép camera, hạt và hiệu ứng thành một tấm
function snap(label, then) {
  const P = W < H ? { w: Math.min(W * 0.94, H * 0.62), h: 0 } : { w: H * 0.94 * 0.75, h: 0 }; P.h = P.w * 4 / 3; const cx = stream && face ? face.x : W / 2, cy = stream && face ? face.y + (face.chin - face.y) * 0.75 : H * 0.42; P.x = Math.max(0, Math.min(W - P.w, cx - P.w / 2)); P.y = Math.max(0, Math.min(H - P.h, cy - P.h * 0.46));
  if (label === STEPS[2].snap) Object.assign(P, { x: 0, y: 0, w: W, h: H }); // ảnh người tuyết lấy trọn màn hình để đủ mặt cả đàn
  phase = 'snap'; clock = 0; snapAt = P; snapped = false; snapThen = then; snapName = label; photos.begin(P);
}
function shoot(r) {
  const c = document.createElement('canvas'); const k = Math.min(PW / Math.min(r.w, r.h * 0.75), 1180 / Math.max(r.w, r.h)); c.width = Math.round(r.w * k); c.height = Math.round(r.h * k); const x = c.getContext('2d'); x.fillStyle = '#3a2150'; x.fillRect(0, 0, c.width, c.height); x.setTransform(k, 0, 0, k, -r.x * k, -r.y * k);
  if (stream && !touch && cam.videoWidth) { const s = Math.max(W / cam.videoWidth, H / cam.videoHeight), w = cam.videoWidth * s, h = cam.videoHeight * s; x.save(); x.translate(W, 0); x.scale(-1, 1); x.drawImage(cam, (W - w) / 2, (H - h) / 2, w, h); x.restore(); }
  else { if ($('#scene').width) x.drawImage($('#scene'), 0, 0, W, H); if (step < 5) { const deer = HATS[hat].id === 'deer', T = unit() * (deer ? 1.05 : 0.86); drawFolk(x, 6, W / 2, deer ? H * 0.2 + T * 0.567 + unit() * 0.318 : H * 0.2 + T * 0.84, T, { arms: [0.9, 1.5] }); } } // chơi không camera thì người tuyết làm mẫu
  stage.render(); x.drawImage($('#gl'), 0, 0, W, H); x.drawImage(hc, 0, 0, W, H); return c;
}
function updateSnap() { photos.tick(clock); if (!snapped && clock > SHOT) { snapped = true; try { photos.add(shoot(snapAt), snapName); } catch (e) { console.warn('Không chụp được:', e); } buzz(25); } if (clock > DONE) { photos.end(); const f = snapThen; snapThen = null; phase = ''; f?.(); } }
// Pha 1: đổi mũ bằng cách vuốt ngón tay trước camera, vuốt màn hình, phím mũi tên hoặc nút
function changeHat(d) {
  if (mode !== 'play' || phase !== 'hat') return; stage.crown.shape('A', HATS[hat].id); if (!d) return; hat = (hat + d + HATS.length) % HATS.length; stage.crown.shape('B', HATS[hat].id); hatM = 0; swiped++; $('#hat-name').textContent = HATS[hat].name; markHat(); music.tick(); buzz(8);
}
// Bốn nút có hình mũ thật, vẽ bằng hạt
const hatButtons = HATS.map((h, i) => {
  const b = document.createElement('button'), c = document.createElement('canvas'), d = 2; b.type = 'button'; b.className = 'hat'; b.setAttribute('aria-label', h.name); c.width = c.height = 64 * d; b.append(c); b.onclick = () => changeHat(i - hat); $('#hat-row').append(b);
  const x = c.getContext('2d'); x.scale(d, d); cloud(x, make(h.id, 1500, 3), { x: 32, y: h.id === 'bow' ? 38 : h.id === 'santa' ? 40 : h.id === 'deer' ? 29.500 : 37, scale: h.id === 'santa' ? 19 : h.id === 'deer' ? 14 : 22, ry: 0.25, rx: -0.25, t: 1 }, 1.7, 1); return b;
});
function markHat() { hatButtons.forEach((b, i) => b.setAttribute('aria-pressed', i === hat)); } $('#hat-ok').onclick = chooseHat;
addEventListener('keydown', e => { if (phase === 'hat' && mode === 'play') { if (e.key === 'ArrowLeft') changeHat(-1); if (e.key === 'ArrowRight') changeHat(1); } });

// Không có camera: làng tuyết làm nền suốt trò chơi, tối bớt để hạt sáng nổi lên
function backdrop() {
  const c = $('#scene'); c.hidden = !touch; if (!touch) return c.classList.remove('on'); const d = Math.min(2, devicePixelRatio || 1); c.width = W * d; c.height = H * d; const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0);
  new Village(W, H, d).draw(x, 1, 0.85); x.fillStyle = 'rgba(30, 14, 46, .5)'; x.fillRect(0, 0, W, H); requestAnimationFrame(() => c.classList.add('on'));
}
const buzz = ms => { try { navigator.vibrate?.(ms); } catch {} }; // rung nhẹ khi làm đúng, máy không hỗ trợ thì thôi
const TOUCH = { hang: 'Thắp sao lên bầu trời', men: 'Gọi đàn người tuyết', globe: 'Mang quả cầu tuyết tới', heart: 'Thả trái tim nào', beard: 'Đeo râu ông già Noel', gift: 'Mở món quà của bạn' };
function ask(what, text) { phase = what; clock = 0; hold.reset(); $('#say').textContent = text; $('#ask').hidden = false; $('#skip').classList.remove('on'); }
function next() {
  if (step + 1 >= STEPS.length) return startTree();
  const S = STEPS[++step]; hands = []; ask('ask', touch ? TOUCH[S.id] : S.how); dots(); if (S.id === 'gift') buildTree(); // dựng cây sẵn trong lúc chờ, để lúc mở quà không khựng
}
function pass(how) { // làm đúng, hoặc chạm để qua
  if (mode !== 'play' || phase !== 'ask' && phase !== 'shake') return; const S = STEPS[step]; burst = 0; flash = phase === 'shake' ? 'palm' : S.hand; $('#ask').hidden = true;
  if (phase === 'shake') { if (how !== 'tay') { shake.power = 1; storm = 0.5; shook(); } phase = 'show'; clock = 0; shaken = true; fx.start('sled'); music.chime(4); return; }
  log.push(`${S.id}: ${how === 'tay' ? clock.toFixed(1) + ' giây' : 'chạm'}`); if (how === 'tay') buzz(35); phase = 'show'; clock = 0; music.chime(step); show(S.id);
}
function show(id) { // bật hiệu ứng của pha vừa làm đúng, dọn hiệu ứng pha trước
  const M = stage.main, morph = (a, b) => { M.shape('A', a); M.shape('B', b); mainM = 0; M.set({ open: 0 }); };
  if (id !== 'hang') { fx.stop('hang'); fx.stop('sky'); } if (id !== 'heart') fx.stop('flow'); if (id !== 'men') { fx.stop('men'); lane(0); } if (id !== 'globe') fx.stop('sled');
  if (id === 'hang') { fx.start('hang'); fx.start('sky'); } if (id === 'men') { fx.start('men'); lane(fx.lane); } if (id === 'globe') { morph('dust', 'globe'); shake.reset(); shaken = false; storm = 0; lastMine = null; } if (id === 'heart') { morph('globe', 'heart'); fx.start('flow'); } if (id === 'beard') beardM = 0; if (id === 'gift') { morph('dust', 'gift'); gulped = false; }
  shown = id; if (id === 'globe' || id === 'heart') spot = id === 'heart' && spot ? spot : want ? { ...want } : null; if (id === 'gift') spot = null;
}
$('#skip').onclick = () => pass('chạm');

// ---- Camera
async function openCamera() {
  const go = $('#go'); go.disabled = true; tracker.start();
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error(), { name: 'NoCamera' });
    stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 } } });
    cam.srcObject = stream; await cam.play(); document.body.classList.add('live');
    stream.getVideoTracks()[0]?.addEventListener('ended', () => { if (mode !== 'play') return stopCamera(); { stopCamera(); touch = true; stage?.beard.shape('B', 'santaFace'); hatTip(); backdrop(); toast('Camera vừa tắt. Bạn chạm để đi tiếp nhé.', 6); } }); await play(false);
  } catch (e) {
    stopCamera();
    if (e.name === 'NotAllowedError' && !denied++) { note('Camera đang bị chặn. Bạn cho phép camera trong cài đặt của trình duyệt rồi thử lại, hoặc chơi không cần camera.', true); go.querySelector('span').textContent = 'Thử bật lại camera'; }
    else { play(true); toast({ NotReadableError: 'Camera đang được ứng dụng khác dùng. Bạn chơi bằng cách chạm nhé.', NotFoundError: 'Máy này không có camera. Bạn chơi bằng cách chạm nhé.', NotAllowedError: 'Chưa bật được camera. Bạn chơi bằng cách chạm nhé.' }[e.name] || 'Trình duyệt này không mở được camera. Bạn chơi bằng cách chạm nhé.', 6); }
  }
  go.disabled = false;
}
function stopCamera() { stream?.getTracks().forEach(k => k.stop()); stream = null; cam.srcObject = null; document.body.classList.remove('live'); face = beardAt = rawFace = want = null; hands = []; fx.tip = null; }
const camMap = () => coverMap(cam.videoWidth, cam.videoHeight, W, H);
tracker.onFace = (f, count) => { if (mode === 'world') return world.onFace(count || 0); if (f && !touch && stream) { const map = camMap(); rawFace = f; face = crownPose(f, map); beardAt = facePose(f, map); faceAt = t; } };
tracker.onHands = h => {
  hands = h; const dt = Math.min(0.25, t - handAt); handAt = t; if (mode !== 'play' || touch || !stream) return; const aspect = cam.videoWidth / cam.videoHeight, id = STEPS[step].id; if (phase === 'ask' && id === 'globe' ) mine = null; mine = id === 'globe' ? myHand(h, aspect) : null; want = handSpot(id === 'globe' && mine && h.length ? [mine] : h) || want;
  if (phase === 'hat') { const p = pointer(h, aspect)?.lm[8]; if (p) { const [x, y] = camMap()(p.x, p.y); tipAt = [x, y]; const d = swipe.add((1 - p.x) * aspect, p.y, t); if (d) changeHat(d); } else { swipe.lost(); tipAt = null; }
    if (hatM >= 1 && okHold.add(match('ok', h, aspect), dt)) return chooseHat(); }
  if (shown === 'globe' && (phase === 'shake' || phase === 'show') && mine) { const p = mine.lm[9], before = shake.turns.length, jump = lastMine && Math.hypot(p.x - lastMine.x, p.y - lastMine.y) > 0.3; flip = jump ? 3 - flip : flip; lastMine = p; const yes = shake.add(p.x * aspect, p.y, t, flip); if (shake.turns.length > before) shook(); if (yes && phase === 'shake') pass('tay'); }
  if (phase === 'ask' && hold.add(id === 'beard' ? (clock > 0.7 ? nearChin(h, t - faceAt < 2 ? rawFace : null, aspect) : 0) : match(STEPS[step].hand, h, aspect), dt)) pass('tay');
};
let tipAt = null, mine = null, lastMine = null, flip = 1, storm = 0;
const shook = () => { storm = Math.min(1, storm + 0.22); if (spot) fx.puff(spot.x, spot.y, spot.scale, calm ? 5 : 18); }; // mỗi lần lắc, tuyết văng ra và rơi dày thêm
// Bàn tay đang giữ quả cầu: lần đầu lấy tay đang xòe, sau đó theo tay gần chỗ cũ nhất
function myHand(h, aspect) { if (!h.length) return mine; const q = mine?.lm[9], far = a => q ? Math.hypot(a.lm[9].x - q.x, a.lm[9].y - q.y) : match('palm', [a], aspect) ? 0 : 1; return [...h].sort((a, b) => far(a) - far(b))[0]; }
// Chỗ đặt quả cầu và trái tim theo tay. Hai tay thì nằm giữa hai tay, một tay thì nằm ngay trên tay
function handSpot(h) {
  const id = phase === 'ask' ? STEPS[step].id : shown, U = unit(); if (!h.length || id !== 'globe' && id !== 'heart') return null; const map = camMap(), P = (q, i) => map(q.lm[i].x, q.lm[i].y), mid = (...p) => [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length], long = Math.hypot(P(h[0], 0)[0] - P(h[0], 9)[0], P(h[0], 0)[1] - P(h[0], 9)[1]), lim = (v, a, b) => Math.max(a, Math.min(b, v));
  let x, y, scale, roll = 0;
  if (h.length > 1) {
    const a = mid(P(h[0], 0), P(h[0], 9)), b = mid(P(h[1], 0), P(h[1], 9)), gap = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (id === 'heart') { [x, y] = mid(P(h[0], 8), P(h[1], 8), P(h[0], 4), P(h[1], 4)); scale = lim(long * 0.95, U * 0.13, U * 0.24); }
    else { [x, y] = mid(a, b); scale = lim(gap * 0.42, U * 0.17, U * 0.3); roll = Math.atan2((b[1] - a[1]) * Math.sign(b[0] - a[0] || 1), Math.abs(b[0] - a[0])) * 0.8; }
  } else if (id === 'heart') { [x, y] = mid(P(h[0], 4), P(h[0], 8)); scale = lim(long * 0.75, U * 0.1, U * 0.17); y -= scale * 0.9; }
  else { [x, y] = mid(P(h[0], 5), P(h[0], 17)); scale = lim(long * 1.25, U * 0.17, U * 0.25); y -= scale * 0.55; const a = P(h[0], 0), b = P(h[0], 9); roll = Math.atan2(b[0] - a[0], a[1] - b[1]) * 0.8; } // quả cầu nằm trên lòng bàn tay, nghiêng theo tay
  x = lim(x, scale, W - scale); const under = id === 'globe' && face && Math.abs(x - face.x) < face.scale * 0.8 + scale * 0.35 ? face.chin + scale * 0.95 : scale; // quả cầu nằm dưới cằm, không che miệng
  return { x, y: Math.min(H - scale * 1.15, Math.max(under, y)), scale, roll: lim(roll, -0.6, 0.6) };
}
// Vuốt, kéo, chạm trên màn hình: dùng được cả khi không có camera
addEventListener('pointerdown', e => { if (mode !== 'play' || e.target.closest('button')) return; drag = { x: e.clientX, y: e.clientY }; if (phase === 'hat') fx.finger(e.clientX, e.clientY); if (touch && shown === 'heart') { want = { x: e.clientX, y: e.clientY, scale: unit() * 0.17, roll: 0 }; fx.rain(e.clientX, e.clientY, 8); buzz(10); } });
addEventListener('pointermove', e => {
  if (!drag || mode !== 'play') return; if (phase === 'hat') { fx.finger(e.clientX, e.clientY); if (Math.abs(e.clientX - drag.x) > 44) { changeHat(Math.sign(e.clientX - drag.x)); drag = null; fx.tip = null; } }
  else if (touch && shown === 'globe') { want = { x: e.clientX, y: e.clientY, scale: unit() * SIZE.globe, roll: 0 }; const n = shake.turns.length, yes = shake.add(e.clientX / H, e.clientY / H, t); if (shake.turns.length > n) shook(); if (yes && phase === 'shake') pass('tay'); }
});
for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => { drag = null; if (!tipAt) fx.tip = null; });

// ---- Cây mang tên
function buildTree() {
  const d = Math.min(cap, devicePixelRatio || 1, Math.sqrt(4e6 / (W * H))), foot = H - $('#end').offsetTop;
  tc.width = W * d; tc.height = H * d; tx.setTransform(d, 0, 0, d, 0, 0); tree = new Tree({ name, hat: HATS[hat], wish: LOI_CHUC, w: W, h: H, d, foot, scale: cap > 1.5 ? 1 : 0.65 });
}
function startTree() {
  if (!tree) buildTree(); mode = 'tree'; phase = ''; flash = null; hx.clearRect(0, 0, W, H); treeT = 0; from = null; ended = false; giftAt = { x: W / 2, y: H * 0.56, scale: unit() * SIZE.gift }; if (stage && HATS[hat].top) { stage.crown.shape('A', HATS[hat].id); stage.crown.shape('B', HATS[hat].top); } $('#ask').hidden = $('#hats').hidden = $('#steps').hidden = true; music.chime(6); tc.hidden = false; tc.style.opacity = 0; $('#bar').classList.remove('on'); $('#wish').textContent = `${LOI_CHUC} Cây thông xếp từ tên ${name}.`;
}
const pileU = () => unit() * (wide() ? 0.7 : 0.86); // màn ngang thấp, quà nhỏ lại cho khỏi che lời chúc
function placeOpen() { if (!tree) return; hot = pile.hot(tree, pileU()); const b = $('#open').style; b.left = `${hot.x}px`; b.top = `${hot.y}px`; b.width = `${Math.max(88, hot.s * 1.5)}px`; b.height = `${Math.max(88, hot.s * 1.5)}px`; }
function dive() { if (mode !== 'tree' || !ended) return; mode = 'dive'; diveT = 0; placeOpen(); $('#open').hidden = true; $('#end').classList.remove('on'); $('#end').inert = true; $('#gl').style.opacity = 0; music.slam(0.7); buzz(30); getCard().catch(() => {}); }
function updateDive(dt) { diveT += dt; hx.clearRect(0, 0, W, H); pile.draw(hx, t, 99, tree, pileU(), true, true); drawDive(hx, calm ? Math.min(diveT, 1.4) : diveT, hot, W, H, unit(), t, calm); if (diveT > (calm ? 0.8 : DIVE)) enter(); }
function enter(solo) { mode = 'world'; hx.clearRect(0, 0, W, H); tc.hidden = true; world.open({ name, hat: HATS[hat]?.id, refused: opening.times, solo }); }
const world = new World({ root: $('#world'), sound: music, calm, photos, toast, link: () => link, card: () => getCard(), inApp, save: async (blob, name) => { const r = await saveCard(blob, name); if (r === 'saved') toast('Đã tải ảnh xuống'); if (r === 'show') showPhoto(blob); }, big: blob => showPhoto(blob), again: () => $('#again').click(),
  cam: { get on() { return !!stream && !touch; }, video: cam, stop: () => stopCamera(), look: () => stream && !tracker.busy && tracker.send('face', cam), faces: n => tracker.faces(n) } });
$('#open').onclick = $('#hint').onclick = dive;
function finish() { placeOpen(); $('#open').hidden = false; ended = true; tc.setAttribute('aria-label', `Cây thông xếp từ tên ${name}`); const end = $('#end'); end.inert = false; end.classList.add('on'); $('#wish').focus({ preventScroll: true }); setTimeout(() => { if (ended) getCard().catch(() => {}); }, 1500); }
const getCard = () => card ||= makeCard(name, LOI_CHUC, HATS[hat]).catch(e => { card = null; throw e; });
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
  try { await navigator.share({ title: document.title, text: 'Bạn đang tham gia một hành trình đặc biệt. Mở thử nhé!', url: link }); } catch (e) { if (e.name !== 'AbortError') copyLink(); }
};
$('#again').onclick = () => { // giữ tên cũ trong ô, không phát lại video
  $('#scene').classList.remove('on'); stopCamera(); world.close(); photos.reset(); $('#open').hidden = true; ended = false; mode = 'intro'; denied = 0; $('#end').inert = true; $('#end').classList.remove('on'); $('#go span').textContent = 'Bắt đầu'; note(ASK);
  $('#intro').hidden = false; intro.resize(W, H, Math.min(2, devicePixelRatio || 1)); requestAnimationFrame(() => $('#intro').classList.remove('off')); if (matchMedia('(pointer: fine)').matches) $('#name').select();
};

// ---- Nhạc nền
function soundBar() { $('#sound').hidden = !NHAC.length; $('#tune').hidden = NHAC.length < 2; }
$('#mute').onclick = e => { const off = music.toggle(); e.currentTarget.setAttribute('aria-pressed', off); e.currentTarget.setAttribute('aria-label', off ? 'Bật nhạc' : 'Tắt nhạc'); };
$('#tune').onclick = () => { music.next(); if (music.muted) $('#mute').click(); toast(`Đang phát: ${music.name}`, 2.5); };
document.addEventListener('visibilitychange', () => music.hush(document.hidden));

// ---- Mỗi khung hình
function headPose(dt) { // bám theo mặt, mất mặt quá 1 giây thì về giữa phía trên
  const rest = { x: W / 2, y: H * 0.2, scale: unit() * 0.17, ex: [1, 0, 0], ey: [0, 1, 0], ez: [0, 0, 1] }, seen = face && t - faceAt < 1; return { seen, pose: filter.push(seen ? face : rest, dt) };
}
const wobble = () => sway(0.1);
function placeHat(pose) { const cv = { ...pose, frame: pose, rx: -0.2, ry: wobble() }; stage.crown.put('A', cv); stage.crown.put('B', cv); }
function placeBeard(dt, pose, seen, alpha) { // không có camera thì râu nằm dưới mũ
  const q = seen && beardAt ? beardAt : { x: pose.x, y: pose.y + pose.scale * (HATS[hat].id === 'deer' ? 2.16 : 1.62), scale: pose.scale * 0.8, ex: [1, 0, 0], ey: [0, 1, 0], ez: [0, 0, 1], sy: 1 }, p = beardFilter.push(q, dt); sy += (q.sy - sy) * (1 - Math.exp(-dt * 8));
  const v = { x: p.x, y: p.y, scale: p.scale, frame: { ex: p.ex, ey: p.ey.map(k => k * sy), ez: p.ez } }; stage.beard.put('B', v); stage.beard.put('A', { ...v, scale: p.scale * 0.9 }); stage.beard.set({ t, m: beardM, alpha: alpha * cl(beardM * 4), spread: calm ? 0 : p.scale * 0.5, size: Math.max(3, p.scale * 0.062) });
}
let sy = 1;
function updatePlay(dt) {
  const S = STEPS[step], U = unit(), M = stage.main, both = phase !== 'show' && phase !== 'snap' || shown === 'globe' || shown === 'heart';
  if (stream && !tracker.busy) { turn++; const often = phase === 'hat' || phase === 'shake' ? turn % 4 : S.id === 'beard' ? turn % 2 : turn % 3; tracker.send(both && tracker.ready.hand && often ? 'hand' : 'face', cam); }
  const { seen, pose } = headPose(dt); if (stream && !seen && phase === 'hat' && hatM === 0 && clock < 4 && !swiped) { /* chờ thấy mặt rồi mũ mới tụ lại */ } else { if (!hatM && seen && !swiped) filter.p = face; hatM = Math.min(1, hatM + dt / MORPH); }
  placeHat(pose); stage.crown.set({ t, m: hatM, spread: calm ? 0 : U * 0.14, size: Math.max(4, pose.scale * (hat === 2 ? 0.115 : hat ? 0.1 : 0.085)), alpha: Math.min(1, hatM * 3 + (swiped || step ? 1 : 0.25)) });
  if (shown === 'beard' || shown === 'gift') beardM = Math.min(1, beardM + dt / 0.9); if (beardM) placeBeard(dt, pose, seen && !touch, (touch || seen ? 1 : 0) * (shown === 'gift' ? 1 - 0.85 * cl(clock / 0.5) : 1)); else stage.beard.set({ alpha: 0 });

  // quả cầu, trái tim theo tay; hộp quà ở giữa màn hình
  const big = shown === 'globe' || shown === 'heart' || shown === 'gift'; mainM = Math.min(1, mainM + dt / MORPH); shake.cool(dt); flakes += dt * (0.08 + shake.power * 1.1);
  if (big) {
    const base = { x: W / 2, y: shown === 'gift' ? H * 0.56 : Math.min(H * 0.6, face && seen ? Math.max(H * 0.5, face.chin + U * 0.3) : H * 0.5), scale: U * SIZE[shown], roll: 0 }, goal = shown !== 'gift' && want ? want : base; spot ||= { ...goal }; const k = 1 - Math.exp(-dt * (shown === 'gift' ? 30 : 13)); for (const q of ['x', 'y', 'scale', 'roll']) spot[q] += (goal[q] - spot[q]) * k;
    const c = Math.cos(spot.roll), n = Math.sin(spot.roll), v = { ...spot, ...turnOf(shown), frame: { ex: [c, n, 0], ey: [-n, c, 0], ez: [0, 0, 1] } };
    if (shown === 'heart' && !calm) { const beat = (clock0 % 1.05) / 1.05, p = q => Math.exp(-(((beat - q) * 11) ** 2)); v.scale *= 1 + 0.16 * (p(0.2) + 0.6 * p(0.42)); if (mainM >= 1 && (clock0 % 0.12) < dt) { if (Math.floor(clock0 / 0.12) % 3 === 0) fx.rain(spot.x, spot.y - spot.scale * 0.3); } }
    if (shown === 'heart') heartAt = v; // hộp hé nắp cho trái tim chui vào, đóng lại, rung một cái rồi mở tung
    const peep = shown === 'gift' && !calm ? 0.42 * eio(cl((clock - 0.6) / 0.2)) * (1 - eio(cl((clock - GIFT.in) / 0.14))) : 0, jolt = shown === 'gift' && !calm ? Math.sin(Math.PI * cl((clock - GIFT.in) / 0.32)) : 0; if (jolt) { v.scale *= 1 + 0.07 * jolt; const k = Math.sin(clock * 46) * 0.05 * jolt, c = Math.cos(k), n = Math.sin(k); v.frame = { ex: [c, n, 0], ey: [-n, c, 0], ez: [0, 0, 1] }; }
    if (shown === 'gift' && clock > GIFT.in && !gulped) { gulped = true; music.boing(1); buzz(20); } const open = shown === 'gift' ? Math.max(peep, eio(cl((clock - GIFT.open) / 0.45))) : 0; M.put('A', v); M.put('B', v); M.set({ t, m: mainM, open, ft: flakes, stir: shake.power, spread: calm ? 0 : U * 0.2, size: Math.max(3.4, spot.scale * (shown === 'gift' ? 0.098 : 0.076)) }); if (open > 0.2 && clock > GIFT.open) goldFrom(v, clock - GIFT.open - 0.1); if (shown === 'gift') giftAt = { x: v.x, y: v.y, scale: v.scale };
  }
  letter.go(shown === 'heart' ? phase === 'ask' ? 'wait' : 'heart' : shown === 'beard' ? 'wait' : shown === 'gift' ? 'gift' : ''); clock0 += dt; M.set({ t, alpha: M.u.alpha.value + ((big ? phase === 'ask' ? shown === 'heart' ? 0 : 0.2 : 1 : 0) - M.u.alpha.value) * (1 - Math.exp(-dt * (big ? 12 : 5))) });
  storm = shown === 'globe' ? storm * Math.exp(-dt * 0.22) : 0; const snow = shaken && shown === 'globe' ? Math.max(0.18, storm) : 0; falling += (snow - falling) * (1 - Math.exp(-dt * 3)); stage.snow.visible = falling > 0.02; Object.entries({ t, amount: falling, pull: 0, size: U * 0.02 }).forEach(([k, v]) => (stage.snow.u[k].value = v));

  if (phase === 'hat') hatTip();
  const holding = !touch && (phase === 'ask' || phase === 'hat') ? Math.min(1, (phase === 'hat' ? okHold : hold).value / (phase === 'hat' ? okHold : hold).need) : 0; $('#bar').classList.toggle('on', phase === 'ask' && holding > 0.02); $('#bar').style.setProperty('--p', holding.toFixed(2)); // thanh giữ cử chỉ
  if (phase === 'ask' || phase === 'shake') { if ((clock > WAIT || touch && clock > 0.5 || tracker.failed) && !$('#skip').classList.contains('on')) $('#skip').classList.add('on'); }
  else if (phase === 'show') { if (shown === 'globe' && !shaken) { if (clock > 0.9) ask('shake', touch ? 'Kéo qua lại để lắc quả cầu' : 'Lắc quả cầu tuyết'); } else if (clock > S.look && !(shown === 'globe' && shake.power > 0.3 && clock < 10)) S.snap ? snap(S.snap, next) : next(); }
  drawOver(dt, U);
}
let clock0 = 0, falling = 0;
function goldFrom(B, since) { const g = stage.gold; g.visible = true; g.u.since.value = since; g.u.size.value = unit() * 0.022; g.u.hub.value.set(B.x, B.y - B.scale * 0.35, B.scale * 0.8); }
function updateTree(dt) {
  treeT += dt; const T = tree.T, tt = calm ? T.end : treeT, U = unit(), still = tt < 0.9; tc.style.opacity = eio(cl(treeT / 1.5));
  if (still && stream && !tracker.busy) tracker.send('face', cam); if (stream && treeT > 1.6) document.body.classList.remove('live'); // trời đã che kín hình. Camera để chờ cho trò chơi, có nút tắt trong ngôi nhà
  if (stage) {
    if (still || !from) from = headPose(dt).pose; const c = tree.crownAt(tt, from), a = -0.16 * c.u, mix = (p, q) => p.map((v, i) => v + (q[i] - v) * c.v);
    const spin = tt > T.land || tt < T.crown ? 0 : c.u * TAU, v = { x: c.x, y: c.y, scale: c.scale, frame: basis(mix(from.ex, [Math.cos(a), Math.sin(a), 0]), mix(from.ey, [-Math.sin(a), Math.cos(a), 0])), rx: -0.2 - 0.08 * c.u, ry: wobble() + spin };
    stage.crown.put('A', v); stage.crown.put('B', v); if (beardM) placeBeard(dt, from, !touch && !!beardAt, 0.15 * (1 - cl(treeT / 0.6))); stage.crown.set({ t, m: HATS[hat].top ? eio(cl(treeT / 0.7)) : 1, spread: 0, size: Math.max(3.6, c.scale * 0.085), alpha: 1 });
    // hộp quà trượt xuống gốc rồi tan vào cây, hạt vàng tắt dần
    const k = eio(cl(treeT / 1.1)), B = { ...turnOf('gift'), ...giftAt }; for (const [p, q] of [['x', tree.cx], ['y', tree.groundY - U * 0.06], ['scale', U * 0.11]]) B[p] = giftAt[p] + (q - giftAt[p]) * k;
    const gone = 1 - cl((treeT - 1.1) / 0.8); stage.main.put('A', B); stage.main.put('B', B); stage.main.set({ t, m: 1, open: 1, alpha: gone, size: U * 0.019 * (1 - 0.45 * k) });
    stage.snow.visible = false; goldFrom(B, STEPS.at(-1).look - GIFT.open - 0.1 + treeT); stage.gold.u.fade.value = gone; stage.gold.visible = gone > 0;
  }
  hx.clearRect(0, 0, W, H); if (treeT < 4) { fx.draw(hx, t, dt); letter.go('climb'); letter.draw(hx, t, dt, { w: W, h: H, u: U, tree }); } // tim còn rơi dở thì rơi nốt, chữ cái leo lên ngọn cây
  tree.draw(tx, tt, stage ? from : null); if (!calm) fx.fall(hx, t, cl((treeT - 1.4) / 1.6), y => y < tree.topY ? 0 : tree.half(Math.min(y, tree.baseY))); const age = (calm ? 9 : treeT) - T.greet; if (age > 0) pile.draw(hx, t, age, tree, pileU(), calm); if (!ended && age > (calm ? 0 : 1.6)) finish();
}
function drawOver(dt, U) { // lớp trên cùng: hiệu ứng quanh màn hình, rồi bàn tay hướng dẫn
  hx.clearRect(0, 0, W, H); if (phase === 'hat' && tipAt && stream) { const l = fx.tip || tipAt, k = 1 - Math.exp(-dt * 16); fx.finger(l[0] + (tipAt[0] - l[0]) * k, l[1] + (tipAt[1] - l[1]) * k); } else if (phase === 'hat' && !drag) fx.tip = null;
  fx.draw(hx, t, dt); letter.draw(hx, t, dt, { w: W, h: H, u: U, heart: heartAt, gift: giftAt }); const z = U * 0.46, x = W * (wide() ? 0.23 : 0.5), gather = eio(cl(clock / 0.55));
  if (phase === 'hat' && !touch && !tipAt && (swiped ? hatM >= 1 : clock > 6)) { drawGuide(hx, 'ok', x, $('#hats').offsetTop - U * 0.17, U * 0.34, { gather: 1, fold: 1, burst: 0, alpha: 0.75 + 0.25 * Math.sin(t * 3) }, t); return; }
  if (phase === 'hat') { if (!swiped && !tipAt && clock > 0.9) { const c = (clock % 1.9) / 1.9, go = calm ? 0 : eio(cl(c * 1.6)) * 2 - 1, a = cl(c * 8) * cl((1 - c) * 5), y = $('#hats').offsetTop - U * 0.34 * 0.5, X = x + go * U * 0.24; drawGuide(hx, 'point', X, y, U * 0.34, { gather: eio(cl((clock - 0.9) / 0.5)), fold: 1, burst: 0, alpha: calm ? 1 : a }, t); if (!calm) for (let i = 0; i < 14; i++) dot(hx, X - i * U * 0.018 * a - U * 0.03, y - U * 0.15 + Math.sin(i * 2 + t * 5) * 3, 5 - i * 0.3, [255, 214, 130], a * (1 - i / 14)); } return; }
  const y = handAtY(U), k = (Math.max(0, clock - 0.6) % 2.6) / 2.6, fold = calm ? 1 : eio(cl(k * 4)) * (1 - eio(cl((k - 0.82) / 0.18)));
  if (phase === 'ask' && !touch) drawGuide(hx, STEPS[step].hand, x, y, z, { gather, fold, burst: 0 }, t); /* chơi bằng chạm thì không cần bàn tay mẫu */ else if (phase === 'shake') { if (!hands.length || t - handAt > 0.6) drawGuide(hx, 'palm', x + (calm ? 0 : Math.sin(clock * 9) * U * 0.055 * cl(clock)), y, z, { gather, fold: 0, burst: 0 }, t); }
  else if (flash) { burst += dt / 0.5; if (burst >= 1) flash = null; else drawGuide(hx, flash, x, sayTop - z * 0.5, z, { gather: 1, fold: 1, burst }, t); }
}
function update(dt) {
  t += dt; clock += dt; if (!$('#intro').hidden) intro.draw(t, dt);
  if (mode === 'play') updatePlay(dt); else if (mode === 'tree') updateTree(dt); else if (mode === 'dive') updateDive(dt); else if (mode === 'world') return world.update(dt); if (stage && mode !== 'intro' && mode !== 'dive') stage.render(); if (mode === 'play' && phase === 'snap') updateSnap();
}
function loop(now) {
  const gap = (now - last) / 1000; last = now;
  if (gap < 0.5 && mode !== 'intro' && mode !== 'wait' && mode !== 'world') { // bỏ qua quãng trang bị ẩn
    total.time += gap; total.frames++; gapSum += gap; gaps++;
    if (gaps >= 120) { if (gapSum / gaps > 0.026 && cap > 1) { cap = cap > 1.5 ? 1.5 : 1; stage?.resize(cap); fx.lite = cap < 1.5; if (mode === 'tree') buildTree(); } gapSum = gaps = 0; } // máy yếu thì giảm độ nét trước
  }
  update(Math.min(0.05, gap)); requestAnimationFrame(loop);
}
const only = new URLSearchParams(location.search).get('tro'); if (only && world.has(only)) { name = 'bạn'; opening.stop(); $('#intro').hidden = true; enter(only); } // link gửi bạn bè mở thẳng một trò
requestAnimationFrame(n => { last = n; requestAnimationFrame(loop); });

// ---- Tải ngầm: video trước, rồi tới phần nhận diện. Máy bật tiết kiệm dữ liệu thì chỉ tải khi mở camera
const movie = $('#movie'), prepare = () => { if (!only && !navigator.connection?.saveData) tracker.start(); }; let prepared = false; const once = () => { if (!prepared) { prepared = true; prepare(); } };
movie.readyState > 3 ? once() : movie.addEventListener('canplaythrough', once); setTimeout(once, 4000);
stageReady.then(() => {
  const warm = [...['point', 'ok', ...STEPS.slice(1).map(s => s.hand)].map(k => () => warmGuide(k))]; if (loaded) warm.push(...HATS.map(h => () => make(h.id, loaded.crown.n, 3)), ...['globe', 'heart', 'gift'].map(k => () => make(k, loaded.main.n, 9)), () => make('beard', loaded.beard.n, 5), () => make('santaFace', loaded.beard.n, 5), ...fx.warm(), () => loaded?.r.compile(loaded.scene, loaded.cam));
  (function idle() { const f = warm.shift(); if (f) { f(); setTimeout(idle, 30); } })();
});

if (DEBUG) { // mở trang với ?thongso để xem tốc độ; chạm vào bảng để sao chép
  const fps = () => total.time ? Math.round(total.frames / total.time) : 0, text = () => [`${fps()} khung/giây, nét x${stage?.r.getPixelRatio() ?? '-'}`, `mặt ${tracker.ms('face') ?? '-'} ms, tay ${tracker.ms('hand') ?? '-'} ms`, `${tracker.where}, ${tracker.kind.hand || 'đang nạp'}${tracker.failed ? ', lỗi ' + tracker.failed : ''}`, `tay: ${hands.map(h => `${h.label || '-'} ${h.score.toFixed(1)}`).join(', ') || '-'}`, ...log, `mũ: ${HATS[hat].name}`].join('\n');
  const box = $('#stats'); box.hidden = false; setInterval(() => (box.textContent = text()), 300); box.onclick = () => navigator.clipboard.writeText(`${text()}\nMàn hình ${W}x${H}\n${navigator.userAgent}`).then(() => toast('Đã sao chép thông số'), () => toast('Bạn chụp màn hình giúp mình nhé.'));
  window.__thu = { update, tracker, intro, world, photos, get stage() { return stage; }, get s() { return { mode, step, phase, clock, touch, treeT, ended, name, hat, shown, swiped, shaken, power: shake.power, spot, want, beardM, tree, log, seen: t - faceAt, stream: !!stream, hands, hold: hold.value }; } };
}
