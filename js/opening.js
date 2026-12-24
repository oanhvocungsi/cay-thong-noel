import { NHE } from './nhe.js';
// Màn mở đầu bí ẩn: vòng tròn "Tôi sẽ lấy đi điều vô giá nhất của bạn" lớn, hai câu chữ vàng, rồi hỏi đã sẵn sàng chưa. Hình tự vẽ, nhạc nền lấy từ media/doa.mp3
// Mili giây tính từ lúc chạm: vòng tròn hiện, đứng yên 2 giây, xoay, đứng yên 2 giây, ẩn. Mỗi câu ở lại khoảng 3,5 giây
const WAITS = { disc: 250, spin: 2650, still: 4050, hide: 6050, ask: 6550, askOff: 10050, worth: 10500, worthOff: 14200, ready: 14650, pick: 15350 };
// Nhạc nền màn dọa: "Suspense background music" của Alec_Koff (Pixabay, dùng miễn phí). File đã cắt để giây 0 rơi đúng lúc vòng tròn hiện,
// nhạc chuyển đoạn đúng lúc hiện từng câu hỏi; từ câu "Bạn đã sẵn sàng chưa?" lặp mãi đoạn 16 giây (8 ô nhịp) trong lúc chờ chọn
const TRACK = 'media/doa.mp3', LOOP = [6.31, 22.31];
// Lần từ chối thứ ba: nhạc dọa cắt sẵn để hai cú giật rơi đúng giây 1,7 (chữ KHÔNG) và 3,7 (CHỊU PHẠT ĐI)
const PHAT = 'media/phat.mp3';
const EYE = 'media/mat-do.mp4', NO = ['Chưa (nghi ngờ)', 'Vẫn chưa...', 'Chưa thật mà'];
const DEVIL = `<svg viewBox="0 0 100 100"><path d="M22 40C8 34 4 18 9 5c6 13 15 17 27 19zM78 40C92 34 96 18 91 5c-6 13-15 17-27 19z" fill="#8e0d17"/><circle cx="50" cy="56" r="37" fill="#dc1e28"/><ellipse cx="50" cy="31" rx="21" ry="7" fill="#ff7a55" opacity=".5"/><path d="M22 40l22 11M78 40L56 51" stroke="#25030a" stroke-width="6" stroke-linecap="round"/><path d="M26 51q8 12 18 4zM74 51q-8 12-18 4z" fill="#ffe27a"/><circle cx="36" cy="54" r="2.6" fill="#25030a"/><circle cx="64" cy="54" r="2.6" fill="#25030a"/>MOUTH</svg>`;
export const GRIN = DEVIL.replace('MOUTH', '<path d="M26 68q24 10 48 0-4 19-24 19T26 68z" fill="#25030a"/><path d="M31 70l5 8 4-6zM69 70l-5 8-4-6z" fill="#fff3dc"/>');
export const RAGE = DEVIL.replace('MOUTH', '<path d="M29 84q3-19 21-19t21 19q-21-9-42 0z" fill="#25030a"/><path d="M36 74l3 7 5-11zM64 74l-3 7-5-11zM46 68l4 8 4-8z" fill="#fff3dc"/>');
const WARN = '<svg viewBox="0 0 100 100"><path d="M50 10L94 86H6z" fill="#ffc21f" stroke="#ffc21f" stroke-width="9" stroke-linejoin="round"/><path d="M50 22L84 80H16z" fill="#16060a"/><path d="M50 37v22" stroke="#ffc21f" stroke-width="8" stroke-linecap="round"/><circle cx="50" cy="71" r="4.6" fill="#ffc21f"/></svg>';
const POINT = '<svg viewBox="0 0 100 100"><g stroke="#7a3a12" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"><path d="M27 52C14 44 10 30 18 25c7-4 13 4 20 12z" fill="#f7a744"/><path d="M26 46q0-14 14-14h26q16 0 16 16v28q0 18-18 18H44q-18 0-18-18z" fill="#ffb655"/><rect x="42" y="78" width="36" height="15" rx="7.5" fill="#f7a744"/><rect x="44" y="65" width="40" height="15" rx="7.5" fill="#ffb655"/><rect x="46" y="52" width="41" height="15" rx="7.5" fill="#ffc46e"/><circle cx="47" cy="36" r="24" fill="#f7a744"/></g><circle cx="47" cy="33" r="18.5" fill="#ffd79a"/><path d="M36 31a11 11 0 0 1 22 0M40.500 35a6.500 6.500 0 0 1 13 0" stroke="#d98a3c" stroke-width="2.8" stroke-linecap="round" fill="none"/></svg>';

export class Opening {
  constructor(box, sound, onDone, calm) {
    Object.assign(this, { box, sound, onDone, calm, times: 0, timers: [] }); this.track = fetch(TRACK).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)); this.track.catch(() => {});
    // Video mắt đỏ cho lần từ chối thứ hai (2,4 giây, không tiếng). Tải sẵn cả file trong lúc hiện câu hỏi, vì iPhone không tự tải trước video
    this.eye = Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'auto', className: 'eye-vid' }); this.eye.setAttribute('muted', ''); this.eye.setAttribute('playsinline', ''); const q = (this.q = s => box.querySelector(s));
    q('#begin').onclick = () => { // chạm sớm khi máy còn đang dựng cảnh sau thì chờ thêm chút, tối đa 1,2 giây, để vòng tròn hiện ra không khựng
      if (!box.classList.contains('khoi')) return this.start(); q('#begin').classList.add('cho'); Promise.race([this.awake, new Promise(ok => setTimeout(ok, 1200))]).then(() => { box.classList.remove('khoi'); this.start(); });
    }; q('#yes').onclick = () => this.end(); q('#no').onclick = () => this.refuse(); this.embers();
  }
  set step(s) { this.box.dataset.step = s; } get step() { return this.box.dataset.step; }
  at(ms, f) { this.timers.push(setTimeout(f, ms)); }
  beam() { // hai chùm sáng quét như đèn còi: màu theo góc quay, mờ dần theo khoảng cách. Tính từng điểm một lần duy nhất
    const n = 256, c = this.q('.nen .den'), x = c.getContext('2d'), d = x.createImageData(n, n), A = [[0, 0], [18, .13], [26, .2], [46, 0], [180, 0], [198, .1], [226, 0], [360, 0]];
    for (let i = 0; i < n * n; i++) {
      const u = (i % n + .5) / n * 200, v = (Math.floor(i / n) + .5) / n * 200, a = (Math.atan2(u - 100, 100 - v) * 180 / Math.PI + 360) % 360, k = A.findIndex(p => p[0] >= a) || 1, [p, q] = [A[k - 1], A[k]];
      const light = p[1] + (q[1] - p[1]) * (a - p[0]) / (q[0] - p[0]), far = Math.max(0, Math.min(1, (82.6 - Math.hypot(u - 100, v - 60)) / 44.8));
      d.data.set([255, 32, 26, light * far * 255], i * 4);
    }
    x.putImageData(d, 0, 0);
  }
  smoke() { // khói đỏ cuộn hai bên chân màn, sáng lên theo nhịp còi. Vẽ ở 1/4 độ phân giải vì khói vốn mờ
    const c = this.q('#smoke');
    const x = c.getContext('2d'), r = (a, b) => a + Math.random() * (b - a);
    const K = Array.from({ length: 30 }, (_, i) => { const b = i % 3 ? (i % 2 ? r(-.1, .3) : r(.7, 1.1)) : r(.3, .7); return { x: b, y: r(.7, 1.05) - (Math.abs(b - .5) > .2 ? r(0, .22) : 0), s: r(.1, .24), v: r(-.00012, .00012), p: r(0, 6.28), a: r(.14, .3) }; }); let W = 0, H = 0;
    // Một mẫu khói dùng chung, không dựng 30 gradient mỗi khung hình.
    const puff = document.createElement('canvas');
    puff.width = puff.height = 192;
    const brush = puff.getContext('2d'), fade = brush.createRadialGradient(96, 96, 0, 96, 96, 96);
    fade.addColorStop(0, '#be1e1c');
    fade.addColorStop(.45, 'rgba(110,14,16,.5)');
    fade.addColorStop(1, 'rgba(60,5,8,0)');
    brush.fillStyle = fade;
    brush.fillRect(0, 0, 192, 192);
    return (now, dt) => {
      if (W !== innerWidth >> 2 || H !== innerHeight >> 2) {
        W = c.width = innerWidth >> 2; H = c.height = innerHeight >> 2;
        x.globalCompositeOperation = 'lighter';
      }
      const beat = (now / 1700) % 1, up = beat > .44 && beat < .52 ? 1.35 : 1;
      x.clearRect(0, 0, W, H);
      for (const k of K) {
        k.x += k.v * dt * 60; k.p += .24 * dt;
        if (k.x < -.3) k.x = 1.3;
        if (k.x > 1.3) k.x = -.3;
        const X = k.x * W + Math.sin(k.p) * 7, Y = k.y * H + Math.cos(k.p * .7) * 3, R = k.s * Math.max(W, H * 1.3);
        x.globalAlpha = k.a * up * Math.min(1, .25 + Math.abs(k.x - .5) * 2.2);
        x.drawImage(puff, X - R, Y - R, R * 2, R * 2);
      }
    };
  }
  embers() { // tàn lửa bay lên, dừng hẳn khi màn mở đầu đóng
    const c = this.q('#embers'), x = c.getContext('2d'), P = Array.from({ length: NHE ? 14 : 42 }, (_, i) => ({ x: Math.random(), y: Math.random(), v: 0.02 + Math.random() * 0.05, r: 0.7 + Math.random() * 2.2, p: Math.random() * 6, hot: i % 4 })); let W = 0, H = 0, last = 0;
    // Khói và tàn lửa dùng một nhịp 30 Hz. Cử động chữ vẫn theo màn hình.
    this.beam(); const smoke = NHE ? () => {} : this.smoke();
    const draw = now => {
      this.frame = null;
      if (this.step === 'gone') return;
      if (!this.calm) this.frame = requestAnimationFrame(draw);
      if (last && (now - last < 32 || this.box.classList.contains('khoi'))) return; // đang khởi động thì chỉ vẽ một khung đầu
      if (this.step === 'why' || this.step === 'dark2' || (this.step === 'fury' && this.times === 2)) return;
      const dt = Math.min(.05, (now - last) / 1000);
      last = now;
      smoke(now, dt);
      if (W !== innerWidth || H !== innerHeight) { W = c.width = innerWidth; H = c.height = innerHeight; }
      x.clearRect(0, 0, W, H);
      for (const e of P) {
        e.y -= e.v * dt;
        if (e.y < -.02) { e.y = 1.02; e.x = Math.random(); }
        const X = e.x * W + Math.sin(now / 1400 + e.p) * 14, Y = e.y * H;
        const a = .35 + .35 * Math.sin(now / 500 + e.p);
        x.fillStyle = e.hot ? '#e62c22' : '#ff9650';
        x.globalAlpha = a;
        x.beginPath(); x.arc(X, Y, e.r, 0, 7); x.fill();
        x.globalAlpha = a * .16;
        x.beginPath(); x.arc(X, Y, e.r * 3.4, 0, 7); x.fill();
      }
    };
    this.frame = requestAnimationFrame(draw);
  }
  say(text, icons) {
    const p = this.q('#quiz-text'), hoi = !icons && text.endsWith('?');
    p.replaceChildren(...text.split(' ').flatMap((word, i) => {
      const s = document.createElement('span');
      s.textContent = word;
      s.style.setProperty('--delay', `${i * 65}ms`);
      if (hoi) s.className = i < 2 ? 'bac' : 'lua';
      return [s, ' '];
    }));
    p.className = hoi ? 'in hoi' : 'in gold';
    const b = this.q('#signs');
    b.innerHTML = icons ? [GRIN, WARN, POINT].map((s, i) => `<i style="animation-delay:${650 + i * 260}ms">${s}</i>`).join('') : '';
    b.className = 'in';
  }
  hush() { this.q('#quiz-text').classList.replace('in', 'out'); this.q('#signs').className = 'out'; }
  shake(px, ms) {
    if (this.calm) return;
    const target = this.step === 'fury' ? '#quiz' : this.step === 'disc' || this.step === 'still' ? '#disc' : '#scold';
    this.q(target).animate(Array.from({ length: 9 }, (_, i) => {
      const k = (1 - i / 8) * px;
      return { transform: `translate(${i % 2 ? k : -k}px, ${i % 3 ? -k * .5 : k * .5}px)` };
    }), { duration: ms });
  }
  start() {
    if (this.step !== 'idle') return; this.step = 'dark';
    this.sound.unlock();
    if (this.sound.ctx) this.sound = score(this.sound, this.track); const at = this.at.bind(this);
    at(WAITS.disc, () => { this.step = 'disc'; this.sound.tense(true); }); at(WAITS.disc + 130, () => this.shake(7, 300));
    at(WAITS.spin, () => { this.step = 'spin'; }); at(WAITS.still, () => { this.step = 'still'; this.shake(8, 320); }); at(WAITS.hide, () => { this.step = 'text'; });
    at(WAITS.ask, () => this.say('Bạn cần trả lời câu hỏi đặc biệt')); at(WAITS.askOff, () => this.hush()); at(WAITS.worth, () => this.say('Giá trị sẽ tùy vào sự hợp tác của bạn', true)); at(WAITS.worthOff, () => this.hush());
    at(WAITS.still + 350, () => { // Hình kính nứt và video mắt: tải, giải mã lúc vòng tròn đứng yên để không giật chữ.
      this.box.querySelectorAll('.crack-img[data-src]').forEach(img => {
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
        img.decode?.().catch(() => {});
      });
      this.sound.load?.(PHAT);
      fetch(EYE).then(r => r.ok ? r.blob() : Promise.reject(r.status)).then(b => { this.eye.src ||= URL.createObjectURL(b); }).catch(() => {});
    });
    at(WAITS.ready, () => this.say('Bạn đã sẵn\u00a0sàng chưa?'));
    at(WAITS.pick, () => { this.step = 'pick'; this.q('#no').focus({ preventScroll: true }); });
  }
  refuse() {
    if (this.step !== 'pick') return; if (++this.times >= 3) return this.punish();
    const one = this.times === 1, f = this.q('#fury'); this.step = 'fury'; f.className = one ? 'face' : 'eyes';
    if (one) { // lần 1: mặt quỷ lao thẳng ra màn hình, gầm và phun khói, kính nứt nhẹ
      this.cracked(1);
      f.innerHTML = `<p class="top">Này!! Bấm cái gì đó?</p><i class="big">${RAGE}</i>${Array.from({ length: 10 }, (_, i) => `<b style="--a:${i * 36 + 10}deg;animation-delay:${220 + i % 3 * 60}ms"></b>`).join('')}`; this.sound.growl(1); this.at(240, () => this.shake(8, 620));
    } else { // lần 2: tối om, video mắt đỏ mở ra, kính nứt toác đúng lúc video chớp trắng (giây 1,6)
      f.innerHTML = '<p class="low">Bấm nhầm đúng không bạn iu?</p>'; const v = this.eye; v.src ||= EYE; f.prepend(v); v.currentTime = this.calm ? 2.2 : 0;
      // Mốc giờ tính từ lúc video chạy thật. Máy tải chậm thì chờ tối đa 1,2 giây, chữ, tiếng và kính nứt vẫn khớp hình
      f.classList.add('cho'); let run = false; const go = () => {
        if (run || this.step !== 'fury') return; run = true; f.classList.remove('cho');
        this.sound.growl(0); this.at(1600, () => { this.cracked(2); this.sound.slam(0.02); this.shake(9, 700); }); this.at(3000, () => this.again());
      };
      if (this.calm) return go(); v.addEventListener('playing', go, { once: true }); v.play().catch(go); this.at(1200, go); return;
    }
    this.at(2300, () => this.again());
  }
  again() { // hết cơn giận, hỏi lại
    const f = this.q('#fury'), no = this.q('#no'); f.className = ''; f.replaceChildren();
    no.textContent = NO[this.times];
    this.q('#answers').dataset.tries = this.times;
    this.step = 'pick';
    no.focus({ preventScroll: true });
  }
  punish() { // Giữ sẵn chỗ cho cả câu, từng tiếng nện chỉ làm hiện thêm chữ.
    this.step = 'dark2';
    this.sound.phat?.();
    this.at(1450, () => this.sound.tense(false)); // nhạc hồi hộp chạy tiếp, nín một nhịp ngay trước cú giật
    const box = this.q('#scold'), words = ['Ai', 'cho', 'từ chối', 'KHÔNG', 'SẴN SÀNG?!'];
    const parts = words.map((word, i) => {
      const s = document.createElement('span');
      s.textContent = word;
      if (i > 2) s.className = 'big';
      return s;
    });
    box.replaceChildren(...parts.flatMap(s => [s, ' ']));
    [620, 870, 1140, 1700, 2120].forEach((ms, i) => this.at(ms, () => {
      if (!i) this.step = 'why';
      parts[i].classList.add('on');
      this.sound.hit(i);
      this.shake(3 + i, 240 + i * 50);
      if (i === 4) {
        this.cracked(3);
        this.q('#fury').className = 'smash';
      }
    }));
    this.at(3700, () => {
      this.step = 'angry';
      this.q('#fury').className = '';
      box.textContent = 'CHỊU PHẠT ĐI!';
      this.sound.angry(); this.sound.growl(1); this.shake(8, 800);
      this.q('#faces').innerHTML = [0, 1].map(row => {
        const faces = Array.from({ length: 8 }, (_, i) => {
          const k = 8 * row + i;
          return `<i style="--s:${78 + k * 17 % 23}%;animation-delay:${k * 35}ms">${RAGE}</i>`;
        });
        return `<div>${faces.join('')}</div>`;
      }).join('');
    });
    this.at(5600, () => this.end());
  }
  cracked(n) { this.q('.crack-persist').dataset.stage = n; }
  stop() {
    cancelAnimationFrame(this.frame);
    this.timers.forEach(clearTimeout);
    this.timers = [];
    this.sound.tense(false);
    this.sound.cut?.();
    this.cracked(0);
    this.step = 'gone';
  }
  end() { if (this.step === 'gone') return; this.stop(); this.onDone(); }
}

// Riêng một đường âm thanh cho đoạn mở đầu, đi qua nút tắt tiếng và bộ nén chung. Tiếng gầm, tiếng nện khi bấm "Chưa" vẫn tự tổng hợp
function score(music, track) {
  const c = music.ctx, out = c.createGain(), bed = c.createGain(), fx = Object.create(music);
  fx.master = out;
  out.gain.value = .8;
  out.connect(music.master);
  bed.gain.value = 0;
  bed.connect(out);
  const song = track.then(b => new Promise((ok, no) => c.decodeAudioData(b, ok, no))); // giải mã ngay lúc chạm, kịp trước khi vòng tròn hiện
  song.catch(() => {});
  let src = null, off = false;
  fx.tense = on => {
    const t0 = c.currentTime;
    if (!on) { off = true; bed.gain.cancelScheduledValues(t0); bed.gain.setTargetAtTime(0, t0, .12); if (src) { src.stop(t0 + .8); src = null; } return; }
    song.then(buf => {
      if (off || src) return;
      const now = c.currentTime; // giải mã chậm thì bắt đầu muộn đúng chừng ấy để nhạc vẫn khớp hình
      src = c.createBufferSource(); src.buffer = buf; src.loop = true; src.loopStart = LOOP[0]; src.loopEnd = LOOP[1]; src.connect(bed); src.start(now, Math.min(now - t0, LOOP[1]));
      bed.gain.setValueAtTime(0, now); bed.gain.linearRampToValueAtTime(1.5, now + .25);
    }, () => {});
  };
  let blow = null;
  fx.load = url => { blow = fetch(url).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(b => new Promise((ok, no) => c.decodeAudioData(b, ok, no))); blow.catch(() => {}); };
  fx.phat = () => { const t0 = c.currentTime; blow?.then(buf => { const s = c.createBufferSource(), late = c.currentTime - t0; s.buffer = buf; s.connect(out); if (late < 1.5) s.start(0, late); }, () => {}); };
  fx.cut = () => {
    off = true;
    out.gain.setTargetAtTime(0, c.currentTime, .009);
    setTimeout(() => { src?.stop(); out.disconnect(); }, 90);
  };
  return fx;
}
