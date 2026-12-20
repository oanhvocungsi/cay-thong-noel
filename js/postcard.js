import { HEN as C, SAO_GIAY } from '../noi-dung.js';
import { el, button, envelope } from './story.js';
import { limits, decodeMail, encodeMail, unlocked, getLocal } from './keepsakes.js';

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

export function sendMail(next) {
  const form = panel(C.hoiOm);
  const fields = [field(C.nhan, limits.name), field(C.thu, limits.message, true), field(C.gui, limits.name)];
  const warning = el('p', 'mail-warning', C.rieng);
  const submit = el('button', '', C.tao);
  const skip = button(C.sau, next, 'later');
  const status = el('p', 'post-status');
  status.setAttribute('role', 'status');
  const actions = el('div', 'post-actions');
  actions.append(submit, skip);
  const edit = () => form.replaceChildren(form.firstChild, ...fields.map(f => f.group), warning, actions, status);
  edit();
  form.onsubmit = e => {
    e.preventDefault();
    const hash = encodeMail(...fields.map(f => f.input.value.trim()));
    if (!hash) { status.textContent = C.thieu; return; }
    const url = location.origin + location.pathname + hash;
    const link = el('input', 'mail-link');
    link.value = url;
    link.readOnly = true;
    link.setAttribute('aria-label', C.duongDan);
    const manual = () => { status.textContent = C.thuChep; link.focus(); link.select(); };
    const copy = async () => {
      try { await navigator.clipboard.writeText(url); status.textContent = C.daChep; }
      catch { manual(); }
    };
    const share = async () => {
      if (!navigator.share) return copy();
      try { await navigator.share({ url }); }
      catch (err) { if (err.name !== 'AbortError') manual(); }
    };
    status.textContent = '';
    const row = el('div', 'post-actions');
    row.append(button(C.chia, share), button(C.chep, copy, 'warm'));
    const more = el('div', 'post-actions');
    more.append(button(C.sua, () => {
      status.textContent = ''; edit(); fields[1].input.focus();
    }, 'later'), button(C.tiep, next));
    form.replaceChildren(form.firstChild, warning, link, row, status, more);
    link.focus();
  };
  return form;
}

export function jar(back, direct = false) {
  const box = el('section', 'post-panel jar-panel');
  const heading = el('h2', '', C.hu);
  heading.tabIndex = -1;
  const vessel = el('div', 'glass-jar'), message = el('p', 'daily');
  message.setAttribute('aria-live', 'polite');
  let selected = -1, lastDay;
  const refresh = () => {
    const open = lastDay = unlocked();
    [...vessel.children].forEach((star, i) => {
      star.disabled = i >= open;
      star.setAttribute('aria-pressed', String(i === selected && i < open));
    });
    const text = selected >= 0 && selected < open ? SAO_GIAY[selected] : open ? C.ngay : C.hen;
    if (message.textContent !== text) message.textContent = text;
  };
  SAO_GIAY.forEach((_, i) => {
    const date = i < 8 ? (24 + i) + '/12' : '01/01';
    const star = button('', () => { selected = i; refresh(); }, 'paper-star');
    star.append(el('span', '', date));
    vessel.append(star);
  });
  refresh();
  const actions = el('div', 'post-actions');
  if (!direct) actions.append(button(C.sau, back, 'later'));
  actions.append(button(direct ? C.batDau : C.xong, back));
  box.append(heading, vessel, message, actions);
  // Dừng hẹn giờ khi rời hũ. Kiểm tra lại ngày khi quay về từ một tab khác.
  const timer = setInterval(() => {
    if (!box.isConnected) clearInterval(timer);
    else if (!document.hidden && lastDay !== unlocked()) refresh();
  }, 1000);
  return box;
}

function receive(mail, play) {
  const wrapper = el('div', 'incoming');
  const cover = envelope(), open = button(C.mo, () => {
    const page = el('article', 'page-letter received');
    const heading = el('h2', '', mail.to);
    heading.tabIndex = -1;
    page.append(heading, el('p', '', mail.message), el('p', 'sender', mail.from), button(C.vao, play));
    wrapper.replaceChildren(page);
    heading.focus();
  });
  wrapper.append(el('p', 'addressee', mail.to), cover, open);
  return wrapper;
}

export function incoming(opening) {
  const mail = decodeMail(location.hash);
  const direct = new URLSearchParams(location.search).has('hu');
  const intro = document.querySelector('#intro');
  const show = letter => {
    const overlay = el('section', 'direct-post');
    intro.hidden = true;
    opening.stop();
    const close = () => {
      overlay.remove();
      history.replaceState(null, '', location.pathname);
      intro.hidden = false;
      opening.step = 'idle';
      opening.embers();
      document.querySelector('#begin').focus({ preventScroll: true });
    };
    overlay.append(letter ? receive(letter, close) : jar(close, true));
    document.querySelector('main').append(overlay);
    overlay.querySelector('h2, button').focus({ preventScroll: true });
  };
  if (getLocal('read') === '1') {
    document.querySelector('#opening').append(button(C.lai, () => show(null), 'reopen'));
  }
  if (mail || direct) show(mail);
}
