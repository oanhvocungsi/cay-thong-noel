// Màn đếm ngược: khóa web tới mốc window.__mo (đặt trong index.html), ai có mã thì vào sớm. main.js chỉ chạy khi mở khóa
// Lửa là video vẽ sẵn, số là ảnh vẽ sẵn, chuyển động chỉ dời, phóng, làm mờ ảnh, nên máy yếu vẫn nhẹ. Nguồn vẽ: thiet-ke/bom-tan (ngoài repo)
// Web tĩnh, mã nguồn công khai: màn này chặn người xem bình thường, không chặn được người rành kỹ thuật
const MOC = window.__mo, DAU = Date.UTC(2026, 11, 1), NHO = 'mo-som', MUOI = 'noel-2512', VONG = 250000;
const BAM = '1033ceaa92c2aa08216fe3249e5547e85be6c64e35a9649a8861cdbb7db1cd33';
import { NHE } from './nhe.js';
const goc = document.documentElement, cong = document.getElementById('cong'), $ = s => cong.querySelector(s), nap = ms => new Promise(ok => setTimeout(ok, ms));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const o = Object.fromEntries([...cong.querySelectorAll('[data-o]')].map(e => [e.dataset.o, e])), nen = $('.nen'), lon = $('.lon b');
let lech = 0, truoc = -1, nhip = 0, dangMo = false;
const gio = () => Date.now() + lech;

const daMoSom = () => { try { return localStorage.getItem(NHO) === '1'; } catch { return false; } };
const vao = () => import('./main.js').catch(e => { window.__cong = 0; setTimeout(() => { throw e; }); }); // ném lại để index.html báo cho người xem

// Tách số giây còn lại thành ngày, giờ, phút, giây
export const tach = s => ({ ngay: Math.floor(s / 86400), gio: Math.floor(s / 3600) % 24, phut: Math.floor(s / 60) % 60, giay: s % 60 });

// Lấy giờ từ máy chủ, vì đồng hồ trên máy người xem có thể sai. Mất mạng thì dùng giờ của máy
async function hoiGio() {
  try {
    const d = Date.parse((await fetch(location.pathname, { method: 'HEAD', cache: 'no-store' })).headers.get('date'));
    if (d) lech = d + 500 - Date.now();
  } catch { /* giữ giờ của máy */ }
}

// ---- Hình
const chay = (e, khung, ms, nhipDo = 'cubic-bezier(.15,.9,.25,1)') => calm || !e.animate ? null : e.animate(khung, { duration: ms, easing: nhipDo });
function loe(e, khung, ms) { const a = chay(e, khung, ms); if (!a) return; e.style.visibility = 'visible'; a.onfinish = () => { e.style.visibility = ''; }; }
function rung(m) { const s = 1 + 2.2 * m / Math.min(innerWidth, innerHeight); chay(cong, [0, 1, -0.8, 0.5, -0.3, 0].map((k, i) => ({ transform: `translate(${k * m}px,${(i % 2 ? -1 : 1) * k * m * 0.7}px) scale(${k ? s : 1})` })), 420, 'linear'); }
function tia(e, ms, to) { const g = Math.random() * 360; chay(e, [{ opacity: 1, transform: `rotate(${g}deg) scale(.15)` }, { opacity: 0.9, offset: 0.5 }, { opacity: 0, transform: `rotate(${g + 9}deg) scale(${to})` }], ms, 'cubic-bezier(.1,.75,.3,1)'); }
// Mỗi chữ số một ảnh (t: thép, d: đỏ), vẽ vào canvas nhỏ nên đổi số không chớp. Đừng gộp thành dải: Safari 16.0 không cắt được
const anhSo = {};
function layAnh(ten) { if (!anhSo[ten]) { anhSo[ten] = new Image(); anhSo[ten].src = `media/cong/${ten}.webp`; } return anhSo[ten]; }
function veSo(cv, ten) {
  cv.dataset.ten = ten; const a = layAnh(ten);
  if (!a.naturalWidth) { a.addEventListener('load', () => { if (cv.dataset.ten === ten) veSo(cv, ten); }, { once: true }); return; }
  const x = cv.getContext('2d'); x.clearRect(0, 0, cv.width, cv.height); x.drawImage(a, 0, 0, cv.width, cv.height);
}
function ghi(e, t) {
  if (e.dataset.t === t) return false;
  e.dataset.t = t;
  while (e.children.length < t.length) { const i = document.createElement('i'), cv = document.createElement('canvas'); cv.width = 240; cv.height = 440; i.append(cv, document.createElement('em')); e.append(i); }
  while (e.children.length > t.length) e.lastChild.remove();
  [...t].forEach((c, k) => { const i = e.children[k]; if (i.lastChild.textContent !== c) { i.lastChild.textContent = c; veSo(i.firstChild, (e.parentNode.classList.contains('c-giay') ? 'd' : 't') + c); } });
  return true;
}
function khungNen() {
  const k = innerWidth < innerHeight ? 'doc' : 'ngang';
  if (nen.dataset.k === k) return;
  nen.dataset.k = k; nen.poster = `media/cong/nen-${k}.jpg`;
  if (!calm && !NHE) { nen.src = `media/cong/nen-${k}.mp4`; nen.play().catch(() => { /* chế độ tiết kiệm pin: giữ ảnh tĩnh */ }); }
}

// ---- Nứt vỡ: chia màn hình thành mảnh theo tia và vòng quanh tâm. Vết nứt chính là cạnh các mảnh, nên lúc vỡ mảnh tách đúng theo vết đã nứt
let kinh = null;
function chiaManh() {
  const W = innerWidth, H = innerHeight, n = NHE ? 5 : W < 700 ? 8 : 11, R = Math.hypot(W, H) / 2, tam = [W * 0.5, H * 0.5], goc0 = Math.random() * 6.283;
  const vong = [0.17, 0.42, 0.76, 1.5].map((r, k) => Array.from({ length: n }, (_, i) => { const a = goc0 + (i + (Math.random() - 0.5) * 0.55 + k * 0.12) / n * 6.283, d = R * r * (0.82 + Math.random() * 0.36); return [tam[0] + Math.cos(a) * d, tam[1] + Math.sin(a) * d]; }));
  const manh = [], canh = [[], [], []], gay = new Map();
  // cạnh gãy khúc như kính thật: chia đôi ba lần, mỗi lần lệch một chút. Hai mảnh kề nhau dùng chung một đường nên khít
  const duong = (a, b) => {
    if (gay.has(b) && gay.get(b).has(a)) return [...gay.get(b).get(a)].reverse();
    if (!gay.has(a)) gay.set(a, new Map());
    if (!gay.get(a).has(b)) {
      let q = [a, b];
      for (let k = 0; k < 3; k++) q = q.flatMap((c, i) => { const e = q[i + 1]; if (!e) return [c]; const g = (Math.random() - 0.5) * 0.24, t = 0.35 + Math.random() * 0.3; return [c, [c[0] + (e[0] - c[0]) * t - (e[1] - c[1]) * g, c[1] + (e[1] - c[1]) * t + (e[0] - c[0]) * g]]; });
      gay.get(a).set(b, q);
    }
    return gay.get(a).get(b);
  };
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    manh.push([tam, vong[0][i], vong[0][j]]); canh[0].push([tam, vong[0][i]], [vong[0][i], vong[0][j]]);
    for (let k = 0; k < 3; k++) {
      const a = vong[k][i], b = vong[k + 1][i], c = vong[k + 1][j], d = vong[k][j];
      if (k < 2 && Math.random() < 0.55) { manh.push([a, b, c], [a, c, d]); canh[k ? 2 : 1].push([a, c]); } else manh.push([a, b, c, d]);
      canh[k ? 2 : 1].push([a, b]); if (k < 2) canh[k ? 2 : 1].push([b, c]);
    }
  }
  const vien = p => p.flatMap((a, i) => duong(a, p[(i + 1) % p.length]).slice(0, -1));
  kinh = { W, H, tam, manh: manh.map(vien), canh: canh.map(l => l.map(([a, b]) => duong(a, b))) };
}
function nutKinh(nac) { // nấc 1 tới 3: vết nứt lan từ tâm ra mép, ánh lửa rò qua khe
  if (calm) return;
  const cv = $('.nut-kinh');
  if (!kinh || kinh.W !== innerWidth || kinh.H !== innerHeight) { chiaManh(); cv.width = kinh.W; cv.height = kinh.H; }
  const x = cv.getContext('2d'); x.lineCap = 'round';
  x.lineJoin = 'round';
  for (const q of kinh.canh[nac - 1]) {
    const a = q[0], b = q[q.length - 1], dx = b[0] - a[0], dy = b[1] - a[1], day = (1.25 - nac * 0.2) * (0.5 + Math.random() * 0.8);
    for (const [w, mau] of [[15, 'rgba(255,60,12,.13)'], [5, 'rgba(255,105,30,.42)']]) { x.lineWidth = w * day; x.strokeStyle = mau; x.beginPath(); q.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.stroke(); }
    x.strokeStyle = '#fff1d8'; for (let i = 1; i < q.length; i++) { x.lineWidth = day * (0.7 + Math.random() * 2.2); x.beginPath(); x.moveTo(...q[i - 1]); x.lineTo(...q[i]); x.stroke(); }
    x.lineWidth = 1; x.strokeStyle = 'rgba(255,215,180,.55)';
    for (let k = 0; k < 2; k++) { const t = Math.random(), g = (Math.random() - 0.5) * 0.9; x.beginPath(); x.moveTo(a[0] + dx * t, a[1] + dy * t); x.lineTo(a[0] + dx * (t + 0.16) - dy * g * 0.3, a[1] + dy * (t + 0.16) + dx * g * 0.3); x.stroke(); }
  }
  cv.style.visibility = 'visible'; phat('nut', 0.5 + nac * 0.16);
}
// Chụp lại màn hình đang thấy (khung lửa, chữ số, tiêu đề) bằng canvas rồi cắt thành mảnh. Làm trước lúc nổ và để gần như trong suốt cho máy nạp sẵn, vì cắt đúng lúc nổ thì khựng
let bay = null;
function catManh() {
  if (bay || calm) return;
  bay = [];
  const { W, H, tam, manh } = kinh, d = Math.min(1, (NHE ? 600 : 1100) / Math.max(W, H)), chup = document.createElement('canvas'), x = chup.getContext('2d'), hop = $('.manh');
  chup.width = W * d; chup.height = H * d; x.scale(d, d); x.fillStyle = '#1a0603'; x.fillRect(0, 0, W, H);
  if (nen.videoWidth && nen.readyState > 1) { const k = Math.max(W / nen.videoWidth, H / nen.videoHeight), w = nen.videoWidth * k, h = nen.videoHeight * k; x.drawImage(nen, (W - w) / 2, (H - h) / 2, w, h); }
  const thay = e => getComputedStyle(e).visibility !== 'hidden' && e.getClientRects().length;
  for (const i of cong.querySelectorAll('.cum b i')) {
    if (!thay(i)) continue;
    const r = i.firstChild.getBoundingClientRect(); x.drawImage(i.firstChild, r.left, r.top, r.width, r.height);
  }
  const td = $('h1');
  if (thay(td)) {
    const r = td.getBoundingClientRect(), cs = getComputedStyle(td), cao = parseFloat(cs.lineHeight), dong = r.height > cao * 1.5 ? ['ĐIỀU BÍ MẬT', 'SẮP ĐƯỢC HÉ LỘ'] : ['ĐIỀU BÍ MẬT SẮP ĐƯỢC HÉ LỘ'];
    x.font = `400 ${cs.fontSize} Anton`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#efe4dc'; dong.forEach((t, k) => x.fillText(t, W / 2, r.top + cao * (k + 0.5)));
  }
  for (const p of manh) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]), l = Math.max(0, Math.min(...xs)), t = Math.max(0, Math.min(...ys)), w = Math.min(W, Math.max(...xs)) - l, h = Math.min(H, Math.max(...ys)) - t;
    if (w < 3 || h < 3) continue;
    const c = document.createElement('canvas'), y = c.getContext('2d'); c.width = Math.ceil(w * d); c.height = Math.ceil(h * d); c.style.cssText = `left:${l}px;top:${t}px;width:${w}px;height:${h}px;opacity:.004`;
    y.scale(d, d); y.translate(-l, -t); y.beginPath(); p.forEach((q, i) => (i ? y.lineTo(...q) : y.moveTo(...q))); y.closePath(); y.save(); y.clip(); y.drawImage(chup, 0, 0, W, H);
    const sang = y.createLinearGradient(l, t, l + w, t + h), do_ = Math.random() * 0.22; sang.addColorStop(0, `rgba(255,235,215,${do_})`); sang.addColorStop(0.5, 'transparent'); sang.addColorStop(1, 'rgba(0,0,0,.3)'); y.fillStyle = sang; y.fillRect(l, t, w, h); y.restore();
    y.strokeStyle = 'rgba(255,196,140,.95)'; y.lineWidth = 3; y.stroke();
    hop.append(c);
    const gx = xs.reduce((a, b) => a + b) / p.length - tam[0], gy = ys.reduce((a, b) => a + b) / p.length - tam[1], g = Math.hypot(gx, gy) || 1, day = Math.max(W, H) * (0.14 + Math.random() * 0.3), ux = gx / g, uy = gy / g, z = Math.random() ** 2 * 560 - 160, q = () => (Math.random() - 0.5) * 2;
    const quay = `${q()},${q()},${q() * 0.6}`, goc1 = 50 + Math.random() * 170;
const cho = (k, roi) => `translate3d(${ux * day * k}px,${uy * day * k + roi}px,${z * Math.min(1, k)}px) rotate3d(${quay},${goc1 * k}deg)`;
    // bùng ra, lơ lửng quay chậm, rồi rơi
    bay.push([c, [{ transform: 'none', opacity: 1, easing: 'cubic-bezier(.1,.7,.4,1)' }, { transform: cho(0.45, 0), opacity: 1, offset: 0.13, easing: 'linear' }, { transform: cho(0.8, H * 0.02), opacity: 1, offset: 0.62, easing: 'cubic-bezier(.6,0,.9,.6)' }, { transform: cho(1.7, H * 0.75), opacity: 0.2 }], { duration: 2300 + Math.random() * 500, fill: 'both' }]);
  }
}

const thuCat = () => { try { catManh(); } catch { bay = null; } }; // máy không cắt được mảnh thì vẫn nổ sáng rồi vào

function dem() {
  const c = MOC - gio(), s = Math.max(0, Math.ceil(c / 1000));
  $('.ms').textContent = `.${Math.floor(Math.max(0, c) % 1000 / 100)}`;
  if (s === truoc) return;
  truoc = s;
  if (!s) return mo(false);
  for (const [k, v] of Object.entries(tach(s))) if (ghi(o[k], String(v).padStart(2, '0'))) chay(o[k], [{ transform: `scale(${k === 'giay' ? 1.24 : 1.5})`, opacity: 0.55 }, { transform: 'scale(.97)', opacity: 1, offset: 0.55 }, { transform: 'none' }], k === 'giay' ? 330 : 520);
  o.ngay.parentNode.hidden = $('.n').hidden = s < 86400;
  const p = Math.max(0, Math.min(1, (gio() - DAU) / (MOC - DAU)));
  $('.pt').textContent = `${(p * 100).toFixed(2)}%`; $('.ray i').style.transform = `scaleX(${p})`; $('.dom').style.left = `${p * 100}%`;
  $('.gio-may').textContent = `Giờ hệ thống: ${new Date(gio()).toLocaleTimeString('vi-VN')}`;
  const cuoi = s <= 10, moiCuoi = cuoi && !cong.classList.contains('cuoi');
  cong.classList.toggle('cuoi', cuoi);
  if (!cuoi) { tia($('.so .tia'), 800, 1.15); if (s % 60 === 0) { rung(7); loe($('.lo-do'), [{ opacity: 0.7 }, { opacity: 0 }], 1100); phat('bum', 0.8); } return; }
  if (moiCuoi) nhacCuoi();
  if (s === 1) setTimeout(() => { if (!dangMo) thuCat(); }, 520);
  ghi(lon, String(s)); // con số khổng lồ đập vào màn hình, càng về cuối càng mạnh
  chay(lon, [{ transform: 'scale(3.2)', opacity: 0 }, { transform: 'scale(.93)', opacity: 1, offset: 0.42 }, { transform: 'scale(1)' }, { transform: 'scale(1.05)' }], 960, 'cubic-bezier(.3,.8,.3,1)');
  setTimeout(() => { if (dangMo) return; if (s < 4) nutKinh(4 - s); tia($('.lon .tia'), 900, 2.3); rung(5 + (10 - s) * 1.1); loe($('.lo-do'), [{ opacity: 0.45 + (10 - s) * 0.05 }, { opacity: 0.1 }], 800); }, 150);
}

// ---- Tiếng: bật sẵn. Trình duyệt chỉ cho phát sau khi người xem chạm vào trang, nên chạm lần đầu ở bất kỳ đâu là nhạc vào. Dùng chung bộ phát với music.js. Trong nhac-10s.mp3 cú nổ nằm đúng giây thứ 10
let ra = null, bat = true, dangPhat = null; const kho = {}, nutTieng = $('.tieng');
function phat(ten, to, lap = false, tu = 0) {
  if (!bat || !kho[ten] || window.__ctx.state !== 'running') return null;
  const c = window.__ctx, n = c.createBufferSource(), l = c.createGain(); n.buffer = kho[ten]; n.loop = lap; l.gain.value = to; n.connect(l); l.connect(ra); n.start(0, tu); return { n, l };
}
function tat(x, s) { if (!x || !ra) return; const n = window.__ctx.currentTime; x.l.gain.setValueAtTime(x.l.gain.value, n); x.l.gain.linearRampToValueAtTime(0, n + s); x.n.stop(n + s + 0.05); }
function nhacCuoi() { tat(dangPhat, 0.5); dangPhat = phat('nhac-10s', 1, false, Math.max(0, 10 - (MOC - gio()) / 1000)); }
const nhanTieng = () => { nutTieng.setAttribute('aria-pressed', bat); nutTieng.textContent = `Âm thanh: ${bat ? 'Bật' : 'Tắt'}`; };
function vaoNhac() {
  if (!ra) return;
  nhanTieng(); ra.gain.value = bat && !document.hidden ? 1 : 0;
  if (!dangPhat && !dangMo && kho['nhac-cho'] && kho['nhac-10s']) truoc > 10 ? dangPhat = phat('nhac-cho', 0.85, true) : nhacCuoi();
}
async function taiTieng() {
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) { nutTieng.hidden = true; return; }
  const c = window.__ctx ??= new AC(); ra = c.createGain(); ra.connect(c.destination); c.addEventListener('statechange', vaoNhac); c.resume(); nhanTieng();
  await Promise.all(['nhac-cho', 'nhac-10s', 'bum', 'nut', 'vo'].map(async t => { try { const d = await (await fetch(`media/cong/${t}.mp3`)).arrayBuffer(); kho[t] = await new Promise((ok, hong) => c.decodeAudioData(d, ok, hong)); } catch { /* thiếu một tiếng thì vẫn xem được */ } }));
  vaoNhac();
}
const chamDau = () => { if (dangMo || !ra || window.__ctx.state === 'running') return; window.__ctx.resume(); };
nutTieng.onclick = () => { if (!ra) return; if (window.__ctx.state !== 'running') { bat = true; window.__ctx.resume(); } else bat = !bat; vaoNhac(); };

function khoa() {
  goc.classList.add('khoa'); window.__cong = 1;
  khungNen(); addEventListener('resize', khungNen);
  for (let n = 0; n < 10; n++) { layAnh('t' + n); layAnh('d' + n); }
  taiTieng(); for (const k of ['pointerdown', 'pointerup', 'touchend', 'keydown', 'click']) addEventListener(k, chamDau, true);
  dem(); nhip = setInterval(dem, 100);
  document.addEventListener('visibilitychange', () => {
    if (dangMo) return;
    if (ra) ra.gain.value = bat && !document.hidden ? 1 : 0;
    if (!document.hidden) { if (!calm && !NHE) nen.play().catch(() => {}); hoiGio().then(dem); }
  });
}

// Đợi máy rảnh: bốn khung hình liền nhau đều kịp nhịp, tối đa 4 giây
async function yen() {
  for (let n = 0, dau = performance.now(); n < 4 && performance.now() - dau < 4000;) { const a = performance.now(); await Promise.race([new Promise(requestAnimationFrame), nap(300)]); n = performance.now() - a < 60 ? n + 1 : 0; }
}

// Mở khóa: màn hình nứt rồi vỡ tung. Hết giờ thì đã nứt sẵn từ giây 3, vỡ đúng cú nổ của nhạc. Nhập mã thì nứt nhanh ba nấc. Ánh nổ che tới khi web bên trong sẵn sàng
async function mo(bangMa) {
  if (dangMo) return;
  let xong; window.__xong = new Promise(ok => (xong = ok)); // main.js đợi màn này tan hẳn mới dựng hình nặng
  dangMo = true; clearInterval(nhip); document.activeElement?.blur(); cong.style.pointerEvents = 'none';
  if (bangMa || (!kinh && !calm)) { tat(dangPhat, 0.9); for (let k = 1; k < 4; k++) { nutKinh(k); rung(4 + k * 3); loe($('.lo-do'), [{ opacity: 0.3 + k * 0.15 }, { opacity: 0.1 }], 300); await nap(300); } thuCat(); await Promise.race([yen(), nap(700)]); phat('bum', 1); }
  phat('vo', 0.9);
  $('.nut-kinh').style.visibility = ''; bay?.forEach(([c, khung, nhipBay]) => c.animate(khung, nhipBay));
  cong.classList.remove('cuoi'); cong.classList.add('mo', 'sang'); tia($('.lon .tia'), 1500, 3.4); rung(16);
  await nap(900);
  goc.classList.remove('khoa'); nen.remove();
  await Promise.all([Promise.race([vao(), nap(8000)]).then(yen), nap(1100)]);
  window.__cong = 0; cong.classList.add('tan-di');
  await nap(1200); cong.remove(); xong();
  if (ra) { window.__ctx.removeEventListener('statechange', vaoNhac); setTimeout(() => ra.disconnect(), 6000); } // để đuôi cú nổ ngân hết
}

async function dungMa(ma) {
  const khoaGoc = await crypto.subtle.importKey('raw', new TextEncoder().encode(ma), 'PBKDF2', false, ['deriveBits']);
  const b = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(MUOI), iterations: VONG }, khoaGoc, 256);
  return [...new Uint8Array(b)].map(v => v.toString(16).padStart(2, '0')).join('') === BAM;
}

const nut = $('.co-ma'), form = $('form'), so = $('input'), bao = $('.bao');
nut.onclick = () => { nut.hidden = true; form.hidden = false; so.focus(); };
let dangXet = false;
so.oninput = () => { so.value = so.value.replace(/\D/g, '').slice(0, 6); if (so.value) bao.textContent = ''; if (so.value.length === 6) xet(); };
form.onsubmit = e => { e.preventDefault(); so.value.length === 6 ? xet() : (bao.textContent = 'Mã phải đủ 6 số.'); };
async function xet() {
  if (dangXet || dangMo) return;
  dangXet = true; bao.textContent = 'Đang thử mã…';
  let dung = false, loi = 'Sai mã. Thử lại.';
  try { dung = await dungMa(so.value); } catch { loi = 'Trình duyệt này không kiểm tra được mã. Bạn mở bằng Chrome hoặc Safari nhé.'; }
  dangXet = false;
  if (dung) { try { localStorage.setItem(NHO, '1'); } catch { /* chế độ riêng tư: lần sau nhập lại */ } bao.textContent = 'Đúng mã. Đang giải mật.'; return mo(true); }
  bao.textContent = loi; so.value = ''; rung(8); loe($('.lo-do'), [{ opacity: 0.8 }, { opacity: 0 }], 700);
  if (!calm && form.animate) form.animate([0, -9, 8, -5, 3, 0].map(x => ({ transform: `translateX(${x}px)` })), 380);
}

if (goc.classList.contains('khoa')) { khoa(); hoiGio().then(dem); }
else {
  vao();
  if (daMoSom()) cong.remove(); else hoiGio().then(() => { if (Date.now() + lech < MOC) khoa(); else cong.remove(); }); // đồng hồ của máy chạy nhanh thì khóa lại
}
