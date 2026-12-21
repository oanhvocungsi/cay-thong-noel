import { HEN as C, GUI_THU as G, CAY_THU as CT } from '../noi-dung.js';
import { taoCay, vietThem, tenCay, taiGiong, link, readHash, inbox } from './cloud.js';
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

function share(url, title) {
  const row = el('div', 'link-row'), input = el('input', 'mail-link'), status = el('small');
  input.value = url; input.readOnly = true; input.setAttribute('aria-label', title);
  const copy = async () => { try { await navigator.clipboard.writeText(url); status.textContent = G.daChep; } catch { input.focus(); input.select(); } };
  const send = async () => { if (!navigator.share) return copy(); try { await navigator.share({ url }); } catch (e) { if (e.name !== 'AbortError') copy(); } };
  const actions = el('div', 'post-actions'); actions.append(button(G.chia, send), button(G.chep, copy, 'warm'));
  row.append(el('h3', '', title), input, actions, status);
  return row;
}

// Gửi thư: tạo cây trên Supabase cho người nhận, lấy 2 link. Máy chủ lỗi thì tạo link kiểu cũ chỉ có chữ.
// preset.to: điền sẵn người nhận (khi viết lại cho người đã gửi mình)
export function sendMail(next, preset = {}) {
  const form = panel(G.tieuDe);
  const to = field(G.nhan, limits.name), msg = field(G.thu, limits.message, true), from = field(G.gui, limits.name), voice = recorder();
  if (preset.to) to.input.value = preset.to;
  const status = el('p', 'post-status'); status.setAttribute('role', 'status');
  const submit = el('button', '', G.gui1), actions = el('div', 'post-actions');
  actions.append(submit, button(C.sau, () => { voice.stop(); next(); }, 'later'));
  form.append(to.group, msg.group, voice.box, from.group, el('p', 'mail-warning', G.luuY), actions, status);
  form.onsubmit = async e => {
    e.preventDefault(); voice.stop();
    const [a, b, c] = [to, msg, from].map(f => f.input.value.trim());
    if (!a || !b || !c) { status.textContent = C.thieu; return; }
    submit.disabled = true; status.textContent = G.dangGui;
    const links = el('div', 'links');
    try {
      const r = await taoCay(a, c, b, voice.blob);
      if (r.audio) await taiGiong(r.audio, voice.blob).catch(() => { status.textContent = G.xongGiong; });
      inbox.addOwned({ to: a, chu: r.chu, doc: r.doc, viet: r.viet });
      links.append(share(link('cay', r.doc), fill(G.tang, a)), share(link('viet', r.viet), fill(G.ru, a)));
      if (status.textContent === G.dangGui) status.textContent = '';
    } catch {
      const hash = encodeMail(a, b, c); if (!hash) { status.textContent = C.thieu; submit.disabled = false; return; }
      status.textContent = G.cu; links.append(share(location.origin + location.pathname + hash, fill(G.tang, a)));
    }
    const more = el('div', 'post-actions'); more.append(button(C.tiep, next));
    form.replaceChildren(form.firstChild, links, status, more);
    links.querySelector('input')?.focus();
  };
  return form;
}

// Người được rủ viết chung: chỉ viết, không đọc được thư người khác
function writeOnly(key, who, done) {
  const form = panel(fill(G.viet, who)), msg = field(G.thu, limits.message, true), from = field(G.gui, limits.name), voice = recorder();
  const status = el('p', 'post-status'); status.setAttribute('role', 'status');
  const submit = el('button', '', G.gui1), actions = el('div', 'post-actions'); actions.append(submit);
  form.append(msg.group, voice.box, from.group, el('p', 'mail-warning', G.luuY), actions, status);
  form.onsubmit = async e => {
    e.preventDefault(); voice.stop();
    const [b, c] = [msg, from].map(f => f.input.value.trim()); if (!b || !c) { status.textContent = C.thieu; return; }
    submit.disabled = true; status.textContent = G.dangGui;
    try {
      const r = await vietThem(key, c, b, voice.blob);
      if (r.audio) await taiGiong(r.audio, voice.blob).catch(() => {});
      const ok = el('p', 'post-status', fill(G.vietXong, who)), row = el('div', 'post-actions'); row.append(button(G.choiThu, done));
      form.replaceChildren(form.firstChild, ok, row);
    } catch (err) { submit.disabled = false; status.textContent = err.code === 'cay_day' ? G.day : G.cu.split(',')[0] + '. Bạn thử lại sau nhé.'; }
  };
  return form;
}


// Đọc link lúc mở trang: #cay= lưu cây được tặng, #thu= lưu thư kiểu cũ, #viet= mở ô viết thư chung.
// Thư chỉ hiện trên cây ở màn nhập tên, sau màn mở đầu và video
export function incoming(opening) {
  addEventListener('hashchange', () => { if (decodeMail(location.hash) || readHash(location.hash)) location.reload(); }); // dán link thư vào tab đang mở
  const hash = location.hash, clean = () => history.replaceState(null, '', location.pathname + location.search);
  const old = decodeMail(hash); if (old) { inbox.addOld(old); clean(); }
  const got = readHash(hash); if (!got) return;
  clean(); if (got.kind === 'cay') { inbox.addTree(got.key); return; }
  const intro = document.querySelector('#intro'), overlay = el('section', 'direct-post');
  const close = () => { overlay.remove(); intro.hidden = false; opening.step = 'idle'; opening.embers(); document.querySelector('#begin').focus({ preventScroll: true }); };
  intro.hidden = true; opening.stop(); document.querySelector('main').append(overlay);
  overlay.append(el('p', 'post-status', CT.dangMo));
  tenCay(got.key).then(who => {
    if (!who) { overlay.replaceChildren(el('p', 'post-status', G.saiMa), button(G.choiThu, close)); return; }
    overlay.replaceChildren(writeOnly(got.key, who, close)); overlay.querySelector('textarea')?.focus({ preventScroll: true });
  }).catch(() => overlay.replaceChildren(el('p', 'post-status', CT.mang), button(G.choiThu, close)));
}
