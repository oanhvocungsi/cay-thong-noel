import { incoming, popMail } from './postcard.js';
import { Mailbox, shareCode } from './mailbox.js';
import { allLetters, coCay, datCay, myTree, treeOf, setMyTree, inbox, anhCuaToi, anhCuaMinh } from './cloud.js';
import { getLocal, setLocal } from './keepsakes.js';
import { slug, maHopLe } from './loi.js';
import { lay } from './kyniem.js';
import { CAY_TOI, MA_TEN, LAN_SAU, CAY_THU, HOP_THU, TRINH_DUYET, MUA_ANH, NHOM, CHIA_WEB } from '../noi-dung.js';
// Mạch chính: làng tuyết -> video -> nhập tên -> bảy pha cử chỉ -> cây mang tên -> lưu, chia sẻ, chơi lại
import { ASK, WHY, LOI_CHUC, LOI_CHUP, NHAC, CHON_NHAC } from '../noi-dung.js';
import { Intro } from './intro.js';
import { Opening } from './opening.js';
import { Music } from './music.js';
import { Effects } from './effects.js';
import { Letter, GIFT } from './letter.js';
import { Tracker, tiles } from './tracker.js';
import { drawGuide, warmGuide } from './guide.js';
import { coverMap, PoseFilter, basis } from './head.js';
import { match, nearChin, nearCheek, besideFace, pointer, Hold, Swipe, Shake, Muot } from './gestures.js';
import { make, cloud, dot, cl, eio, TAU, HATS } from './shapes.js';
import { checkName, cleanName, joinNames, splitNames } from './names.js';
import { plant } from './tree.js';
import { drawFolk } from './snowfolk.js';
import { makeCard, saveCard, inApp } from './card.js';
import { Photos, SHOT, DONE, PW, PH, drawCam } from './photo.js';
import { People, MOST } from './people.js';
import { Pile, drawDive, DIVE } from './gifts.js';
import { World } from './world.js';
import { CanvasStage } from './canvas-stage.js';
import { deoDo } from './phu-kien.js';
import { NenDong } from './nen-dong.js';
import { quality, pixelRatio } from './quality.js';
import { NHE } from './nhe.js';
import { Khung } from './khung.js';

const $ = s => document.querySelector(s), cam = $('#cam'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, DEBUG = new URLSearchParams(location.search).has('thongso');
// look: giây ngắm hình trước khi hiện cử chỉ kế tiếp
const STEPS = [
  { id: 'hat', pose: LOI_CHUP[0] },
  { id: 'hang', hand: 'v', how: 'Giơ hai ngón chữ V', look: 2.6 },
  { id: 'men', hand: 'point', how: 'Giơ một ngón trỏ', look: 1.6, snap: 'Đội quân người tuyết', pose: LOI_CHUP[1] },
  { id: 'globe', hand: 'palm', how: 'Xòe một bàn tay', look: 3 },
  { id: 'heart', hand: 'cheek', how: 'Chỉ ngón trỏ vào má', look: 2.6, snap: 'Thả tim', pose: LOI_CHUP[2] },
  { id: 'beard', hand: 'chin', how: 'Đưa tay vuốt cằm', look: 1.3, snap: 'Ông già Noel đời mới', pose: LOI_CHUP[3] },
  { id: 'gift', hand: 'thumb', how: 'Giơ một ngón cái', look: GIFT.look }
];
const SIZE = { globe: 0.25, heart: 0.2, gift: 0.27 }, RX = { gift: -0.42, globe: -0.16 }, WAIT = NHE ? 1 : 3 /* máy yếu nhận tay chậm: hiện nút chạm sớm */, MORPH = 0.7;
const ratio = () => pixelRatio(W, H, devicePixelRatio, quality.level);


const tracker = new Tracker(), hold = new Hold(0.35), filter = new PoseFilter(), beardFilter = new PoseFilter(), fx = new Effects(), music = new Music(NHAC), shake = new Shake(), hc = $('#hand'), hx = hc.getContext('2d'), tc = $('#tree'), tx = tc.getContext('2d');
const intro = new Intro($('#movie'), $('#night'), $('#village'), showForm, (i, n) => music.lamp(i, n));
const people = new People(), photos = new Photos(music, calm); let piles = []; let snapAt = null, snapped = false, snapThen = null, snapName = '', diveT = 0, hot = null;
const khung = new Khung($('#khung'));
const booth = { on: false, chung: 0, nen: new Map(), tuoi: 0 }; // nen: các nền đang bật, theo thứ tự bật
// Đồ từng người đang mặc, xếp theo chỗ đứng. Chơi một mình thì ai trong hình cũng mặc theo bộ đầu. hm, bM, sM: mũ, râu, khăn đã tụ lại tới đâu (0..1)
const moiBo = (hat = 0) => ({ hat, hm: 0, beard: false, bM: 0, scarf: false, sM: 0, mon: new Map(), chot: false });
let bo = [moiBo(), moiBo(), moiBo()], cayMu = [HATS[0]], dangChon = 0, tay = [], khoaLuc = 0;
const may = c => c ? stage.extra[c - 1] : stage, boCua = c => bo[nhom > 1 ? c : 0], oCua = k => nhom > 1 ? [k] : [0, 1, 2]; // may: các đám hạt của người ở ô c
intro.calm = calm;
let loaded = null, stage = null, W = 1, H = 1, mode = 'intro', name = '', nhom = 1, ten = [], chus = [], step = 0, phase = '', clock = 0, t = 0, last = 0, turn = 0, log = [];
let hatsTop = 0, guideDirty = true;
let sayTop = 0, face = null, beardAt = null, rawFace = null, faceAt = -9, hands = [], handAt = 0, swiped = 0, shown = '', spot = null, want = null, wantV = { x: 0, y: 0 }, wantT = 0, mainM = 1, beardM = 0, flakes = 0, shaken = false, burst = 0, flash = null, drag = null, stream = null, toastTimer;
let tree = null, treeT = 0, from = null, giftAt = null, heartAt = null, gulped = false, ended = false, card = null;
// Chỉ khởi tạo WebGL sau khi người chơi rời màn chào.
let stageReady;
function prepareStage() {
  return stageReady ??= createStage();
}

async function createStage() {
  const canvas = $('#gl');
  try {
    const context = canvas.getContext('webgl2', { alpha: true, depth: false, powerPreference: 'high-performance' });
    if (!context) throw Error('Máy không hỗ trợ WebGL 2');
    const { Stage } = await import('./particles.js');
    // Tách lúc nạp Three.js khỏi lượt cấp phát bộ đệm hạt.
    if (mode === 'intro') await new Promise(calmly);
    if (loaded) return; // chờ lâu quá nên play() đã chuyển sang bản vẽ 2D
    loaded = new Stage(canvas, context);
    canvas.addEventListener('webglcontextlost', () => switchToCanvas(canvas), { once: true });
  } catch (error) {
    if (loaded) return;
    console.warn('Chuyển sang Canvas 2D:', error);
    switchToCanvas(canvas);
  }
  if (mode === 'intro' || mode === 'wait') fx.resize(W, H, unit());
  warmUp(loaded);
}

function switchToCanvas(old) {
  const canvas = old.cloneNode(false);
  old.replaceWith(canvas);
  loaded = new CanvasStage(canvas);
  if (!stage) return;
  // Khôi phục hình đang chơi nếu trình duyệt thu hồi bộ nhớ WebGL.
  for (const key of ['main', 'crown', 'beard']) {
    const prev = stage[key], next = loaded[key];
    for (const side of ['A', 'B']) if (prev[side]) next.shape(side, prev[side]);
    next.follow(prev);
  }
  stage.extra.forEach((E, i) => { for (const side of ['A', 'B']) if (E.crown[side]) loaded.extra[i].crown.shape(side, E.crown[side]); });
  loaded.gold.u.fade.value = stage.gold.u.fade.value;
  stage = loaded;
  fitLayers();
}

function fitLayers(renderer = stage) {
  const d = ratio();
  fx.lite = quality.level === 0;
  renderer?.resize(d, W, H);
  if (hc.width !== Math.floor(W * d) || hc.height !== Math.floor(H * d)) {
    hc.width = W * d; hc.height = H * d;
    hx.setTransform(d, 0, 0, d, 0, 0);
  }
}

const oTen = ['#name', '#name2', '#name3'].map($);
function resize() {
  if (mode === 'intro' && innerWidth === W && oTen.includes(document.activeElement)) return;
  W = innerWidth; H = innerHeight; fx.calm = calm;
  if (mode === 'intro') intro.resize(W, H, ratio());
  else {
    fitLayers();
    fx.resize(W, H, unit());
    khung.ve(W, H);
  }
  face = beardAt = null; sayTop = 0; guideDirty = true; spot = want = null; filter.p = beardFilter.p = null; if (fx.on.men) lane(fx.lane); if (tree && mode !== 'world') { buildTree(); placeOpen(); } if (mode === 'world') world.resize(); // xoay máy thì tọa độ cũ không còn đúng
}
function lane(px) {
  document.body.style.setProperty('--lane', `${Math.round(px)}px`);
  guideDirty = true;
}
const wide = () => W > H * 1.1; // màn hình ngang: hướng dẫn nằm bên trái, chừa mặt ở giữa
function unit() { return Math.min(W, H * 0.56); }
let resizeFrame;
addEventListener('resize', () => {
  cancelAnimationFrame(resizeFrame);
  resizeFrame = requestAnimationFrame(resize);
});
resize();
// Bàn tay hướng dẫn luôn nằm trên dòng chữ, kể cả khi màn hình thấp
const handAtY = U => (sayTop || H * 0.8) - U * 0.46 * 0.5;
function measureGuide() {
  guideDirty = false;
  if (!$('#ask').hidden) sayTop = $('#say').offsetTop + $('#ask').offsetTop;
  if (!$('#hats').hidden) hatsTop = $('#hats').offsetTop;
}
// Nhãn đổi dòng khi phông tải xong hoặc hiện thêm nút chọn mũ.
if (window.ResizeObserver) {
  const observer = new ResizeObserver(() => { guideDirty = true; });
  for (const id of ['#ask', '#say', '#hats']) observer.observe($(id));
}
function toast(s, time = 4) { $('#toast').textContent = s; $('#toast').classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('#toast').classList.remove('on'), time * 1000); }

const sway = k => calm ? 0 : Math.sin(t * 0.8) * k;
const turnOf = id => ({ ry: id === 'gift' ? -0.55 + sway(0.12) : sway(0.3), rx: RX[id] || -0.06 });

// ---- Mở đầu và nhập tên
const mailbox = new Mailbox(intro, $('#intro'), calm);
function showForm() { prepareStage(); tracker.start(); opening.stop(); nhacDau(); music.start(); hoiNhom(); }
// Mấy người chơi: hỏi trước, rồi mới hiện đủ ô tên
function hoiNhom() { $('#form').hidden = true; $('#nhom').hidden = false; $('#nhom-t').focus({ preventScroll: true }); }
function chonNhom(n) {
  nhom = n; $('#nhom').hidden = true; const form = $('#form'); form.hidden = false; form.dataset.n = n; oTen.forEach((o, i) => { o.hidden = i >= n; o.placeholder = NHOM.o[n > 1 ? i + 1 : 0]; });
  form.querySelector('label[for="name"]').textContent = NHOM.ten[n - 1]; form.querySelector('label[for="ma"]').textContent = n > 1 ? NHOM.ma : MA_TEN.nhan; $('#ma-bong').innerHTML = n > 1 ? NHOM.maGoi : MA_TEN.goi; note(ASK); fillMa(); if (matchMedia('(pointer: fine)').matches) oTen[0].focus();
}
$('#nhom-t').textContent = NHOM.hoi; $('#doi-nhom').textContent = NHOM.doi; $('#doi-nhom').onclick = hoiNhom;
const tenGo = () => joinNames(oTen.slice(0, nhom).map(o => cleanName(o.value)));
function note(s, bad, o) { $('#note').textContent = s; $('#note').className = bad ? 'bad' : ''; oTen.forEach(q => q.setAttribute('aria-invalid', !!bad && q === o)); }
function takeName() {
  for (const o of oTen.slice(0, nhom)) { const e = checkName(o.value, nhom > 1 ? 8 : 12); if (e) { note(e, true, o); o.focus(); return false; } }
  name = tenGo(); ten = splitNames(name); ten.forEach((v, i) => { oTen[i].value = v; }); card = null; music.unlock(); return true;
}
note(ASK);
const opening = new Opening($('#opening'), music, () => intro.play(), calm);
// Dựng sẵn bộ vẽ 3D, ngôi làng và hình hạt ngay khi trang vừa mở. Việc này chiếm máy 1 tới 3 giây, làm lúc hình đang chạy là giật, nên trong lúc đó
// màn chào đứng yên (lớp khoi). Xong việc và nhịp khung hình đều lại (hoặc quá 4 giây) thì đèn còi, radar, khói mới chạy
let warmed; const allWarm = new Promise(ok => (warmed = ok)); opening.awake = new Promise(ok => {
  const wake = () => { $('#opening').classList.remove('khoi'); ok(); }, settle = (n, last) => requestAnimationFrame(t => t - last > 40 ? settle(0, t) : n > 7 ? wake() : settle(n + 1, t));
  const khoiDong = () => { setTimeout(wake, 4000); setTimeout(() => { if (mode !== 'intro') return; calmly(prepareStage); Promise.all([allWarm, new Promise(done => intro.warm(calmly, done))]).then(() => settle(0, performance.now())); }, 120); };
  if (document.readyState === 'complete') Promise.resolve(window.__xong).then(khoiDong); else addEventListener('load', khoiDong, { once: true }); // vào qua màn đếm ngược thì trang đã tải xong từ trước: chờ màn đó tan hẳn rồi mới dựng hình nặng
});
$('#begin').addEventListener('click', () => { // nhờ lần chạm này mà cả tiếng mở đầu lẫn video phát được, kể cả khi video tự chạy ở nhánh chịu phạt
  tracker.fetchAhead(); // tải bộ nhận diện (khoảng 23 MB) ngay từ giờ để tới bước chọn mũ là dùng được, nhưng chưa khởi động kẻo giật màn dọa
  music.unlock(); const m = $('#movie'); m.play().catch(() => {}); m.pause(); m.currentTime = 0;
});
$('#form').addEventListener('submit', async e => {
  e.preventDefault();
  if (mode === 'intro' && !$('#go').disabled && takeName()) { setLocal('ten', name); tracker.start(); if (await makeTree()) openCamera(); } // nhớ tên ngay: lần sau vào thẳng bảng chọn, dù chưa chơi tới cuối
});
NHOM.chon.forEach((text, i) => { // mỗi nút có đúng ngần ấy người tuyết
  const b = document.createElement('button'), c = document.createElement('canvas'), x = c.getContext('2d'); b.type = 'button'; c.width = 260; c.height = 200; b.append(c, text); b.onclick = () => { music.tick(); chonNhom(i + 1); }; $('.nhom-row').append(b);
  calmly(() => { for (let k = 0; k <= i; k++) drawFolk(x, [0, 2, 1][k], 130 + (k - i / 2) * 78, 190, i ? 142 : 168, { arms: [0.5, 1.1 - k * 0.4] }); });
});
// ---- Chọn nhạc ngay dưới ô nhập tên: chạm là nghe thử, lần sau nhớ bài đã chọn. -1 là tắt nhạc
const TAT = -1, nhacRow = $('#nhac .nhac-row'); $('#nhac-t').textContent = CHON_NHAC.nhan;
[...NHAC.map((n, i) => [n.ngan || n.ten, i]), [CHON_NHAC.tat, TAT]].forEach(([ten, i]) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.i = i; b.textContent = ten; b.onclick = () => chonNhac(i); nhacRow.append(b); });
const tatNhac = off => { if (music.muted !== off) music.toggle(); $('#movie').muted = off; };
const danhDau = i => [...nhacRow.children].forEach(b => b.setAttribute('aria-checked', +b.dataset.i === i));
// Đổi thứ tự bài trong NHAC thì đổi tên khóa này, vì máy nhớ theo số thứ tự
const NHO_NHAC = 'nhac-2';
function nhacDau() { const s = +(getLocal(NHO_NHAC) ?? 0), i = s === TAT || NHAC[s] ? s : 0; if (i === TAT) tatNhac(true); else music.i = i; danhDau(i); }
function chonNhac(i) {
  if (i !== TAT) music.pick(i);
  tatNhac(i === TAT);
  setLocal(NHO_NHAC, String(i)); danhDau(i);
}
// ---- Mã cây thư ngay lúc nhập tên: gợi ý theo tên, báo mã còn trống không. Máy đã có cây thì khóa lại
let maTay = false, maTimer = 0;
const goiMa = n => { const s = slug(n); return s && s.length < 3 ? s + 'noel' : s; }, trung = m => CAY_TOI.maTrung.replace('{gợi ý}', (m.slice(0, 12) + 'noel').slice(0, 16));
function maNote(s, kind = '') { $('#ma-note').textContent = s; $('#ma-note').className = kind; $('#ma').setAttribute('aria-invalid', kind === 'bad'); }
function fillMa() {
  const t = treeOf(tenGo()), ma = $('#ma');
  if (t) { ma.value = t.ma; ma.readOnly = true; maNote(MA_TEN.cuaBan.replace('{mã}', t.ma), 'ok'); return; }
  ma.readOnly = false; if (!maTay) ma.value = goiMa(oTen.slice(0, nhom).map(o => o.value).join('')); checkMa();
}
function checkMa() {
  clearTimeout(maTimer); if (treeOf(tenGo())) return; const m = $('#ma').value.trim().toLowerCase();
  if (!m) return maNote(''); if (!maHopLe(m)) return maNote(CAY_TOI.maSai, 'bad');
  maNote('');
  maTimer = setTimeout(() => coCay(m).then(r => { if (!treeOf(tenGo()) && $('#ma').value.trim().toLowerCase() === m) r?.ten ? maNote(trung(m), 'bad') : maNote(MA_TEN.trong, 'ok'); }).catch(() => {}), 400);
}
$('#ma').addEventListener('input', () => { maTay = !!$('#ma').value; checkMa(); });
// Bấm bắt đầu là tạo cây luôn, bạn bè gửi thư được ngay. Mạng lỗi thì vẫn cho chơi, cuối hành trình tạo lại
async function makeTree() {
  clearTimeout(maTimer); const co = treeOf(name); if (co) { setMyTree(co); return true; }
  const m = $('#ma').value.trim().toLowerCase();
  if (!maHopLe(m)) { maNote(CAY_TOI.maSai, 'bad'); $('#ma').focus(); return false; }
  const go = $('#go'); go.disabled = true; const label = go.querySelector('span'), was = label.textContent; label.textContent = MA_TEN.dangTao;
  try { const r = await datCay(m, name); setMyTree({ ma: r.ma, chu: r.chu, ten: name }); fillMa(); return true; }
  catch (err) {
    if (err.code === 'ma_trung' || err.code === 'ma_sai') { maNote(err.code === 'ma_trung' ? trung(m) : CAY_TOI.maSai, 'bad'); $('#ma').focus(); return false; }
    toast(MA_TEN.loi, 5); return true;
  } finally { go.disabled = false; label.textContent = was; }
}
// Viết thư cho ai đó rồi quay lại chỗ cũ
function reply(who) { popMail({ to: who }, () => mailbox.box?.querySelector('.mt-title')?.focus()); }

// ---- Mở web lần sau: hỏi muốn chơi lại, xem cây thư, cây thông tên mình, dây ảnh hay viết lời chúc
function menu() {
  $('#form').hidden = $('#nhom').hidden = true; $('.ret-menu')?.remove();
  const box = document.createElement('section'); box.className = 'ret-menu';
  const h = document.createElement('h2'); h.textContent = LAN_SAU.hoi.replace('{tên}', name); h.tabIndex = -1;
  const b = (text, f, cls = '') => { const k = document.createElement('button'); k.type = 'button'; k.textContent = text; k.className = cls; k.onclick = f; return k; };
  const got = allLetters().catch(() => ({ letters: [], failed: true }));
  const mailBtn = b(LAN_SAU.cayThu, async () => { const r = await got; box.remove(); const ma = myTree()?.ma; mailbox.open({ name, letters: r.letters, failed: r.failed, onStart: menu, start: CAY_THU.dong, onReply: reply, ...(ma && { empty: HOP_THU.chuaCo.replace('{mã}', ma), share: () => shareCode(ma, toast), shareLabel: HOP_THU.chiaSe }) }); });
  got.then(r => { const seen = inbox.seen(), n = r.letters.filter(l => !seen.has(l.id)).length; if (n) { const k = document.createElement('b'); k.textContent = n + ' mới'; mailBtn.append(k); } });
  box.append(h, mailBtn, b(LAN_SAU.cayThong, () => keepsake('tree')), b(LAN_SAU.dayAnh, () => keepsake('photos')), b(LAN_SAU.viet, () => popMail({}, () => box.querySelector('h2').focus())),
    b(LAN_SAU.choiLai, () => { box.remove(); hoiNhom(); }, 'later'));
  $('#intro').append(box); h.focus({ preventScroll: true });
  const anh = anhCuaMinh.list(); // ảnh mình gửi vào mưa ảnh đã được bao nhiêu người thấy
  if (anh.length) anhCuaToi(anh.map(x => x.chu)).then(rs => { const v = (rs || []).filter(x => !x.hidden), xem = v.reduce((a, x) => a + x.xem, 0), tim = v.reduce((a, x) => a + x.tim, 0); if (!xem && !tim) return; const p = document.createElement('p'); p.className = 'mua-bao'; p.textContent = MUA_ANH.daXem.replace('{xem}', xem).replace('{tim}', tim); h.after(p); }, () => {});
}
// Dây ảnh và cây thông lần trước: ảnh lưu trên chính máy này, cây thông dựng lại từ tên và mũ
async function keepsake(view) {
  const k = await lay().catch(() => null);
  if (!k?.shots?.length) { toast(LAN_SAU.chuaLuu, 5); if (view === 'photos') return; }
  if (k?.name) { name = k.name; ten = splitNames(name); } cayMu = (k?.hat || '').split(',').map(id => HATS.find(h => h.id === id) || HATS[0]); card = null;
  photos.shots = k?.shots || []; $('.ret-menu')?.remove();
  $('#intro').hidden = $('#intro').inert = true; mode = 'world'; tree = null;
  world.keepsake({ name, hat: cayMu.map(h => h.id).join(','), stats: k?.stats, view });
}
$('#copy').onclick = () => copyLink(); $('#inapp').hidden = !inApp;
for (const o of oTen) o.addEventListener('input', () => { if ($('#note').className && !checkName(o.value, nhom > 1 ? 8 : 12)) note(ASK); fillMa(); });

// Dò thừa một tay hay một mặt là máy phải tìm lại cả khung hình mỗi lần, chậm gấp đôi. Nên chơi một mình thì chỉ dò một mặt, một tay;
// thấy tay mà 1,5 giây chưa ra cử chỉ (đang bám nhầm tay kia) thì mới dò cả hai
let roiTay = 0;
const soMat = () => nhom > 1 || booth.chung ? MOST : 1, soTay = () => { roiTay = 0; tracker.hands(nhom > 1 ? nhom + 1 : 1); };

// ---- Mạch cảnh
async function play() {
  if (mode !== 'intro') return;
  document.activeElement?.blur();
  mode = 'wait';
  $('#go').disabled = true;
  if (!loaded) $('#go span').textContent = 'Đang tải hình, chờ xíu nha…';
  await Promise.all([Promise.race([prepareStage(), new Promise(r => setTimeout(r, 30000))]), document.fonts.load('40px "Cherry Bomb One"', name.toLocaleUpperCase('vi')).catch(() => {})]);
  if (!loaded) switchToCanvas($('#gl')); // mạng quá chậm, bộ vẽ 3D chưa về: chơi bằng bản vẽ 2D chứ không bỏ qua hành trình
  stage = loaded;
  quality.reset();
  // Đo cửa sổ trước khi hiện các lớp camera để tránh ép tính lại bố cục.
  resize();
  $('#go').disabled = false;
  $('#experience').hidden = false;
  document.body.classList.add('live');
  photos.reset(); people.clear(nhom); tracker.faces(soMat()); soTay(); chus = []; step = 0; phase = 'hat'; clock = 0; log = []; filter.p = beardFilter.p = null; tree = null; from = null; hold.reset(); document.activeElement?.blur();
  bo = [moiBo(), moiBo(), moiBo()]; tay = bo.map(() => ({ swipe: new Swipe(W < H ? 0.11 : 0.16), ok: new Hold(0.5), raw: null, tip: null, veo: null, muot: new Muot(), so: 0, thay: -9 })); dangChon = khoaLuc = 0; swiped = 0; shown = ''; spot = want = null; mainM = 1; beardM = 0; shaken = false; drag = null; fx.clear(); lane(0);
  $('#intro').inert = true; $('#intro').classList.add('off'); setTimeout(() => { if (mode !== 'intro') { $('#intro').hidden = true; intro.release(); } }, 900); tc.hidden = true; hx.clearRect(0, 0, W, H);
  mode = 'play';
  document.body.classList.add('playing');
  $('#gl').style.opacity = 1;
  // Bỏ qua mở đầu hoặc chơi lại có thể cần nạp nốt vài hình.
  for (const job of firstShapes(stage)) job();
  stage.main.set({ m: 0, alpha: 0, open: 0 }); stage.beard.set({ alpha: 0 });
  stage.snow.visible = stage.gold.visible = false; stage.gold.u.fade.value = 1; veMu.splice(0).forEach(f => f()); heartAt = null; music.chime(0); if (nhom > 1 && stream) diemDanh(); else chonMu();
}
// Điểm danh: đủ người đứng trong khung hình thì tên từng người gắn theo chỗ đứng, rồi mới chọn mũ
let duLau = 0, tuLuc = 0;
function diemDanh() { duLau = tuLuc = 0; ask('gom', NHOM.vao); }
function updateGom(dt) {
  const n = people.count(t), san = tracker.ready.face || tracker.failed, s = !san ? NHOM.dangTai : n >= nhom ? NHOM.du : `${NHOM.vao} (${n}/${nhom})`; if ($('#say').textContent !== s) $('#say').textContent = s;
  if (san) tuLuc += dt; duLau = n >= nhom ? duLau + dt : 0; if (clock > WAIT) $('#skip').classList.add('on'); if (duLau > 1.2 || tuLuc > 9) duNguoi();
}
function duNguoi() { people.seat(); $('#ask').hidden = true; chonMu(); }
function chonMu() {
  phase = 'hat'; clock = 0; $('#hats').hidden = false; veAi(); markHat(); $('#hat-say').textContent = nhom > 1 ? 'Mỗi người vuốt tay để chọn mũ của mình' : 'Vuốt một ngón tay để đổi mũ'; hatTip(); guideDirty = true;
}
function hatTip() {
  const label = $('#hat-tip');
  if (label.hidden) label.hidden = false;
  const tip = tracker.failed ? 'Máy chưa nhận diện được tay, bạn chạm vào mũ rồi bấm "Chọn mũ này" nhé' : tracker.ready.hand ? nhom > 1 ? 'Chọn xong thì giơ tay OK' : 'Giơ tay OK để chọn mũ này' : 'Đang tải nhận diện, chờ xíu nha…'; if (label.textContent !== tip) { label.textContent = tip; guideDirty = true; } if (tracker.failed && $('#hat-say').textContent !== 'Chạm vào mũ để đổi') $('#hat-say').textContent = 'Chạm vào mũ để đổi';
  const hide = clock < WAIT && !tracker.failed;
  if ($('#hat-ok').hidden !== hide) { $('#hat-ok').hidden = hide; guideDirty = true; }
  const progress = Math.min(1, Math.max(...tay.map(T => T.ok.value / T.ok.need))).toFixed(2);
  if (label.style.getPropertyValue('--p') !== progress) label.style.setProperty('--p', progress);
}
function chooseHat() {
  if (phase !== 'hat' || mode !== 'play') return;
  $('#hats').hidden = true; fx.tip = tipAt = null; card = null; cayMu = bo.slice(0, nhom).map(d => HATS[d.hat]); log.push(`mũ: ${cayMu.map(h => h.name)}`); music.chime(1); snap('Chiếc mũ định mệnh', next);
  // Chữ chỉ xuất hiện sau khi chọn mũ, trong lúc đếm ngược còn nhiều lượt rảnh.
  schedule(() => { fx.setName(name); ten.forEach((v, i) => schedule(() => { chus[i] = new Letter(); chus[i].reset(v, calm); })); });
}
// Chụp ảnh: khung hình quanh mặt, nhiều người thì lấy rộng hơn, rồi ghép camera, hạt và hiệu ứng thành một tấm
function snap(label, then) { // chụp trọn màn hình, không khung ngắm
  const P = { x: 0, y: 0, w: W, h: H };
  phase = 'snap'; clock = 0; snapAt = P; snapped = false; snapThen = then; snapName = label; tracker.faces(soMat()); photos.begin(P, mode === 'play' ? STEPS[step].pose : undefined);
}
function shoot(r) {
  const k = Math.min(PW / Math.min(r.w, r.h * 0.75), 1560 / Math.max(r.w, r.h)), c = document.createElement('canvas'); c.width = Math.round(r.w * k); c.height = Math.round(r.h * k); const x = c.getContext('2d'); x.fillStyle = '#3a2150'; x.fillRect(0, 0, c.width, c.height); x.setTransform(k, 0, 0, k, -r.x * k, -r.y * k);
  if (cam.videoWidth) { const s = Math.max(W / cam.videoWidth, H / cam.videoHeight), w = cam.videoWidth * s, h = cam.videoHeight * s; x.save(); x.translate(W, 0); x.scale(-1, 1); drawCam(x, cam, (W - w) / 2, (H - h) / 2, w, h); x.restore(); }
  x.drawImage($('#gl'), 0, 0, W, H); x.drawImage(hc, 0, 0, W, H); return c;
}
// Khung bao mặt (kèm mũ) của mọi người trong ảnh, để lúc cắt ảnh không mất đầu
function matKhung() {
  const P = people.list.filter(p => p.ok && t - p.at < 1.5).map(p => p.pose); if (!P.length) return null;
  return [Math.min(...P.map(p => p.x - p.scale * 1.15)) / W, Math.min(...P.map(p => p.y - p.scale * 1.35)) / H, Math.max(...P.map(p => p.x + p.scale * 1.15)) / W, Math.max(...P.map(p => p.chin + p.scale * 0.35)) / H].map(v => Math.max(0, Math.min(1, v)));
}
function updateSnap() {
  photos.tick(clock); if (!snapped && clock > SHOT) { snapped = true; try { photos.add(shoot(snapAt), snapName, people.smile); photos.shots.at(-1).mat = matKhung(); } catch (e) { console.warn('Không chụp được:', e); } buzz(25); }
  if (clock > DONE) { photos.end(); const f = snapThen; snapThen = null; phase = ''; f?.(); }
}
// Pha 1: đổi mũ bằng cách vuốt ngón tay trước camera, vuốt màn hình, phím mũi tên hoặc nút
// k: ô của người đổi mũ. i: số thứ tự mũ, -1 là bỏ mũ
function doiMu(k, i) { const d = bo[k], id = j => j < 0 ? 'dust' : HATS[j].id; for (const c of oCua(k)) { may(c).crown.shape('A', id(d.hat)); may(c).crown.shape('B', id(i)); } d.hat = i; d.hm = 0; }
function changeHat(d, k = dangChon) {
  if (!d || mode !== 'play' || phase !== 'hat' || bo[k].chot) return; doiMu(k, (bo[k].hat + d + HATS.length) % HATS.length); swiped++; markHat(); music.tick(); buzz(8);
}
// Một người chốt mũ của mình. Cả nhóm chốt hết, hoặc người đầu đã chốt được 15 giây, thì đi tiếp
function chotMu(k) {
  bo[k].chot = true; khoaLuc ||= clock; buzz(25); if (nhom < 2 || bo.slice(0, nhom).every(d => d.chot)) return chooseHat();
  music.chime(k + 1); if (k === dangChon) dangChon = bo.findIndex((d, i) => i < nhom && !d.chot); markHat();
}
// Hàng tên trên khay mũ: chạm tên ai thì chọn mũ cho người đó
function veAi() { const row = $('#hat-ai'); row.hidden = nhom < 2; row.replaceChildren(...nhom < 2 ? [] : ten.map((n, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.onclick = () => { bo[i].chot = false; dangChon = i; markHat(); }; return b; })); }
// Bốn nút có hình mũ thật, vẽ bằng hạt
const veMu = []; // vẽ hình 5 nút mũ lúc máy rảnh, tới bước chọn mũ mà chưa xong thì vẽ nốt ngay
const hatButtons = HATS.map((h, i) => {
  const b = document.createElement('button'), c = document.createElement('canvas'), d = 2; b.type = 'button'; b.className = 'hat'; b.setAttribute('aria-label', h.name); c.width = c.height = 64 * d; b.append(c); b.onclick = () => changeHat(i - bo[dangChon].hat); $('#hat-row').append(b);
  veMu.push(() => { const x = c.getContext('2d'); x.scale(d, d); cloud(x, make(h.id, 1500, 3), { x: 32, y: h.id === 'bow' ? 38 : h.id === 'santa' ? 40 : h.id === 'deer' ? 29.500 : 37, scale: h.id === 'santa' ? 19 : h.id === 'deer' ? 14 : 22, ry: 0.25, rx: -0.25, t: 1 }, 1.7, 1); }); return b;
});
function markHat() { const d = bo[dangChon]; hatButtons.forEach((b, i) => b.setAttribute('aria-pressed', i === d.hat)); $('#hat-name').textContent = HATS[Math.max(0, d.hat)].name; [...$('#hat-ai').children].forEach((b, i) => { b.setAttribute('aria-pressed', i === dangChon); b.classList.toggle('chot', bo[i].chot); }); } $('#hat-ok').onclick = chooseHat;
addEventListener('keydown', e => { if (phase === 'hat' && mode === 'play') { if (e.key === 'ArrowLeft') changeHat(-1); if (e.key === 'ArrowRight') changeHat(1); } });

const buzz = ms => { try { navigator.vibrate?.(ms); } catch {} }; // rung nhẹ khi làm đúng, máy không hỗ trợ thì thôi
function ask(what, text) { phase = what; clock = 0; hold.reset(); soTay();
  $('#say').textContent = text;
  $('#ask').hidden = false;
  guideDirty = true;
  $('#skip').classList.remove('on');
}
function next() {
  drag = null;
  if (step + 1 >= STEPS.length) return startTree();
  const S = STEPS[++step]; hands = []; ask('ask', S.how); if (S.id === 'gift') buildTree(true); // dựng cây sẵn trong lúc chờ, để lúc mở quà không khựng
}
function pass(how) { // làm đúng, hoặc chạm để qua
  if (mode !== 'play' || phase !== 'ask' && phase !== 'shake') return; const S = STEPS[step]; burst = 0; flash = phase === 'shake' ? 'palm' : S.hand; $('#ask').hidden = true;
  if (phase === 'shake') { if (how === 'chạm') { shake.power = 1; storm = 0.5; shook(); } phase = 'show'; clock = 0; shaken = true; fx.start('sled'); music.chime(4); return; }
  log.push(`${S.id}: ${how === 'tay' ? clock.toFixed(1) + ' giây' : 'chạm'}`); if (how === 'tay') buzz(35); phase = 'show'; clock = 0; music.chime(step); show(S.id);
}
function show(id) { // bật hiệu ứng của pha vừa làm đúng, dọn hiệu ứng pha trước
  const M = stage.main, morph = (a, b) => { M.shape('A', a); M.shape('B', b); mainM = 0; M.set({ open: 0 }); };
  if (id !== 'hang') { fx.stop('hang'); fx.stop('sky'); } if (id !== 'heart') fx.stop('flow'); if (id !== 'men') { fx.stop('men'); lane(0); } if (id !== 'globe') fx.stop('sled');
  if (id === 'hang') { fx.start('hang'); fx.start('sky'); } if (id === 'men') { fx.start('men'); lane(fx.lane); } if (id === 'globe') { morph('dust', 'globe'); shake.reset(); shaken = false; storm = 0; lastMine = null; } if (id === 'heart') { morph('globe', 'heart'); fx.start('flow'); } if (id === 'beard') beardM = 0; if (id === 'gift') { morph('dust', 'gift'); gulped = false; }
  shown = id;
  if (id === 'globe' || id === 'heart') spot = id === 'heart' && spot ? spot : want ? { ...want } : null; if (id === 'gift') spot = null;
}
$('#skip').onclick = () => phase === 'gom' ? duNguoi() : pass('chạm');

// ---- Camera
async function startStream() {
  if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error(), { name: 'NoCamera' });
  const video = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: NHE ? 960 : 1280 }, height: { ideal: NHE ? 720 : 960 }, frameRate: { ideal: NHE ? 24 : 30 } } });
  stream = video;
  cam.srcObject = stream; await cam.play();
  tracker.start(); prepareHands(); if (mode !== 'intro') document.body.classList.add('live'); stream.getVideoTracks()[0]?.addEventListener('ended', () => { stopCamera(); if (mode === 'play' || mode === 'wait') { $('#lost').hidden = false; $('#back').focus(); } });
}
async function openCamera() {
  const go = $('#go'); go.disabled = true;
  go.querySelector('span').textContent = 'Đang mở camera…';
  try { await startStream(); await play(); }
  catch (e) { stopCamera(); note(WHY[e.name] || 'Trình duyệt này không mở được camera. Bạn sao chép link rồi dán vào Safari hoặc Chrome.', true); go.querySelector('span').textContent = 'Thử lại'; $('#inapp').hidden = false; }
  go.disabled = false;
}
$('#back').onclick = async () => { try { await startStream(); $('#lost').hidden = true; } catch { stopCamera(); toast('Chưa bật được camera. Bạn kiểm tra quyền camera rồi thử lại nhé.', 5); } };
// Cảnh cây đã che kín hình thì tạm ngắt camera cho đỡ tốn pin, vẫn giữ quyền. Vào ngôi nhà bật lại để chụp lén ảnh cho dây ảnh
let camNghi = false;
function tamNgatCam(off) { camNghi = off; stream?.getVideoTracks().forEach(k => (k.enabled = !off)); if (off) cam.pause(); else if (stream) cam.play().catch(() => {}); }
function stopCamera() { camNghi = false; tipAt = null; stream?.getTracks().forEach(k => k.stop()); stream = null; cam.srcObject = null; document.body.classList.remove('live'); face = beardAt = rawFace = want = null; people.clear(nhom); hands = []; fx.tip = null; }
const camMap = () => coverMap(cam.videoWidth, cam.videoHeight, W, H);
tracker.onFace = (list, view) => {
  if (!stream) return; const map = camMap(); list = list.filter(f => { const x = map((f.a.x + f.b.x) / 2, 0)[0]; return x > 0 && x < W; }); /* người đứng ngoài mép màn hình không tính */ people.push(list, map, t, view); if (nhom > 1 && !people.spots && (mode === 'play' && phase !== 'gom' && people.count(t) >= nhom || booth.on && (people.count(t) >= nhom || booth.tuoi > 2.5))) people.seat(); /* vừa bật lại camera hoặc vào phòng hóa trang */ if (mode === 'world') world.onFace(people.list.filter(p => t - p.at < 0.8).length); const r = people.main?.raw; tracker.views = tiles(people.enough(t), r ? (r.top.y + r.chin.y) / 2 : [0.35, 0.55, 0.75][Math.floor(t) % 3], Math.min(1, W / H * cam.videoHeight / cam.videoWidth)); const p = people.main; if (p && p.at === t) { rawFace = p.raw; face = p.pose; beardAt = p.beard; faceAt = t; }
};
tracker.onHands = h => {
  hands = h; const cach = t - handAt, dt = Math.min(0.25, cach); handAt = t; if (mode !== 'play' || !stream || drag?.moving) return; const aspect = cam.videoWidth / cam.videoHeight, id = STEPS[step].id; if (phase === 'ask' && id === 'globe' ) mine = null; mine = id === 'globe' ? myHand(h, aspect) : null; aim(handSpot(id === 'globe' && mine && h.length ? [mine] : h), dt);
  if (phase === 'hat') { // tay ai người đó dùng
    const map = camMap(), cua = tay.map(() => []); for (const q of h) { const k = nhom > 1 ? people.owner(...map(q.lm[9].x, q.lm[9].y)) : 0; if (k >= 0) cua[k].push(q); }
    for (const [k, T] of tay.entries()) {
      if (bo[k].chot) { T.tip = T.raw = null; continue; } const ng = nhom > 1 && people.at(k); if (ng) T.swipe.far = Math.max(0.05, Math.min(0.16, 1.2 * ng.pose.scale / (cam.videoHeight * Math.max(W / cam.videoWidth, H / cam.videoHeight)))); // người đứng xa thì quãng vuốt trên hình ngắn hơn
      const far = q => T.raw ? Math.hypot(q.lm[8].x - T.raw.x, q.lm[8].y - T.raw.y) : 0, p = pointer([...cua[k]].sort((a, b) => far(a) - far(b)), aspect)?.lm[8];
      if (p) { if (T.raw && (T.so > 1 || cua[k].length > 1) && Math.hypot(p.x - T.raw.x, p.y - T.raw.y) > 0.3) T.swipe.lost(); /* hai tay mà nhảy xa là đổi sang tay kia, một tay thì là vuốt nhanh */ T.swipe.win = Math.max(0.6, Math.min(1.1, cach * 2.2)); T.so = cua[k].length; T.thay = t; T.raw = p; T.tip = map(p.x, p.y); T.muot.add(...T.tip, performance.now() / 1000); const d = T.swipe.add((1 - p.x) * aspect, p.y, t); if (d) changeHat(d, k); } else if (t - T.thay > Math.max(0.35, cach * 1.5)) { T.swipe.lost(); T.tip = T.raw = null; } // vuốt nhanh thì máy hay mất dấu tay một nhịp, chưa bỏ đường vuốt vội
      if (bo[k].hm >= 1 && T.ok.add(match('ok', cua[k], aspect), dt)) { T.ok.reset(); chotMu(k); if (phase !== 'hat') return; }
    }
    tipAt = tay.find(T => T.tip)?.tip || null;
  }
  if (shown === 'globe' && (phase === 'shake' || phase === 'show') && mine) { const p = mine.lm[9], before = shake.turns.length, jump = lastMine && Math.hypot(p.x - lastMine.x, p.y - lastMine.y) > 0.3; flip = jump ? 3 - flip : flip; lastMine = p; const yes = shake.add(p.x * aspect, p.y, t, flip); if (shake.turns.length > before) shook(); if (yes && phase === 'shake') pass('tay'); }
  const mat = t - faceAt < 2 ? [rawFace, ...people.list.slice(1).map(p => p.raw)] : [], cheek = (id === 'heart' || id === 'beard') && mat.some(f => nearCheek(h, f, aspect)) ? 1 : 0; if (phase !== 'ask') moved = false; else if (!cheek || clock > 3) moved = true; // tay còn để ở má từ pha trước thì chưa tính là vuốt cằm
  if (phase === 'ask' && hold.add(id === 'heart' ? cheek : id === 'beard' ? (clock > 0.7 && moved && mat.some(f => nearChin(h, f, aspect)) ? 1 : 0) : match(STEPS[step].hand, h, aspect), dt)) pass('tay');
  if (nhom < 2 && h.length && (phase === 'hat' ? !tipAt && !tay[0].ok.value : phase === 'ask' && !hold.value) && (roiTay += dt) > 1.5) tracker.hands(2);
};
// Ghi lại tay đang ở đâu và đi về phía nào, để giữa hai lần nhận diện quả cầu vẫn trôi tiếp chứ không đứng khựng
function aim(q, dt) {
  if (!q) { wantV = { x: wantV.x * 0.4, y: wantV.y * 0.4 }; return; } const top = unit() * 3.2, far = want && Math.hypot(q.x - want.x, q.y - want.y) > unit() * 0.7, go = k => want && !far && dt > 0.01 ? Math.max(-top, Math.min(top, (q[k] - want[k]) / dt)) : 0; wantV = { x: wantV.x * 0.35 + go('x') * 0.65, y: wantV.y * 0.35 + go('y') * 0.65 }; want = q; wantT = t;
}
let moved = false, tipAt = null, mine = null, lastMine = null, flip = 1, storm = 0;
const shook = () => { storm = Math.min(1, storm + 0.22); if (spot) { fx.puff(spot.x, spot.y, spot.scale, calm ? 5 : 18); spot.kick = 1; } if (!calm) fx.meteor(1 + (storm > 0.6)); }; // mỗi lần lắc, tuyết văng ra và rơi dày thêm
// Bàn tay đang giữ quả cầu: lần đầu lấy tay đang xòe, sau đó theo tay gần chỗ cũ nhất
function myHand(h, aspect) { if (!h.length) return mine; const q = mine?.lm[9], far = a => q ? Math.hypot(a.lm[9].x - q.x, a.lm[9].y - q.y) : match('palm', [a], aspect) ? 0 : 1; return [...h].sort((a, b) => far(a) - far(b))[0]; }
// Chỗ đặt quả cầu và trái tim theo tay. Hai tay thì nằm giữa hai tay, một tay thì nằm ngay trên tay
function handSpot(h) {
  const id = phase === 'ask' ? STEPS[step].id : shown, U = unit(); if (!h.length || id !== 'globe' && id !== 'heart') return null; const map = camMap(), P = (q, i) => map(q.lm[i].x, q.lm[i].y), mid = (...p) => [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length], long = Math.hypot(P(h[0], 0)[0] - P(h[0], 9)[0], P(h[0], 0)[1] - P(h[0], 9)[1]), lim = (v, a, b) => Math.max(a, Math.min(b, v));
  let x, y, scale, roll = 0;
  if (id === 'heart') { // tim nằm trên bàn tay đang chỉ má. Có hai tay thì theo tay gần chỗ cũ nhất
    const at = q => mid(P(q, 5), P(q, 17)), far = q => { const [a, b] = at(q); return want ? Math.hypot(a - want.x, b - want.y) : 0; }, q = [...h].sort((a, b) => far(a) - far(b))[0], [a, b] = at(q), size = Math.hypot(P(q, 0)[0] - P(q, 9)[0], P(q, 0)[1] - P(q, 9)[1]);
    return { x: a, y: b, scale: lim(size * 0.75, U * 0.12, U * 0.17), roll: 0 };
  }
  if (h.length > 1) {
    const a = mid(P(h[0], 0), P(h[0], 9)), b = mid(P(h[1], 0), P(h[1], 9)), gap = Math.hypot(a[0] - b[0], a[1] - b[1]);
    [x, y] = mid(a, b); scale = lim(gap * 0.42, U * 0.17, U * 0.3); roll = Math.atan2((b[1] - a[1]) * Math.sign(b[0] - a[0] || 1), Math.abs(b[0] - a[0])) * 0.8;
  } else { [x, y] = mid(P(h[0], 5), P(h[0], 17)); scale = lim(long * 1.25, U * 0.17, U * 0.25); y -= scale * 0.55; const a = P(h[0], 0), b = P(h[0], 9); roll = Math.atan2(b[0] - a[0], a[1] - b[1]) * 0.8; } // quả cầu nằm trên lòng bàn tay, nghiêng theo tay
  x = lim(x, scale, W - scale); const under = face && Math.abs(x - face.x) < face.scale * 0.8 + scale * 0.35 ? face.chin + scale * 0.95 : scale; // quả cầu nằm dưới cằm, không che miệng
  return { x, y: Math.min(H - scale * 1.15, Math.max(under, y)), scale, roll: lim(roll, -0.6, 0.6) };
}
// Dùng cùng bộ lọc lò xo và bộ đếm đổi chiều cho ngón tay, chuột và camera.
function moveObject(e) {
  const scale = unit() * SIZE[shown];
  const x = Math.max(scale, Math.min(W - scale, e.clientX));
  const y = Math.max(scale, Math.min(H - scale, e.clientY));
  want = { x, y, scale, roll: 0 };
  wantV.x = wantV.y = 0;
  wantT = t;
  if (shown === 'heart') {
    if (e.type === 'pointerdown') fx.shoot(x, y);
    return;
  }
  const before = shake.turns.length;
  const ok = shake.add(x / unit(), y / unit(), t);
  if (shake.turns.length > before) shook();
  if (ok && phase === 'shake') pass('kéo');
}
addEventListener('pointerdown', e => {
  if (e.target.closest('button')) { music.tap(); return; }
  if (mode === 'tree' && ended && e.isPrimary) { const g = quaTai(e.clientX, e.clientY); if (g) { music.tap(); dive(g); } return; }
  if (!e.isPrimary || e.button !== 0 || !$('#lost').hidden) return;
  if (phase === 'snap' && clock > 0.6 && !snapped) { clock = Math.max(clock, SHOT); return; }
  if (mode !== 'play') return;
  const moving = (shown === 'globe' || shown === 'heart') && (phase === 'show' || phase === 'shake');
  if (!moving && phase !== 'hat') return;
  if (!moving && nhom > 1) { const k = people.owner(e.clientX, e.clientY); if (k >= 0 && !bo[k].chot) { dangChon = k; markHat(); } } // vuốt màn hình ngay trên người nào thì đổi mũ người đó
  drag = { id: e.pointerId, x: e.clientX, moving };
  e.target.setPointerCapture?.(e.pointerId);
  if (moving) {
    if (shown === 'globe') shake.q = null;
    moveObject(e);
  } else fx.finger(e.clientX, e.clientY);
});
addEventListener('pointermove', e => {
  if (mode === 'tree' && ended && e.pointerType === 'mouse') $('#experience').style.cursor = quaTai(e.clientX, e.clientY) ? 'pointer' : '';
  if (drag?.id !== e.pointerId || mode !== 'play') return;
  if (drag.moving) { moveObject(e); return; }
  if (phase !== 'hat') return;
  fx.finger(e.clientX, e.clientY);
  const dx = e.clientX - drag.x;
  if (Math.abs(dx) > 40) {
    changeHat(Math.sign(dx));
    drag = fx.tip = null;
  }
});
for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) addEventListener(k, e => {
  if (drag?.id !== e.pointerId) return;
  drag = null;
  if (!tipAt) fx.tip = null;
});
// ---- Cây mang tên
function buildTree(progressive = false) {
  const d = pixelRatio(W, H, devicePixelRatio), foot = H - $('#end').offsetTop;
  tc.width = W * d; tc.height = H * d;
  tx.setTransform(d, 0, 0, d, 0, 0);
  tree = plant({ name, hat: cayMu, wish: LOI_CHUC, w: W, h: H, d, foot,
    scale: quality.level === 0 ? 0.75 : 1, progressive });
  piles = tree.cay.map(() => new Pile()); tree.back = (x, at) => fx.fly(x, at - 5);
  if (progressive) {
    const pending = tree;
    const prepare = () => {
      if (pending === tree && !pending.prepare(3)) requestAnimationFrame(prepare);
    };
    requestAnimationFrame(prepare);
  }
}
function startTree() {
  document.body.classList.remove('playing');
  drag = null;
  if (tree) tree.prepare(); else buildTree();
  mode = 'tree'; phase = ''; flash = null; hx.clearRect(0, 0, W, H); treeT = 0; from = null; ended = false; giftAt = { x: W / 2, y: H * 0.56, scale: unit() * SIZE.gift }; if (stage) cayMu.forEach((m, i) => { if (m.top) { may(i).crown.shape('A', m.id); may(i).crown.shape('B', m.top); } }); $('#ask').hidden = $('#hats').hidden = true; music.chime(6); tc.hidden = false; tc.style.opacity = 0; $('#bar').classList.remove('on'); $('#wish').textContent = `${LOI_CHUC} Cây thông xếp từ tên ${name}.`;
}
const pileU = () => unit() * (wide() ? 0.7 : 0.86); // màn ngang thấp, quà nhỏ lại cho khỏi che lời chúc
// Mỗi cây một đống quà. Nhóm thì đống nhỏ lại vừa gốc cây của mình
const quaU = c => tree.cay.length > 1 ? Math.min(pileU(), c.maxHW * 2.3) : pileU();
function quaTai(x, y) { for (const [i, c] of tree.cay.entries()) { const g = piles[i].hit(c, quaU(c), x, y); if (g) return g; } }
function placeOpen() { if (!tree) return; const c = tree.front; hot = piles[tree.cay.indexOf(c)].hot(c, quaU(c)); const b = $('#open').style; b.left = `${hot.x}px`; b.top = `${hot.y}px`; b.width = `${Math.max(88, hot.s * 1.5)}px`; b.height = `${Math.max(88, hot.s * 1.5)}px`; }
function dive(g) { if (mode !== 'tree' || !ended) return; mode = 'dive'; diveT = 0; placeOpen(); if (g?.s) hot = g; $('#open').hidden = true; $('#end').classList.remove('on'); $('#end').inert = true; $('#gl').style.opacity = 0; music.slam(0.7); buzz(30); }
function updateDive(dt) { diveT += dt; hx.clearRect(0, 0, W, H); tree.cay.forEach((c, i) => piles[i].draw(hx, t, 99, c, quaU(c), true, hot)); drawDive(hx, calm ? Math.min(diveT, 1.4) : diveT, hot, W, H, unit(), t, calm); if (diveT > (calm ? 0.8 : DIVE)) enter(); }
function enter(solo) { if (camNghi) tamNgatCam(false); people.clear(Math.max(2, nhom)); mode = 'world'; tree = null; tc.width = 1; hx.clearRect(0, 0, W, H); tc.hidden = true; world.open({ name, hat: cayMu.map(h => h.id).join(','), refused: opening.times, solo }); }
const world = new World({ root: $('#world'), sound: music, calm, photos, toast, link: () => link, chiaSe: shareWeb, card: () => getCard(), inApp, save: async (blob, name, kind) => { const r = await saveCard(blob, name, kind); if (r === 'saved') toast('Đã tải ảnh xuống'); if (r === 'show') showPhoto(blob); }, big: blob => showPhoto(blob), again: () => $('#again').click(),
  cam: { get on() { return !!stream; }, video: cam, stop: () => stopCamera(), open: () => startStream().then(() => true, () => { stopCamera(); return false; }), look: () => stream && tracker.send('face', cam), faces: n => tracker.faces(n) },
  booth: { start: boothStart, mac: boothMac, nen: boothNen, stop: boothStop, shoot: label => new Promise(ok => snap(label, ok)), smile: () => people.smile, get state() { return booth; }, bo: k => bo[k], get nhom() { return nhom; }, get ten() { return ten; } } });
$('#open').onclick = $('#hint').onclick = () => dive();
function finish() { placeOpen(); $('#open').hidden = false; ended = true; tc.setAttribute('aria-label', `Cây thông xếp từ tên ${name}`); const end = $('#end'); end.inert = false; end.classList.add('on'); $('#wish').focus({ preventScroll: true }); }
const getCard = () => card ||= makeCard(name, LOI_CHUC, cayMu).catch(e => { card = null; throw e; });
$('#save').onclick = async () => {
  $('#save').disabled = true;
  try { const blob = await getCard(), r = await saveCard(blob, name); if (r === 'saved') toast('Đã tải ảnh xuống'); if (r === 'show') showPhoto(blob); } catch { toast('Chưa tạo được ảnh. Bạn chụp màn hình giúp mình nhé.'); }
  $('#save').disabled = false;
};
function showPhoto(blob) { const img = $('#photo img'); if (img.src) URL.revokeObjectURL(img.src); img.src = URL.createObjectURL(blob); $('#photo').showModal(); }
$('#close').onclick = () => $('#photo').close(); $('#photo').addEventListener('close', () => { const img = $('#photo img'); if (img.src) { URL.revokeObjectURL(img.src); img.removeAttribute('src'); } });
const link = location.origin + location.pathname;
async function copyLink() { try { await navigator.clipboard.writeText(link); toast('Đã sao chép link'); } catch { toast(`Bạn sao chép link này nhé: ${link}`, 10); } }
async function shareWeb() {
  if (!navigator.share) return copyLink();
  try { await navigator.share({ title: document.title, text: CHIA_WEB.loi, url: link }); } catch (e) { if (e.name !== 'AbortError') copyLink(); }
}
$('#share').onclick = $('#chia-web button').onclick = shareWeb;
$('#chia-web span').textContent = CHIA_WEB.o; $('#chia-web b').textContent = link.replace(/^https?:\/\/|\/$/g, ''); $('#chia-web button').textContent = CHIA_WEB.nut;
$('#again').onclick = () => { // giữ tên cũ trong ô, không phát lại video
  stopCamera(); boothStop(); world.close(); photos.reset(); $('#open').hidden = true; ended = false; mode = 'intro'; $('#experience').hidden = true; stage = tree = null; intro.mode = 'form'; intro.town = 99; $('#end').inert = true; $('#end').classList.remove('on'); $('#go span').textContent = 'Chơi với camera'; note(ASK);
  $('#intro').hidden = $('#intro').inert = false; resize(); showForm(); requestAnimationFrame(() => $('#intro').classList.remove('off'));
};

document.addEventListener('visibilitychange', () => music.hush(document.hidden));

// ---- Mỗi khung hình
function headPose(dt) { // bám theo mặt, mất mặt quá 1 giây thì về giữa phía trên
  const rest = { x: W / 2, y: H * 0.2, scale: unit() * 0.17, ex: [1, 0, 0], ey: [0, 1, 0], ez: [0, 0, 1] }, seen = face && t - faceAt < 1; return { seen, pose: filter.push(seen ? face : rest, dt) };
}
const wobble = () => sway(0.1);
// Mặc đồ cho mọi người trong hình. pose: chỗ mặt người chính. mu, rau: độ hiện chung. khan: phòng hóa trang có khăn
function macDo(dt, pose, { mu = 1, rau = 1, khan = false } = {}) {
  const U = unit(), co = new Set(), put = (c, v, o) => { c.put('A', v); c.put('B', v); c.set({ t, ...o }); }, vao = swiped || step || booth.on ? 1 : 0.25;
  if (!khan) for (const E of stage.extra) E.main.set({ alpha: 0 });
  people.list.forEach((p, i) => {
    const s = nhom > 1 ? p.seat : i; if (!p.ok || s == null || co.has(s)) return; co.add(s); const d = boCua(s), E = may(s), chinh = p === people.main && nhom < 2 && !khan, q = chinh ? pose : p.hat.push(p.pose, dt); // chinh: chơi một mình thì mất mặt mũ về nghỉ ở giữa; nhóm và phòng hóa trang thì mũ đứng yên tại chỗ rồi mờ đi
    p.in = chinh ? 1 : cl((p.in || 0) + (t - p.at < 0.8 ? dt / 0.5 : -dt / 0.4));
    put(E.crown, { ...q, frame: q, rx: -0.2, ry: wobble() }, { m: d.hm, spread: calm ? 0 : U * 0.14, size: hatSize(Math.max(0, d.hat), q.scale), alpha: mu * p.in * (d.hat < 0 ? 1 - d.hm : Math.min(1, d.hm * 3 + vao)) });
    if (d.bM > 0) {
      const b = (chinh ? beardFilter : p.hair).push(p.beard, dt); p.sy += (p.beard.sy - p.sy) * (1 - Math.exp(-dt * 8)); const v = { x: b.x, y: b.y, scale: b.scale, frame: { ex: b.ex, ey: b.ey.map(k => k * p.sy), ez: b.ez } };
      E.beard.put('B', v); E.beard.put('A', { ...v, scale: b.scale * 0.9 }); E.beard.set({ t, m: d.bM, open: 0, white: 0, spread: calm ? 0 : b.scale * 0.5, size: Math.max(3, b.scale * 0.062), alpha: rau * p.in * cl(d.bM * 4) });
    } else E.beard.set({ alpha: 0 });
    if (khan) put(E.main, { ...q, frame: q }, { m: d.sM, open: 0, stir: 0, spread: calm ? 0 : U * 0.12, size: Math.max(3.4, q.scale * 0.088), alpha: p.in * cl(d.sM * 3) });
  });
  for (const c of [0, 1, 2]) if (!co.has(c)) {
    if (!c && nhom < 2 && !khan) put(stage.crown, { ...pose, frame: pose, rx: -0.2, ry: wobble() }, { m: bo[0].hm, spread: calm ? 0 : U * 0.14, size: hatSize(bo[0].hat, pose.scale), alpha: mu * Math.min(1, bo[0].hm * 3 + vao) }); else may(c).crown.set({ alpha: 0 }); // chơi một mình mà chưa thấy mặt thì mũ chờ ở giữa
    may(c).beard.set({ alpha: 0 }); if (khan) may(c).main.set({ alpha: 0 });
  }
}
// Mất mặt thì mũ nghỉ ở giữa phía trên, xem headPose
const hatSize = (i, scale) => Math.max(4, scale * [0.085, 0.1, 0.115, 0.1, 0.1][i]);
function updatePlay(dt) {
  const S = STEPS[step], U = unit(), M = stage.main, both = phase !== 'show' && phase !== 'snap' || shown === 'globe' || shown === 'heart';
  if (stream && tracker.w) { tracker.send('face', cam); if (both && phase !== 'gom') tracker.send('hand', cam); } // hai luồng riêng, mặt và tay không phải chờ nhau
  else if (stream && tracker.canSend('face', cam)) { turn++; const often = phase === 'snap' ? shown === 'heart' && turn % 2 : tracker.views.length > 1 ? turn % 2 /* còn phải soi từng phần, chia đều cho mặt */ : S.id === 'globe' ? turn % 7 : phase === 'hat' ? turn % 4 : S.id === 'beard' ? turn % 2 : turn % 3; /* pha quả cầu dồn hết cho tay */ tracker.send(both && tracker.ready.hand && often && phase !== 'gom' ? 'hand' : 'face', cam); }
  const { seen, pose } = headPose(dt), cho = phase === 'gom' || stream && !seen && phase === 'hat' && !bo[0].hm && clock < 1.5 && !swiped; // chờ thấy mặt rồi mũ mới tụ lại
  if (!cho) { if (!bo[0].hm && seen && !swiped) filter.p = face; for (const d of bo) d.hm = Math.min(1, d.hm + dt / MORPH); }
  if (shown === 'beard' || shown === 'gift') beardM = Math.min(1, beardM + dt / 0.9); for (const d of bo) d.bM = beardM;
  macDo(dt, pose, { mu: phase === 'gom' ? 0 : 1, rau: shown === 'gift' ? 1 - 0.85 * cl(clock / 0.5) : 1 }); if (phase === 'hat' && khoaLuc && clock - khoaLuc > 15) chooseHat();

  // quả cầu, trái tim theo tay; hộp quà ở giữa màn hình
  const big = shown === 'globe' || shown === 'heart' || shown === 'gift'; mainM = Math.min(1, mainM + dt / MORPH); shake.cool(dt); flakes += dt * (0.08 + shake.power * 1.1);
  if (big) {
    const base = { x: nhom > 1 && shown === 'heart' && face ? face.x : wide() && shown !== 'gift' ? Math.min(W * 0.8, W / 2 + U * 0.75) : W / 2, y: shown === 'gift' ? H * 0.56 : Math.min(H * 0.6, face && seen ? Math.max(H * 0.5, face.chin + U * 0.3) : H * 0.5), scale: U * (nhom > 1 && shown === 'heart' ? 0.14 : SIZE[shown]), roll: 0 }, free = shown !== 'gift' && want ? want : base, ahead = free === want ? Math.min(0.13, t - wantT + 0.045) : 0, next = { ...free, x: free.x + wantV.x * ahead, y: free.y + wantV.y * ahead }, goal = shown === 'gift' ? free : shown === 'heart' ? besideFace(next, phase === 'snap' ? snapAt : { x: 0, y: 0, w: W, h: H }, face) : next; spot ||= { ...goal }; spot.vx ??= 0; spot.vy ??= 0; spot.kick ??= 0; const k = 1 - Math.exp(-dt * (shown === 'gift' ? 30 : 11)); for (const q of ['scale', 'roll']) spot[q] += (goal[q] - spot[q]) * k;
    if (shown === 'gift') { spot.x += (goal.x - spot.x) * k; spot.y += (goal.y - spot.y) * k; } else { // lò xo bám theo chỗ tay sắp tới
      const tx = goal.x, ty = goal.y, w = 17, n = 3, h = dt / n; for (let i = 0; i < n; i++) { spot.vx += ((tx - spot.x) * w * w - 1.7 * w * spot.vx) * h; spot.vy += ((ty - spot.y) * w * w - 1.7 * w * spot.vy) * h; spot.x += spot.vx * h; spot.y += spot.vy * h; }
    } spot.kick *= Math.exp(-dt * 7); const lean = spot.roll + (calm || shown === 'gift' ? 0 : Math.max(-0.5, Math.min(0.5, spot.vx / U * 0.22))), pop = 1 + 0.07 * spot.kick * Math.sin(spot.kick * 9);
    const c = Math.cos(lean), n = Math.sin(lean), v = { ...spot, goc: spot.scale, scale: spot.scale * pop, ...turnOf(shown), frame: { ex: [c, n, 0], ey: [-n, c, 0], ez: [0, 0, 1] } };
    if (shown === 'heart' && !calm) { const beat = (clock0 % 1.05) / 1.05, p = q => Math.exp(-(((beat - q) * 11) ** 2)); v.scale *= 1 + 0.16 * (p(0.2) + 0.6 * p(0.42)); if (mainM >= 1 && (clock0 % 0.12) < dt) { if (want && t - wantT < 0.6) fx.shoot(spot.x, spot.y - spot.scale * 0.5); else if (Math.floor(clock0 / 0.12) % 3 === 0) fx.rain(spot.x, spot.y - spot.scale * 0.3); } }
    if (shown === 'heart') { heartAt = v; if (nhom > 1) timNhom(v, dt); } // hộp hé nắp cho trái tim chui vào, đóng lại, rung một cái rồi mở tung
    const peep = shown === 'gift' && !calm ? 0.42 * eio(cl((clock - 0.6) / 0.2)) * (1 - eio(cl((clock - GIFT.in) / 0.14))) : 0, jolt = shown === 'gift' && !calm ? Math.sin(Math.PI * cl((clock - GIFT.in) / 0.32)) : 0; if (jolt) { v.scale *= 1 + 0.07 * jolt; const k = Math.sin(clock * 46) * 0.05 * jolt, c = Math.cos(k), n = Math.sin(k); v.frame = { ex: [c, n, 0], ey: [-n, c, 0], ez: [0, 0, 1] }; }
    if (shown === 'gift' && clock > GIFT.in && !gulped) { gulped = true; music.boing(1); buzz(20); } const open = shown === 'gift' ? Math.max(peep, eio(cl((clock - GIFT.open) / 0.45))) : 0; M.put('A', v); M.put('B', v); M.set({ t, m: mainM, open, ft: flakes, stir: shake.power, spread: calm ? 0 : U * 0.2, size: Math.max(3.4, spot.scale * (shown === 'gift' ? 0.098 : 0.076)) }); if (open > 0.2 && clock > GIFT.open) goldFrom(v, clock - GIFT.open - 0.1); if (shown === 'gift') giftAt = { x: v.x, y: v.y, scale: v.scale };
  }
  for (const c of chus) c?.go(shown === 'heart' ? phase === 'ask' ? 'wait' : 'heart' : shown === 'beard' ? 'wait' : shown === 'gift' ? 'gift' : ''); clock0 += dt; M.set({ t, alpha: M.u.alpha.value + ((big ? phase === 'ask' ? shown === 'heart' ? 0 : 0.2 : 1 : 0) - M.u.alpha.value) * (1 - Math.exp(-dt * (big ? 12 : 5))) });
  storm = shown === 'globe' ? storm * Math.exp(-dt * 0.22) : 0; const snow = shaken && shown === 'globe' ? Math.max(0.18, storm) : 0; fx.shower = shown === 'globe' && !calm && phase !== 'ask' ? (shaken ? 0.8 : 0.25) + storm * 1.8 : 0; falling += (snow - falling) * (1 - Math.exp(-dt * 3)); stage.snow.visible = falling > 0.02; Object.entries({ t, amount: falling, pull: 0, size: U * 0.02 }).forEach(([k, v]) => (stage.snow.u[k].value = v));

  if (phase === 'hat' && stream) hatTip(); else if (phase === 'gom') updateGom(dt);
  if (stream && phase === 'ask') {
    const holding = Math.min(1, hold.value / hold.need);
    $('#bar').classList.toggle('on', holding > 0.02);
    $('#bar').style.setProperty('--p', holding.toFixed(2));
  }
  if (phase === 'ask' || phase === 'shake') { if ((clock > WAIT || tracker.failed) && !$('#skip').classList.contains('on')) { $('#skip').classList.add('on'); if (tracker.failed) $('#skip').textContent = 'Máy chưa nhận diện được tay, chạm để tiếp tục'; } if (nhom > 1 && clock > 6 && !hold.value) pass('chạm'); /* đông người dễ kẹt, quá 6 giây thì tự hiện */ }
  else if (phase === 'show') { if (shown === 'globe' && !shaken) { if (clock > 0.6) ask('shake', 'Lắc quả cầu tuyết'); } else if (clock > S.look && !(shown === 'globe' && shake.power > 0.3 && clock < 4.5)) S.snap ? snap(S.snap, next) : next(); }
  drawOver(dt, U);
}
let clock0 = 0, falling = 0;
// Mỗi người một trái tim: tim của người chính theo tay, tim những người kia nằm trước ngực họ
let tims = [];
function timNhom(v, dt) {
  const mot = people.main?.seat ?? 0, U = unit(), k = 1 - Math.exp(-dt * 8); let e = 0;
  ten.forEach((_, i) => {
    if (i === mot) { tims[i] = v; return; }
    const p = people.at(i), s = U * 0.13, x = p ? p.pose.x : W * (i + 0.5) / nhom, y = p ? Math.min(H - s * 1.4, p.pose.chin + s * 1.5) : H * 0.6, q = tims[i] && tims[i] !== v ? tims[i] : { x, y }, c = stage.extra[e++].main;
    tims[i] = { ...v, x: q.x + (x - q.x) * k, y: q.y + (y - q.y) * k, scale: v.scale / v.goc * s }; c.follow(stage.main); c.set({ size: Math.max(3, s * 0.076) }); c.put('A', tims[i]); c.put('B', tims[i]);
  });
}
function goldFrom(B, since) { const g = stage.gold; g.visible = true; g.u.since.value = since; g.u.size.value = unit() * 0.022; g.u.hub.value.set(B.x, B.y - B.scale * 0.35, B.scale * 0.8); }
function updateTree(dt) {
  treeT += dt; const T = tree.T, tt = calm ? T.end : treeT, U = unit(), still = tt < 0.9;
  if (treeT < 1.5 + dt) tc.style.opacity = eio(cl(treeT / 1.5));
  if (still && stream) tracker.send('face', cam); if (stream && treeT > 1.6 && !camNghi) { document.body.classList.remove('live'); tamNgatCam(true); } // trời đã che kín hình. Camera để chờ cho trò chơi, có nút tắt trong ngôi nhà
  if (stage) {
    stage.beard.set({ alpha: 0 }); for (const E of stage.extra) for (const c of Object.values(E)) c.set({ alpha: 0 });
    if (still || !from) { const main = headPose(dt).pose; from = tree.cay.map((_, i) => { const p = nhom > 1 && people.at(i); return p ? p.hat.push(p.pose, dt) : main; }); }
    tree.cay.forEach((cay, i) => { // mũ của ai bay lên cây của người đó
    const c = cay.crownAt(tt, from[i]), a = -0.16 * c.u, mix = (p, q) => p.map((v, i) => v + (q[i] - v) * c.v), mu = may(i).crown;
    const spin = tt > T.land || tt < T.crown ? 0 : c.u * TAU, v = { x: c.x, y: c.y, scale: c.scale, frame: basis(mix(from[i].ex, [Math.cos(a), Math.sin(a), 0]), mix(from[i].ey, [-Math.sin(a), Math.cos(a), 0])), rx: -0.2 - 0.08 * c.u, ry: wobble() + spin };
    mu.put('A', v); mu.put('B', v); mu.set({ t, m: cayMu[i]?.top ? eio(cl(treeT / 0.7)) : 1, spread: 0, size: Math.max(tree.cay.length > 1 ? 2.4 : 3.6, c.scale * 0.085), alpha: 1 });
    });
    // hộp quà trượt xuống gốc rồi tan vào cây, hạt vàng tắt dần
    if (treeT - dt < 1.9) {
      const k = eio(cl(treeT / 1.1)), B = { ...turnOf('gift'), ...giftAt }; for (const [p, q] of [['x', tree.cx], ['y', tree.groundY - U * 0.06], ['scale', U * 0.11]]) B[p] = giftAt[p] + (q - giftAt[p]) * k;
      const gone = treeT >= 1.9 ? 0 : 1 - cl((treeT - 1.1) / 0.8); stage.main.put('A', B); stage.main.put('B', B); stage.main.set({ t, m: 1, open: 1, alpha: gone, size: U * 0.019 * (1 - 0.45 * k) });
      stage.snow.visible = false; goldFrom(B, STEPS.at(-1).look - GIFT.open - 0.1 + treeT); stage.gold.u.fade.value = gone; stage.gold.visible = gone > 0;
    }
  }
  hx.clearRect(0, 0, W, H); fx.shower = !calm && treeT > 4 ? 0.22 : 0; fx.draw(hx, t, dt); if (treeT < 4) tree.cay.forEach((c, i) => { chus[i]?.go('climb'); chus[i]?.draw(hx, t, dt, { w: W, h: H, u: U, tree: c }); }); // tim còn rơi dở thì rơi nốt, chữ cái leo lên ngọn cây
  tree.draw(tx, tt, stage ? from : null); if (!calm) fx.fall(hx, t, cl((treeT - 1.4) / 1.6), y => y < tree.topY ? 0 : tree.half(Math.min(y, tree.baseY))); const age = (calm ? T.end + 1 : treeT) - T.greet; if (age > 0) tree.cay.forEach((c, i) => piles[i].draw(hx, t, age, c, quaU(c), calm)); if (!ended && age > (calm ? 0 : 1.6)) finish();
}
function drawOver(dt, U) { // lớp trên cùng: hiệu ứng quanh màn hình, rồi bàn tay hướng dẫn
  hx.clearRect(0, 0, W, H); if (phase === 'hat' && stream) { for (const T of tay) if (T.tip) { const l = T.veo || T.tip; T.veo = T.muot.step(dt, performance.now() / 1000); /* giờ thật: t của trò chơi chạy chậm lại khi máy tụt khung, đoán theo nó thì lố */ fx.tip = l; fx.finger(...T.veo); } else T.veo = T.muot.p = null; if (!tipAt && !drag) fx.tip = null; }
  fx.draw(hx, t, dt); chus.forEach((c, i) => c?.draw(hx, t, dt, { w: W, h: H, u: U, side: i - (chus.length - 1) / 2, heart: nhom > 1 ? tims[i] : heartAt, gift: giftAt })); if (!stream) return;
  if (phase === 'gom') return veDiemDanh();
  const z = U * 0.46, x = W * (wide() ? 0.23 : 0.5), gather = eio(cl(clock / 0.55));
  if (guideDirty && (phase === 'ask' || phase === 'shake' || (phase === 'hat' && (swiped ? bo[dangChon].hm >= 1 : clock > 0.9)))) measureGuide();
  if (phase === 'hat' && nhom > 1) veTenMu();
  if (phase === 'hat' && !tipAt && (swiped ? bo[dangChon].hm >= 1 : clock > 6)) { drawGuide(hx, 'ok', x, hatsTop - U * 0.17, U * 0.34, { gather: 1, fold: 1, burst: 0, alpha: 0.75 + 0.25 * Math.sin(t * 3) }, t); return; }
  if (phase === 'hat') { if (!swiped && !tipAt && clock > 0.9) { const c = (clock % 1.9) / 1.9, go = calm ? 0 : eio(cl(c * 1.6)) * 2 - 1, a = cl(c * 8) * cl((1 - c) * 5), y = hatsTop - U * 0.34 * 0.5, X = x + go * U * 0.24; drawGuide(hx, 'point', X, y, U * 0.34, { gather: eio(cl((clock - 0.9) / 0.5)), fold: 1, burst: 0, alpha: calm ? 1 : a }, t); if (!calm) for (let i = 0; i < 14; i++) dot(hx, X - i * U * 0.018 * a - U * 0.03, y - U * 0.15 + Math.sin(i * 2 + t * 5) * 3, 5 - i * 0.3, [255, 214, 130], a * (1 - i / 14)); } return; }
  const y = phase === 'ask' || phase === 'shake' ? handAtY(U) : 0, k = (Math.max(0, clock - 0.6) % 2.6) / 2.6, fold = calm ? 1 : eio(cl(k * 4)) * (1 - eio(cl((k - 0.82) / 0.18)));
  if (phase === 'ask') drawGuide(hx, STEPS[step].hand, x, y, z, { gather, fold, burst: 0 }, t); else if (phase === 'shake') { if (!hands.length || t - handAt > 0.6) drawGuide(hx, 'palm', x + (calm ? 0 : Math.sin(clock * 9) * U * 0.055 * cl(clock)), y, z, { gather, fold: 0, burst: 0 }, t); }
  else if (flash) { burst += dt / 0.5; if (burst >= 1) flash = null; else drawGuide(hx, flash, x, sayTop - z * 0.5, z, { gather: 1, fold: 1, burst }, t); }
}
// Vòng sáng quanh từng mặt lúc điểm danh, đầy vòng thì hiện tên
function veDiemDanh() {
  const L = people.list.filter(p => t - p.at < 1).sort((a, b) => a.pose.x - b.pose.x), co = L.filter(p => p.ok);
  for (const p of L) {
    const { x, y, scale: s } = p.beard, r = s * 1.8, cy = y - s * 0.6, k = p.ok ? 1 : cl((t - p.born) / 0.6); hx.lineCap = 'round'; hx.lineWidth = Math.max(3, s * 0.09);
    for (const [a, c] of [[1, 'rgba(255,246,242,.35)'], [k, p.ok ? '#7fe0a8' : '#ffd27a']]) { hx.strokeStyle = c; hx.beginPath(); hx.arc(x, cy, r, -Math.PI / 2, -Math.PI / 2 + TAU * a); hx.stroke(); }
    const n = p.ok && ten[co.indexOf(p)]; if (!n) continue; hx.font = `400 ${Math.max(20, s * 0.62)}px "Cherry Bomb One", system-ui, sans-serif`; hx.textAlign = 'center'; hx.lineWidth = 5; hx.lineJoin = 'round'; hx.strokeStyle = 'rgba(42,20,60,.85)'; hx.strokeText(n, x, cy + r + s * 0.8); hx.fillStyle = '#fff6f2'; hx.fillText(n, x, cy + r + s * 0.8);
  }
}
// Tên từng người dưới cằm lúc chọn mũ, chốt rồi thì có dấu tích xanh
function veTenMu() {
  for (const p of people.list) {
    if (!p.ok || p.seat == null || t - p.at > 1) continue; const d = bo[p.seat], s = nhom > 2 && !wide() ? ten[p.seat] + (d.chot ? ' ✓' : '') : `${ten[p.seat]}: ${d.chot ? 'xong ✓' : HATS[d.hat].name}`, z = Math.max(14, Math.min(20, p.pose.scale * 0.3)), y = Math.min(p.pose.chin + p.pose.scale * 0.55, wide() ? H * 0.9 : hatsTop - 8 || H); hx.font = `700 ${z}px "Baloo 2", system-ui, sans-serif`; const w = hx.measureText(s).width + z * 1.4;
    hx.fillStyle = d.chot ? '#2f9e68' : p.seat === dangChon ? '#b8620f' : 'rgba(42,20,60,.82)'; hx.beginPath(); hx.roundRect(p.pose.x - w / 2, y - z, w, z * 1.75, z); hx.fill(); hx.fillStyle = '#fff'; hx.textAlign = 'center'; hx.textBaseline = 'middle'; hx.fillText(s, p.pose.x, y - z * 0.08); hx.textBaseline = 'alphabetic';
  }
}
// ---- Phòng chụp chung: camera tràn màn hình, chọn đồ và nền động. Nút bấm nằm trong js/hoa-trang.js
// chung: số người cần có trong khung
async function boothStart(chung) {
  if (!loaded) await prepareStage(); stage ||= loaded; if (!stage || !stream) return false;
  $('#experience').hidden = false; Object.assign(booth, { on: true, chung, nen: new Map(), tuoi: 0 }); bo = bo.map(d => moiBo(Math.max(0, d.hat))); fitLayers(); fx.clear(); fx.resize(W, H, unit()); fx.setName(name); filter.p = beardFilter.p = null; phase = ''; people.clear(Math.max(nhom, chung)); tracker.faces(soMat());
  for (const c of [0, 1, 2]) { const M = may(c); M.crown.shape('A', 'dust'); M.crown.shape('B', HATS[boCua(c).hat].id); M.beard.shape('A', 'dust'); M.beard.shape('B', 'beard'); M.main.shape('A', 'dust'); M.main.shape('B', 'scarf'); for (const k of ['crown', 'beard', 'main']) M[k].set({ m: 0, alpha: 0 }); }
  stage.snow.visible = stage.gold.visible = false; document.body.classList.add('live', 'booth'); $('#gl').style.opacity = 1; return true;
}
// k: ô của người mặc. mon: món phụ kiện, nhom: các món không đeo cùng lúc với nó
function boothMac(k, { hat, beard, scarf, mon, bo: khac = [] }) {
  const d = bo[k]; if (hat != null && hat !== d.hat) doiMu(k, hat); if (beard != null) d.beard = beard; if (scarf != null) d.scarf = scarf;
  if (mon) { if (d.mon.get(mon)?.on) d.mon.get(mon).on = false; else { for (const q of khac) if (d.mon.has(q)) d.mon.get(q).on = false; d.mon.set(mon, { on: true, a: d.mon.get(mon)?.a || 0 }); } } music.tick();
}
// Bật tắt từng nền, bật được nhiều nền cùng lúc. '' là tắt hết. Quá ba nền (máy yếu là hai) thì nền bật sớm nhất nhường chỗ, kẻo rối mắt và giật
const NEN_FX = { star: ['hang', 'sky'], men: ['men'], flow: ['flow'] };
function boothNen(k) {
  const B = booth.nen, tat = q => { B.delete(q); NEN_FX[q]?.forEach(f => fx.stop(f)); }; music.tick();
  if (!k) return [...B.keys()].forEach(tat); if (B.has(k)) return tat(k);
  if (B.size >= (quality.level ? 3 : 2)) tat(B.keys().next().value);
  NEN_FX[k]?.forEach(f => fx.start(f)); B.set(k, NEN_FX[k] ? null : new NenDong(k, W, H, quality.level === 0));
}
function boothStop() { if (!booth.on) return; booth.on = false; booth.chung = 0; booth.nen.clear(); phase = ''; photos.end(); fx.clear(); hx.clearRect(0, 0, W, H); $('#gl').style.opacity = 0; document.body.classList.remove('booth', 'live'); for (const c of stage?.clouds || []) c.set({ alpha: 0 }); tracker.faces(1); }
function updateBooth(dt) {
  booth.tuoi += dt; if (stream) tracker.send('face', cam); const { pose } = headPose(dt), len = (v, on) => on ? Math.min(1, v + dt / 0.9) : Math.max(0, v - dt / 0.3);
  for (const d of bo) { d.hm = Math.min(1, d.hm + dt / MORPH); d.bM = len(d.bM, d.beard); d.sM = len(d.sM, d.scarf); for (const q of d.mon.values()) q.a = len(q.a, q.on); }
  macDo(dt, pose, { khan: true }); hx.clearRect(0, 0, W, H); const mat = people.list.filter(p => p.ok && t - p.at < 1).map(p => ({ x: p.beard.x, y: p.beard.y - p.beard.scale * 0.5, r: p.beard.scale * 1.7 }));
  fx.shower = booth.nen.has('star') && !calm ? 1.2 : 0; fx.draw(hx, t, dt); if (booth.nen.has('star')) fx.fall(hx, t, 1, y => mat[0] && Math.abs(y - mat[0].y) < mat[0].r * 1.4 ? mat[0].r * 0.9 : 0); for (const n of booth.nen.values()) n?.draw(hx, t, calm ? 0 : dt, mat);
  people.list.forEach((p, i) => { const s = nhom > 1 ? p.seat : i; if (!p.ok || s == null || !p.eye) return; const e = { ...p.kinh.push(p.eye, dt) }; p.nose = p.nose ? p.nose.map((v, j) => v + (p.eye.nose[j] - v) * (1 - Math.exp(-dt * 14))) : p.eye.nose; e.nose = p.nose; for (const [id, q] of boCua(s).mon) if (q.a > 0) deoDo(hx, id, e, q.a * p.in, t); });
}
function update(dt) {
  t += dt;
  clock += dt;
  if (mode === 'intro') return intro.draw(t, dt);
  if (mode === 'dive') return updateDive(dt);
  if (mode === 'world') {
    world.update(dt);
    if (!booth.on) return;
    updateBooth(dt);
  } else if (mode === 'play') updatePlay(dt);
  else if (mode === 'tree') updateTree(dt);
  else return;
  stage?.render();
  if (phase === 'snap') updateSnap();
}
function loop(now) {
  const dt = Math.max(0, (now - last) / 1000);
  last = now;
  if (!document.hidden && $('#lost').hidden && !$('#photo').open) {
    if (quality.sample(dt) && (mode === 'play' || mode === 'tree' || booth.on)) fitLayers();
    update(Math.min(0.05, dt));
  }
  requestAnimationFrame(loop);
}
document.addEventListener('visibilitychange', () => {
  last = performance.now();
  quality.reset();
});
// Các đường dẫn vào trò chơi vẫn mở độc lập với thư và hũ.
const only = new URLSearchParams(location.search).get('tro');
if (only && world.has(only)) {
  name = 'bạn'; ten = [name];
  opening.stop();
  $('#intro').hidden = true;
  enter(only);
} else {
  incoming(opening, nguoiCu);
  if (!$('.direct-post')) nguoiCu();
}
// Máy này đã chơi rồi (kể cả chơi dở) thì tự bỏ qua màn dọa, hỏi luôn muốn đi đâu. Thêm ?dau vào link để xem lại màn dọa
function nguoiCu() {
  const u = new URL(location.href), nho = getLocal('ten') || myTree()?.ten;
  if (!nho || u.searchParams.has('dau')) { u.searchParams.delete('dau'); history.replaceState(null, '', u); document.documentElement.classList.remove('cu'); return false; } // bỏ ?dau khỏi link để lần tải lại sau không bị dọa nữa
  intro.jump(); const cu = splitNames(nho); chonNhom(Math.min(MOST, cu.length)); oTen.forEach((o, i) => { o.value = cu[i] || ''; }); if (takeName()) menu();
  return true;
}
function moTrinhDuyet() { // đang ở trong Zalo, Messenger, TikTok: mời mở bằng trình duyệt ngay từ đầu, khỏi xem hết màn dọa rồi mới biết không bật được camera
  const ua = navigator.userAgent, M = TRINH_DUYET, android = /Android/i.test(ua), app = /Zalo/i.test(ua) ? 'Zalo' : /Instagram/i.test(ua) ? 'Instagram' : /TikTok|musical_ly|Bytedance/i.test(ua) ? 'TikTok' : /Messenger|FB_IAB|FBAN|FBAV/i.test(ua) ? 'Facebook' : 'ứng dụng này';
  const box = document.createElement('div'); box.className = 'inapp-card'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-labelledby', 'inapp-t');
  box.innerHTML = `<h2 id="inapp-t"></h2><p></p><p class="cach"></p><div class="nut"></div>`; box.querySelector('h2').textContent = M.tieuDe; box.querySelector('p').textContent = M.vi.replaceAll('{app}', app); box.querySelector('.cach').textContent = android ? M.android : M.ios;
  const row = box.querySelector('.nut'), url = location.href;
  if (android) { const a = document.createElement('a'); a.textContent = M.chrome; a.href = `intent://${location.host}${location.pathname}${location.search}${location.hash}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(url)};end`; row.append(a); }
  const copy = document.createElement('button'); copy.type = 'button'; copy.textContent = M.chep; copy.className = android ? 'phu' : ''; copy.onclick = () => navigator.clipboard.writeText(url).then(() => toast(M.daChep, 5), () => toast(url, 12)); row.append(copy);
  const stay = document.createElement('button'); stay.type = 'button'; stay.textContent = M.tiep; stay.className = 'quiet'; stay.onclick = () => { box.remove(); $('#begin').focus({ preventScroll: true }); }; row.append(stay);
  $('#opening').append(box); (row.firstElementChild).focus?.({ preventScroll: true });
}
if (inApp && opening.step === 'idle' && !$('.direct-post') && !$('.ret-menu')) moTrinhDuyet();
{ const ve = () => { veMu.shift()?.(); if (veMu.length) calmly(ve); }; calmly(ve); }
window.__san = 1; $('#begin').classList.remove('cho'); if (window.__cho && opening.step === 'idle' && !$('.direct-post')) $('#begin').click(); // người xem đã chạm trước khi JS tải xong
requestAnimationFrame(n => { last = n; requestAnimationFrame(loop); });

function firstShapes({ crown, beard, main, extra }) {
  return [
    () => crown.shape('A', 'dust'), () => crown.shape('B', HATS[0].id),
    () => beard.shape('A', 'dust'), () => beard.shape('B', 'beard'),
    () => main.shape('A', 'dust'), () => main.shape('B', 'globe'),
    ...extra.flatMap(E => [() => E.crown.shape('A', 'dust'), () => E.crown.shape('B', HATS[0].id)])
  ];
}

// Mỗi lượt rảnh chỉ chuẩn bị một phần nhỏ để thao tác và video vẫn được ưu tiên.
function warmUp(renderer) {
  const jobs = [
    () => renderer.r?.compileAsync(renderer.scene, renderer.cam).catch(() => {}),
    ...firstShapes(renderer).map(job => () => { if (mode === 'intro') job(); }),
    () => {
      if (mode !== 'intro' || !renderer.r) return;
      // Lượt vẽ ẩn đầu tiên nạp bộ đệm WebGL trước khi bật camera.
      fitLayers(renderer);
      renderer.render();
      renderer.r.clear();
    },
    () => { if (mode === 'intro') khung.ve(innerWidth, innerHeight); },
    ...warmGuide('point'), ...warmGuide('ok'),
    ...HATS.slice(1).map(h => () => make(h.id, renderer.crown.n, 3)),
    ...['heart', 'gift'].map(k => () => make(k, renderer.main.n, 9)), ...fx.warm()
  ];
  function run() {
    if (loaded !== renderer || mode === 'tree' || mode === 'world') return warmed();
    jobs.shift()?.();
    if (jobs.length) calmly(run); else warmed();
  }
  calmly(run);
}
// Như schedule, nhưng màn dọa đang có hình hoặc chữ chuyển động thì đợi: chỉ chạy lúc chờ chạm, lúc vòng tròn đứng yên, lúc chờ chọn, hoặc khi đã qua màn dọa
function calmly(job) { mode === 'intro' && !['idle', 'still', 'pick', 'gone'].includes(opening.step) ? setTimeout(calmly, 120, job) : schedule(job); }
function schedule(job) { return window.requestIdleCallback ? requestIdleCallback(job, { timeout: 160 }) : setTimeout(job, 32); }
function prepareHands() {
  const jobs = [...new Set(['point', 'ok', ...STEPS.slice(1).map(s => s.hand)])].flatMap(k => [...warmGuide(k)]);
  function run() {
    if (!stream) return;
    jobs.shift()?.();
    if (jobs.length) schedule(run);
  }
  schedule(run);
}

if (DEBUG) { // mở trang với ?thongso để xem tốc độ; chạm vào bảng để sao chép
  const fps = () => Math.round(quality.fps), text = () => [`${fps()} khung/giây, nét x${(stage?.r?.getPixelRatio() ?? stage?.d)?.toFixed(2) ?? '-'}`, `mặt ${tracker.ms('face') ?? '-'} ms, tay ${tracker.ms('hand') ?? '-'} ms`, `${stage?.d ? 'Canvas 2D' : 'WebGL'}, ${stream ? tracker.kind.hand || 'đang nạp' : 'camera tắt'}${tracker.failed ? ', lỗi ' + tracker.failed : ''}`, `nhận diện ở ${tracker.where}: mặt ${tracker.ready.face ? tracker.kind.face : 'chưa nạp'}, tay ${tracker.ready.hand ? tracker.kind.hand : 'chưa nạp'}, thấy ${people.list.length} mặt${tracker.error ? ', lỗi khung: ' + tracker.error.slice(0, 80) : ''}`, `tay: ${hands.map(h => `${h.label || '-'} ${h.score.toFixed(1)}`).join(', ') || '-'}`, ...log, `mũ: ${cayMu.map(h => h.name)}`].join('\n');
  const box = $('#stats'); box.hidden = false; setInterval(() => (box.textContent = text()), 300); box.onclick = () => navigator.clipboard.writeText(`${text()}\nMàn hình ${W}x${H}\n${navigator.userAgent}`).then(() => toast('Đã sao chép thông số'), () => toast('Bạn chụp màn hình giúp mình nhé.'));
  window.__thu = { trongApp: moTrinhDuyet, update, tracker, intro, world, photos, get stage() { return stage; }, get people() { return people; }, get s() { return { nhom, ten, mode, step, phase, clock, treeT, people: people.list, shower: fx.shower, ended, name, bo, tay, dangChon, shown, swiped, shaken, power: shake.power, spot, want, beardM, tree, log, seen: t - faceAt, stream: !!stream, hands, hold: hold.value }; } };
}
