import { HEN as C, GUI_THU as G, CAY_THU as CT, GUI_MA as M, CAY_TOI as T } from '../noi-dung.js';
import { coCay, datCay, guiThu, xemCay, taiGiong, readHash, inbox, myTree, setMyTree } from './cloud.js';
import { slug, maHopLe } from './loi.js';
const fill = (s, name) => s.replaceAll('{tên}', name);
import { el, button } from './story.js';
import { limits, decodeMail, encodeMail } from './keepsakes.js';

export function field(label, max, long = false) {
  const group = el('label', 'post-field', label);
  const input = el(long ? 'textarea' : 'input'), counter = el('small');
  input.required = true;
  input.autocomplete = 'off';
  input.spellcheck = false;
  const count = () => {
    const chars = [...input.value];
    if (chars.length > max) input.value = chars.slice(0, max).join('');
    counter.textContent = Math.min(chars.length, max) + '/' + max;
  };
  input.oninput = e => { if (!e.isComposing) count(); };
  input.oncompositionend = count;
  group.append(input);
  if (long) group.append(counter);
  count();
  return { group, input, count };
}

export function panel(title) {
  const form = el('form', 'post-panel');
  const h = el('h2', '', title);
  h.tabIndex = -1;
  form.append(h);
  form.onsubmit = e => e.preventDefault();
  return form;
}

// Thu giọng: chạm để thu, chạm lần nữa để dừng, tối đa 20 giây, nghe lại được. Máy không thu được thì không hiện
function recorder() {
  const box = el('div', 'voice'), rec = window.MediaRecorder && navigator.mediaDevices?.getUserMedia;
  const api = { box, blob: null, stop() {} };
  if (!rec) { box.hidden = true; return api; }
  const go = button('🎙️ ' + G.thuAm, () => (busy ? finish() : start()), 'warm'), clock = el('small'), play = el('audio'), redo = button(G.thuLai, () => start(), 'later'), drop = button(G.xoaAm, () => reset(), 'later');
  play.controls = true;
  let busy = false, stream = null, media = null, parts = [], timer = 0, t0 = 0;
  const reset = () => { api.blob = null; play.removeAttribute('src'); play.hidden = redo.hidden = drop.hidden = true; go.hidden = false; go.textContent = '🎙️ ' + G.thuAm; clock.textContent = ''; };
  const finish = () => { if (media?.state === 'recording') media.stop(); };
  async function start() {
    reset();
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { clock.textContent = 'Chưa mở được micro.'; return; }
    const type = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/webm'].find(t => MediaRecorder.isTypeSupported?.(t));
    media = new MediaRecorder(stream, { ...(type && { mimeType: type }), audioBitsPerSecond: 32000 }); parts = [];
    media.ondataavailable = e => e.data.size && parts.push(e.data);
    media.onstop = () => {
      busy = false; clearInterval(timer); stream.getTracks().forEach(k => k.stop());
      const blob = new Blob(parts, { type: (media.mimeType || type || 'audio/webm').split(';')[0] });
      if (blob.size > 500000 || blob.size < 1200) { reset(); clock.textContent = blob.size > 500000 ? 'Đoạn thu nặng quá, bạn thu ngắn hơn nhé.' : ''; return; }
      api.blob = blob; play.src = URL.createObjectURL(blob); play.hidden = redo.hidden = drop.hidden = false; go.hidden = true; clock.textContent = '';
    };
    media.start(); busy = true; t0 = performance.now(); go.textContent = '⏹ ' + G.dungThu;
    timer = setInterval(() => { const s = (performance.now() - t0) / 1000; clock.textContent = Math.ceil(20 - s) + ' giây'; if (s >= 20) finish(); }, 250);
  }
  api.stop = () => { finish(); };
  reset(); box.append(go, play, redo, drop, clock);
  return api;
}

function share(url, title, text = '') {
  const row = el('div', 'link-row'), input = el('input', 'mail-link'), status = el('small');
  input.value = url; input.readOnly = true; input.setAttribute('aria-label', title);
  const copy = async () => { try { await navigator.clipboard.writeText(url); status.textContent = G.daChep; } catch { input.focus(); input.select(); } };
  const send = async () => { if (!navigator.share) return copy(); try { await navigator.share(text ? { url, text } : { url }); } catch (e) { if (e.name !== 'AbortError') copy(); } };
  const actions = el('div', 'post-actions'); actions.append(button(G.chia, send), button(G.chep, copy, 'warm'));
  row.append(el('h3', '', title), input, actions, status);
  return row;
}

// Gửi thư theo mã cây của người nhận. preset.ma: điền sẵn và khóa (mở từ link #gui=), preset.to: gợi ý mã từ tên người đã gửi mình
export function sendMail(next, preset = {}) {
  const form = panel(G.tieuDe);
  const code = field(M.maNhan, 16), msg = field(G.thu, limits.message, true), from = field(G.gui, limits.name), voice = recorder();
  const who = el('small', 'who'); code.group.append(who);
  code.input.autocapitalize = 'none'; code.input.inputMode = 'url'; code.input.placeholder = 'vd: anthy';
  if (preset.ma) { code.input.value = preset.ma; code.input.readOnly = true; } else if (preset.to) code.input.value = slug(preset.to);
  let timer = 0;
  const check = () => { clearTimeout(timer); const m = code.input.value.trim().toLowerCase(); who.textContent = '';
    if (!maHopLe(m)) return; timer = setTimeout(() => coCay(m).then(r => { if (code.input.value.trim().toLowerCase() !== m) return; who.textContent = r?.ten ? fill(M.guiCho, r.ten) : M.khongCo; }).catch(() => {}), 350); };
  code.input.addEventListener('input', check); check();
  const status = el('p', 'post-status'); status.setAttribute('role', 'status');
  const submit = el('button', '', G.gui1), actions = el('div', 'post-actions');
  actions.append(submit, button(C.sau, () => { voice.stop(); next(); }, 'later'));
  form.append(code.group, msg.group, voice.box, from.group, el('p', 'mail-warning', M.luuY), actions, status);
  form.onsubmit = async e => {
    e.preventDefault(); voice.stop();
    const [a, b, c] = [code, msg, from].map(f => f.input.value.trim()); const m = a.toLowerCase();
    if (!a || !b || !c) { status.textContent = C.thieu; return; }
    if (!maHopLe(m)) { status.textContent = T.maSai; code.input.focus(); return; }
    submit.disabled = true; status.textContent = G.dangGui;
    try {
      const r = await guiThu(m, c, b, voice.blob); let note = '';
      if (r.audio) await taiGiong(r.audio, voice.blob).catch(() => { note = G.xongGiong; });
      const row = el('div', 'post-actions');
      if (!preset.ma) row.append(button(M.guiTiep, () => form.replaceWith(sendMail(next))), button(C.tiep, next));
      else row.append(button(G.choiThu, next));
      form.replaceChildren(form.firstChild, el('p', 'post-status', fill(M.daGui, r.to)), ...(note ? [el('p', 'post-status', note)] : []), row);
    } catch (err) {
      submit.disabled = false;
      status.textContent = err.code === 'khong_co_cay' ? M.khongCo : err.code === 'cay_day' ? G.day : CT.mang;
    }
  };
  return form;
}

// Mở ô gửi thư phủ cả màn hình, gửi xong hoặc bấm để sau thì đóng lại rồi gọi then
export function popMail(preset = {}, then = () => {}) {
  const box = el('section', 'direct-post'); document.querySelector('main').append(box);
  box.append(sendMail(() => { box.remove(); then(); }, preset));
  box.querySelector(preset.ma || preset.to ? 'textarea' : 'input')?.focus({ preventScroll: true });
  return box;
}

// Cây thư của tôi: đặt mã một lần, nhận link để bạn bè viết thư. Mã chủ giữ trên máy này
export function myTreePanel(name, back) {
  const form = panel(T.tieuDe), status = el('p', 'post-status'); status.setAttribute('role', 'status');
  const show = t => {
    const base = location.origin + location.pathname, count = el('p', 'post-status');
    xemCay(t.chu).then(r => { if (r) count.textContent = T.soThu.replace('{số}', r.letters.length); }).catch(() => {});
    const row = el('div', 'post-actions'); row.append(button(T.ve, back));
    form.replaceChildren(form.firstChild, el('p', 'post-status', T.goiY), el('p', 'tree-code', t.ma), share(base + '#gui=' + t.ma, T.link, T.dang), count, share(base + '#chu=' + t.chu, T.khoa), row);
  };
  const mine = myTree();
  if (mine?.ma) { show(mine); return form; }
  const code = field(T.dat, 16), submit = el('button', '', T.tao), actions = el('div', 'post-actions');
  code.input.value = slug(name); code.input.autocapitalize = 'none';
  actions.append(submit, button(T.ve, back, 'later'));
  form.append(code.group, el('p', 'mail-warning', T.maSai), actions, status);
  form.onsubmit = async e => {
    e.preventDefault(); const m = code.input.value.trim().toLowerCase();
    if (!maHopLe(m)) { status.textContent = T.maSai; return; }
    submit.disabled = true;
    try { const r = await datCay(m, name); const t = { ma: r.ma, chu: r.chu, ten: name }; setMyTree(t); show(t); }
    catch (err) { submit.disabled = false; status.textContent = err.code === 'ma_trung' ? T.maTrung.replace('{gợi ý}', (m.slice(0, 12) + 'noel').slice(0, 16)) : err.code === 'ma_sai' ? T.maSai : T.loi; }
  };
  return form;
}

// Đọc link lúc mở trang: #cay= lưu cây được tặng, #thu= lưu thư kiểu cũ, #viet= mở ô viết thư chung.
// Thư chỉ hiện ở cảnh kết hoặc khi mở web lần sau, không hiện lúc mới vào
export function incoming(opening) {
  addEventListener('hashchange', () => { if (decodeMail(location.hash) || readHash(location.hash)) location.reload(); }); // dán link thư vào tab đang mở
  const hash = location.hash, clean = () => history.replaceState(null, '', location.pathname + location.search);
  const old = decodeMail(hash); if (old) { inbox.addOld(old); clean(); }
  const got = readHash(hash); if (!got) return;
  clean();
  if (got.kind === 'cay') { inbox.addTree(got.key); return; }
  if (got.kind === 'chu') { xemCay(got.key).then(r => r && setMyTree({ ma: r.ma, chu: got.key, ten: r.to })).catch(() => {}); return; }
  if (got.kind !== 'gui') return; // link viết chung kiểu cũ không dùng nữa
  const intro = document.querySelector('#intro'), overlay = el('section', 'direct-post');
  const close = () => { overlay.remove(); intro.hidden = false; opening.step = 'idle'; opening.embers(); document.querySelector('#begin').focus({ preventScroll: true }); };
  intro.hidden = true; opening.stop(); document.querySelector('main').append(overlay);
  overlay.append(sendMail(close, { ma: got.key }));
  overlay.querySelector('textarea')?.focus({ preventScroll: true });
}
