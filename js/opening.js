// Màn mở đầu bí ẩn: vòng tròn "Ai cười tươi nhất" lớn, hai câu chữ vàng, rồi hỏi đã sẵn sàng chưa. Hình và tiếng đều tự làm
// Mili giây tính từ lúc chạm: vòng tròn hiện, đứng yên 2 giây, xoay, đứng yên 2 giây, ẩn. Mỗi câu ở lại khoảng 3,5 giây
const WAITS = { disc: 250, spin: 2650, still: 4050, hide: 6050, ask: 6550, askOff: 10050, worth: 10500, worthOff: 14200, ready: 14650, pick: 15350 };
const NO = ['Chưa (nghi ngờ)', 'Vẫn chưa...', 'Chưa thật mà'];
const DEVIL = `<svg viewBox="0 0 100 100"><path d="M22 40C8 34 4 18 9 5c6 13 15 17 27 19zM78 40C92 34 96 18 91 5c-6 13-15 17-27 19z" fill="#8e0d17"/><circle cx="50" cy="56" r="37" fill="#dc1e28"/><ellipse cx="50" cy="31" rx="21" ry="7" fill="#ff7a55" opacity=".5"/><path d="M22 40l22 11M78 40L56 51" stroke="#25030a" stroke-width="6" stroke-linecap="round"/><path d="M26 51q8 12 18 4zM74 51q-8 12-18 4z" fill="#ffe27a"/><circle cx="36" cy="54" r="2.6" fill="#25030a"/><circle cx="64" cy="54" r="2.6" fill="#25030a"/>MOUTH</svg>`;
export const GRIN = DEVIL.replace('MOUTH', '<path d="M26 68q24 10 48 0-4 19-24 19T26 68z" fill="#25030a"/><path d="M31 70l5 8 4-6zM69 70l-5 8-4-6z" fill="#fff3dc"/>');
export const RAGE = DEVIL.replace('MOUTH', '<path d="M29 84q3-19 21-19t21 19q-21-9-42 0z" fill="#25030a"/><path d="M36 74l3 7 5-11zM64 74l-3 7-5-11zM46 68l4 8 4-8z" fill="#fff3dc"/>');
const WARN = '<svg viewBox="0 0 100 100"><path d="M50 10L94 86H6z" fill="#ffc21f" stroke="#ffc21f" stroke-width="9" stroke-linejoin="round"/><path d="M50 22L84 80H16z" fill="#16060a"/><path d="M50 37v22" stroke="#ffc21f" stroke-width="8" stroke-linecap="round"/><circle cx="50" cy="71" r="4.6" fill="#ffc21f"/></svg>';
const POINT = '<svg viewBox="0 0 100 100"><g stroke="#7a3a12" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"><path d="M27 52C14 44 10 30 18 25c7-4 13 4 20 12z" fill="#f7a744"/><path d="M26 46q0-14 14-14h26q16 0 16 16v28q0 18-18 18H44q-18 0-18-18z" fill="#ffb655"/><rect x="42" y="78" width="36" height="15" rx="7.5" fill="#f7a744"/><rect x="44" y="65" width="40" height="15" rx="7.5" fill="#ffb655"/><rect x="46" y="52" width="41" height="15" rx="7.5" fill="#ffc46e"/><circle cx="47" cy="36" r="24" fill="#f7a744"/></g><circle cx="47" cy="33" r="18.5" fill="#ffd79a"/><path d="M36 31a11 11 0 0 1 22 0M40.500 35a6.500 6.500 0 0 1 13 0" stroke="#d98a3c" stroke-width="2.8" stroke-linecap="round" fill="none"/></svg>';
const EYE = '<svg viewBox="0 0 120 70"><path d="M4 12Q58 22 116 52 84 74 48 60 16 46 4 12z" fill="#ff2a1c"/><path d="M18 22Q60 32 102 52 78 62 52 52 28 42 18 22z" fill="#ffd24a"/><ellipse cx="62" cy="45" rx="5" ry="13" transform="rotate(8 62 45)" fill="#120207"/></svg>';

export class Opening {
  constructor(box, sound, onDone, calm) {
    Object.assign(this, { box, sound, onDone, calm, times: 0, timers: [] }); const q = (this.q = s => box.querySelector(s));
    q('#begin').onclick = () => this.start(); q('#yes').onclick = () => this.end(); q('#no').onclick = () => this.refuse(); addEventListener('resize', () => { if (this.times && this.step === 'pick') this.flee(); }); this.embers();
  }
  set step(s) { this.box.dataset.step = s; } get step() { return this.box.dataset.step; }
  at(ms, f) { this.timers.push(setTimeout(f, ms)); }
  smoke() { // khói đỏ cuộn hai bên chân màn, sáng lên theo nhịp còi; thêm hạt nhiễu phim. Vẽ ở nửa độ phân giải vì khói vốn mờ
    const c = this.q('#smoke'), g = this.q('.nen .hat'); if (!c || this.smoking) return; this.smoking = true; const x = c.getContext('2d'), r = (a, b) => a + Math.random() * (b - a);
    if (g && !g.style.backgroundImage) { const n = document.createElement('canvas'); n.width = n.height = 128; const t = n.getContext('2d'), d = t.createImageData(128, 128); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 255; d.data[i + 3] = 255; } t.putImageData(d, 0, 0); g.style.backgroundImage = `url(${n.toDataURL()})`; }
    const K = Array.from({ length: 30 }, (_, i) => { const b = i % 3 ? (i % 2 ? r(-.1, .3) : r(.7, 1.1)) : r(.3, .7); return { x: b, y: r(.7, 1.05) - (Math.abs(b - .5) > .2 ? r(0, .22) : 0), s: r(.1, .24), v: r(-.00012, .00012), p: r(0, 6.28), a: r(.14, .3) }; }); let W = 0, H = 0;
    const draw = now => {
      if (this.step === 'gone') { this.smoking = false; return; } if (W !== innerWidth >> 1 || H !== innerHeight >> 1) { W = c.width = innerWidth >> 1; H = c.height = innerHeight >> 1; }
      const beat = (now / 1700) % 1, up = beat > .44 && beat < .52 ? 1.35 : 1; x.clearRect(0, 0, W, H); x.globalCompositeOperation = 'lighter';
      for (const k of K) { k.x += k.v; k.p += .004; if (k.x < -.3) k.x = 1.3; if (k.x > 1.3) k.x = -.3; const X = k.x * W + Math.sin(k.p) * 15, Y = k.y * H + Math.cos(k.p * .7) * 6, R = k.s * Math.max(W, H * 1.3), a = k.a * up * Math.min(1, .25 + Math.abs(k.x - .5) * 2.2), f = x.createRadialGradient(X, Y, 0, X, Y, R); f.addColorStop(0, `rgba(190,30,28,${a})`); f.addColorStop(.45, `rgba(110,14,16,${a * .5})`); f.addColorStop(1, 'rgba(60,5,8,0)'); x.fillStyle = f; x.fillRect(X - R, Y - R, R * 2, R * 2); }
      x.globalCompositeOperation = 'source-over'; if (!this.calm) requestAnimationFrame(draw); else this.smoking = false;
    }; requestAnimationFrame(draw);
  }
  embers() { // tàn lửa bay lên, dừng hẳn khi màn mở đầu đóng
    const c = this.q('#embers'), x = c.getContext('2d'), P = Array.from({ length: 42 }, (_, i) => ({ x: Math.random(), y: Math.random(), v: 0.02 + Math.random() * 0.05, r: 0.7 + Math.random() * 2.2, p: Math.random() * 6, hot: i % 4 })); let W = 0, H = 0, last = 0;
    const draw = now => {
      if (this.step === 'gone') return; const dt = Math.min(0.05, (now - last) / 1000); last = now; if (W !== innerWidth || H !== innerHeight) { W = c.width = innerWidth; H = c.height = innerHeight; } x.clearRect(0, 0, W, H);
      for (const e of P) { e.y -= e.v * dt; if (e.y < -0.02) { e.y = 1.02; e.x = Math.random(); } const X = e.x * W + Math.sin(now / 1400 + e.p) * 14, Y = e.y * H, a = 0.35 + 0.35 * Math.sin(now / 500 + e.p); x.fillStyle = e.hot ? `rgba(230, 44, 34, ${a})` : `rgba(255, 150, 80, ${a})`; x.beginPath(); x.arc(X, Y, e.r, 0, 7); x.fill(); x.globalAlpha = 0.16; x.beginPath(); x.arc(X, Y, e.r * 3.4, 0, 7); x.fill(); x.globalAlpha = 1; }
      if (!this.calm) requestAnimationFrame(draw);
    }; requestAnimationFrame(draw); this.smoke();
  }
  say(text, icons) { // từng chữ ập vào, nặng dần về nét
    const p = this.q('#quiz-text'), hoi = !icons && text.endsWith('?'); p.replaceChildren(...text.split(' ').flatMap((w, i) => { const s = document.createElement('span'); s.textContent = w; s.style.animationDelay = `${i * 65}ms`; if (hoi) s.className = i < 2 ? 'bac' : 'lua'; return [s, ' ']; })); p.className = hoi ? 'in hoi' : 'in gold'; /* câu hỏi: chữ bạc + đỏ, giật lệch màu */
    const b = this.q('#signs'); b.innerHTML = icons ? [GRIN, WARN, POINT].map((s, i) => `<i style="animation-delay:${650 + i * 260}ms">${s}</i>`).join('') : ''; b.className = 'in'; this.sound.sting(icons ? -3 : -5); if (icons) [0, 1, 2].forEach(i => this.at(650 + i * 260, () => this.sound.thud()));
  }
  hush() { this.q('#quiz-text').classList.replace('in', 'out'); this.q('#signs').className = 'out'; }
  shake(px = 12, ms = 380) { if (!this.calm) this.q('#quiz').animate(Array.from({ length: 9 }, (_, i) => { const k = (1 - i / 8) * px; return { transform: `translate(${i % 2 ? k : -k}px, ${i % 3 ? -k * 0.5 : k * 0.5}px)` }; }), { duration: ms }); }
  start() {
    if (this.step !== 'idle') return; this.step = 'dark';
    this.sound.unlock();
    if (this.sound.ctx) this.sound = score(this.sound); const at = this.at.bind(this);
    at(WAITS.disc, () => { this.step = 'disc'; this.sound.slam(0.12); this.sound.tense(true); }); at(WAITS.disc + 130, () => this.shake(7, 300));
    at(WAITS.spin, () => { this.step = 'spin'; this.sound.whirl((WAITS.still - WAITS.spin) / 1000); }); at(WAITS.still, () => { this.step = 'still'; this.sound.thud(); this.shake(8, 320); }); at(WAITS.hide, () => { this.step = 'text'; });
    at(WAITS.ask, () => this.say('Bạn cần trả lời câu hỏi đặc biệt')); at(WAITS.askOff, () => this.hush()); at(WAITS.worth, () => this.say('Giá trị sẽ tùy vào sự hợp tác của bạn', true)); at(WAITS.worthOff, () => this.hush());
    at(WAITS.ready, () => { this.say('Bạn đã sẵn\u00a0sàng chưa?'); this.box.querySelectorAll('.crack-img[data-src]').forEach(i => { i.src = i.dataset.src; i.removeAttribute('data-src'); }); }); /* tải sẵn ảnh nứt vỡ trước lúc chọn */ at(WAITS.pick, () => { this.step = 'pick'; this.q('#no').focus({ preventScroll: true }); });
  }
  refuse() {
    if (this.step !== 'pick') return; if (++this.times >= 3) return this.punish();
    const no = this.q('#no'), one = this.times === 1, f = this.q('#fury'); this.step = 'fury'; f.className = one ? 'face' : 'eyes';
    if (one) { // lần 1: mặt quỷ lao thẳng ra màn hình, gầm và phun khói, kính nứt nhẹ
      this.cracked(1);
      f.innerHTML = `<p class="top">Này!! Bấm cái gì đó?</p><i class="big">${RAGE}</i>${Array.from({ length: 10 }, (_, i) => `<b style="--a:${i * 36 + 10}deg;animation-delay:${220 + i % 3 * 60}ms"></b>`).join('')}`; this.sound.growl(1); this.at(240, () => this.shake(16, 620));
    } else { // lần 2: tối om, đôi mắt mở ra, màn hình nứt toác
      f.innerHTML = `<img class="crack-full crack-eyes" src="media/art/kintsugi-crack.webp" alt=""><i class="eye">${EYE}</i><i class="eye r">${EYE}</i><p class="low">Bấm nhầm đúng không bạn iu?</p>`; this.sound.growl(0); this.at(1120, () => { this.cracked(2); this.sound.slam(0.02); this.shake(20, 700); });
    }
    this.at(one ? 2300 : 3000, () => { f.className = ''; f.innerHTML = ''; this.step = 'pick'; no.textContent = NO[this.times]; this.q('#yes').style.setProperty('--k', 1 + this.times * 0.18); no.style.setProperty('--k', 1 - this.times * 0.08); this.flee(); this.q('#no').focus({ preventScroll: true }); });
  }
  flee() { // nút "Chưa" nhỏ đi rồi chạy tới chỗ trống, không đè lên chữ, nút "Sẵn sàng", nút bỏ qua hay nút nhạc
    const no = this.q('#no'), W = innerWidth, H = innerHeight, w = no.offsetWidth, h = no.offsetHeight, yes = this.q('#yes'), b = yes.offsetParent.getBoundingClientRect(), k = 1 + this.times * 0.18, Y = { x: b.left + yes.offsetLeft + yes.offsetWidth / 2, y: b.top + yes.offsetTop + yes.offsetHeight / 2, w: yes.offsetWidth * k, h: yes.offsetHeight * k }, F = this.q('#quiz-text').getBoundingClientRect(), O = { x: b.left + no.offsetLeft + w / 2, y: b.top + no.offsetTop + h / 2 };
    const spots = this.times % 2 ? [[0.28, 0.86], [0.72, 0.88], [0.25, 0.2], [0.75, 0.22]] : [[0.72, 0.16], [0.3, 0.18], [0.74, 0.88], [0.26, 0.88]], hit = (x, y, c) => Math.abs(x - c.x) < (w + c.w) / 2 + 12 && Math.abs(y - c.y) < (h + c.h) / 2 + 12, frame = { x: F.left + F.width / 2, y: F.top + F.height / 2, w: F.width, h: F.height }, skip = { x: 60, y: 36, w: 110, h: 60 }, nhac = { x: W - 40, y: 36, w: 70, h: 60 };
    const [x, y] = spots.map(([a, c]) => [Math.max(w / 2 + 10, Math.min(W - w / 2 - 10, a * W)), Math.max(h / 2 + 10, Math.min(H - h / 2 - 10, c * H))]).find(([x, y]) => ![Y, frame, skip, nhac].some(c => hit(x, y, c))) || [W / 2, H - h / 2 - 10];
    no.style.setProperty('--x', `${x - O.x}px`); no.style.setProperty('--y', `${y - O.y}px`);
  }
  punish() { // lần 3: tắt hết, từng chữ nện xuống, màn hình nứt toác rồi cả bầy quỷ vây quanh
    this.step = 'dark2'; this.sound.tense(false); const box = this.q('#scold'), words = [['Ai', 0], ['cho', 250], ['từ chối', 520], ['KHÔNG', 1080], ['SẴN SÀNG?!', 1500]]; box.replaceChildren(); this.q('#fury').className = ''; this.q('#fury').innerHTML = '';
    words.forEach(([w, at], i) => this.at(620 + at, () => { this.step = 'why'; const s = document.createElement('span'), big = i > 2; s.textContent = w; s.className = big ? 'big' : ''; box.append(s, ' '); this.sound.hit(i); this.shake(8 + i * 6, 240 + i * 50); if (i === 4) { this.cracked(3); this.q('#fury').className = 'smash'; this.q('#fury').innerHTML = '<img class="crack-full" src="media/art/kintsugi-crack.webp" alt="">'; } }));
    this.at(3700, () => {
      this.step = 'angry'; this.q('#fury').className = ''; this.q('#fury').innerHTML = ''; box.textContent = 'CHỊU PHẠT ĐI!'; this.sound.angry(); this.sound.growl(1); this.shake(18, 800); const n = innerWidth > innerHeight ? 22 : 16;
      this.q('#faces').innerHTML = Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, r = i % 2 ? 0.43 : 0.33; if (Math.abs(Math.sin(a) * r) < 0.17) return ''; return `<i style="left:${50 + Math.cos(a) * r * 100}%;top:${50 + Math.sin(a) * r * 100}%;--s:${56 + (i * 17) % 38}px;animation-delay:${i * 35}ms">${RAGE}</i>`; }).join('');
    }); this.at(5600, () => this.end());
  }
  cracked(n) { // kính nứt dày dần qua mỗi lần bấm Chưa: 1 kính nứt, 2 thêm vết vàng, 3 thêm quầng cháy. Lấy từ bản cay-thong-noel-peak
    const c = this.q('.crack-persist'); if (!c) return; c.dataset.stage = n; if (n && !this.calm) { c.classList.remove('hit'); void c.offsetWidth; c.classList.add('hit'); }
  }
  stop() { this.timers.forEach(clearTimeout); this.timers = []; this.sound.tense(false); this.sound.cut?.(); this.cracked(0); this.step = 'gone'; } // cũng dùng khi bấm Bỏ qua
  end() { if (this.step === 'gone') return; this.stop(); this.onDone(); }
}

// Riêng một đường âm thanh cho đoạn mở đầu, đi qua nút tắt tiếng và bộ nén chung.
function score(music) {
  const c = music.ctx, out = c.createGain(), fx = Object.create(music);
  fx.master = out;
  out.gain.value = .55;
  out.connect(music.master);
  let timer, beat = 0, level = 0, stopped = false;
  function hit(t, force) {
    fx.thump(t, .42 * force, 68);
    fx.tone(38, t, .68, .16 * force, 'triangle', 400, out);
    fx.noise(t, .18, 1250, .085 * force, out);
  }
  function pulse() {
    if (stopped) return;
    const gap = Math.max(.35, .86 - .012 * beat - .075 * level);
    if (c.state === 'running') {
      const t = c.currentTime + .025;
      if (beat % 4 === 0) {
        for (const n of [38, 45, 50, 51]) fx.tone(n, t, gap * 5, .043 + .005 * level, 'sawtooth', 220 + 70 * level, out);
      }
      hit(t, .56 + level * .09);
      fx.thump(t + gap * .29, .21, 58);
      if (level) fx.tone([62, 63, 69, 66][beat % 4], t + gap * .5, .24, .034 * level, 'triangle', 1200, out);
      beat++;
    }
    timer = setTimeout(pulse, gap * 1000);
  }
  fx.tense = on => { clearTimeout(timer); if (on) pulse(); };
  fx.whirl = d => {
    level = 1;
    const t = c.currentTime;
    for (let i = 0; i < 22; i++) {
      const u = i / 22, at = t + d * (1 - (1 - u) ** 1.6);
      fx.noise(at, .18, 500 + 3000 * u, .07 + u * .22, out);
      fx.tone(41 + 19 * u, at, .23, .09, 'triangle', 1500, out);
    }
    hit(t + d, 1.2);
  };
  fx.sting = k => {
    level = Math.min(4, level + 1);
    const t = c.currentTime;
    hit(t, 1.25);
    for (const n of [40, 47, 52, 59, 65]) fx.tone(n + k, t, 1.9, .115, 'sawtooth', 520 + level * 140, out);
  };
  fx.cut = () => {
    stopped = true;
    clearTimeout(timer);
    out.gain.setTargetAtTime(0, c.currentTime, .009);
    setTimeout(() => out.disconnect(), 90);
  };
  return fx;
}
