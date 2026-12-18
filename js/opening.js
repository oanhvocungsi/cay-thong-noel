// Màn lừa nhẹ trước video: "Ai Là Triệu Quà", hỏi đã sẵn sàng chưa. Khung, vòng tròn và tiếng đều tự làm
const WAITS = { logo: 480, gift: 1150, big: 2750, ready: 4550, pick: 5700 }; // mili giây tính từ lúc chạm. Mỗi câu ở lại khoảng 1,6 tới 1,8 giây cho kịp đọc
const NO = ['Chưa (nghi ngờ)', 'Vẫn chưa...', 'Chưa thật mà'];
const FACE = `<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="27" fill="#ff3b30"/><path d="M12 19l14 7M48 19l-14 7" stroke="#4a0508" stroke-width="5" stroke-linecap="round"/><circle cx="21" cy="31" r="4" fill="#4a0508"/><circle cx="39" cy="31" r="4" fill="#4a0508"/><path d="M19 47q11-11 22 0" stroke="#4a0508" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`;

export class Opening {
  constructor(box, sound, onDone, calm) {
    Object.assign(this, { box, sound, onDone, calm, times: 0, timers: [] }); const q = (this.q = s => box.querySelector(s));
    q('#begin').onclick = () => this.start(); q('#yes').onclick = () => this.end(); q('#no').onclick = () => this.refuse(); addEventListener('resize', () => { if (this.times && this.step === 'pick') this.flee(); });
  }
  set step(s) { this.box.dataset.step = s; } get step() { return this.box.dataset.step; }
  at(ms, f) { this.timers.push(setTimeout(f, ms)); }
  say(text) { const p = this.q('#quiz-text'); p.textContent = text; if (!this.calm) p.animate([{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 180, easing: 'cubic-bezier(.23,1,.32,1)' }); }
  shake(px = 12, ms = 380) { if (!this.calm) this.q('#quiz').animate(Array.from({ length: 9 }, (_, i) => { const k = (1 - i / 8) * px; return { transform: `translate(${i % 2 ? k : -k}px, ${i % 3 ? -k * 0.5 : k * 0.5}px)` }; }), { duration: ms }); }
  start() {
    if (this.step !== 'idle') return; this.step = 'slam'; this.sound.slam(0.26); this.at(260, () => { this.step = 'hit'; this.shake(); }); // hai nửa khung đập vào nhau
    this.at(WAITS.logo, () => { this.step = 'logo'; this.sound.spin(); }); this.at(WAITS.gift, () => { this.step = 'text'; this.say('Câu hỏi đặc biệt'); this.sound.sting(0); this.sound.tense(true); });
    this.at(WAITS.big, () => { this.say('Giá trị quà vô cùng to lớn'); this.sound.sting(2); }); this.at(WAITS.ready, () => { this.say('Bạn đã sẵn sàng chưa?'); this.sound.sting(4); }); this.at(WAITS.pick, () => { this.step = 'pick'; this.q('#yes').focus({ preventScroll: true }); });
  }
  refuse() {
    if (this.step !== 'pick') return; if (++this.times >= 3) return this.punish();
    const no = this.q('#no'); no.textContent = NO[this.times]; this.q('#yes').style.setProperty('--k', 1 + this.times * 0.22); no.style.setProperty('--k', 1 - this.times * 0.1); this.sound.boing(this.times); this.flee();
  }
  flee() { // nút "Chưa" chạy tới chỗ trống, không đè lên khung chữ, nút "Sẵn sàng" hay nút bỏ qua
    const no = this.q('#no'), W = innerWidth, H = innerHeight, w = no.offsetWidth, h = no.offsetHeight, yes = this.q('#yes'), b = yes.offsetParent.getBoundingClientRect(), k = 1 + this.times * 0.22, Y = { x: b.left + yes.offsetLeft + yes.offsetWidth / 2, y: b.top + yes.offsetTop + yes.offsetHeight / 2, w: yes.offsetWidth * k, h: yes.offsetHeight * k }, F = this.q('#frame').getBoundingClientRect(), O = { x: b.left + no.offsetLeft + w / 2, y: b.top + no.offsetTop + h / 2 };
    const spots = this.times % 2 ? [[0.28, 0.86], [0.72, 0.88], [0.25, 0.2], [0.75, 0.22]] : [[0.72, 0.2], [0.3, 0.18], [0.74, 0.9], [0.26, 0.9]], hit = (x, y, c) => Math.abs(x - c.x) < (w + c.w) / 2 + 12 && Math.abs(y - c.y) < (h + c.h) / 2 + 12, frame = { x: F.left + F.width / 2, y: F.top + F.height / 2, w: F.width, h: F.height }, skip = { x: 60, y: 36, w: 110, h: 60 };
    const [x, y] = spots.map(([a, c]) => [Math.max(w / 2 + 10, Math.min(W - w / 2 - 10, a * W)), Math.max(h / 2 + 10, Math.min(H - h / 2 - 10, c * H))]).find(([x, y]) => ![Y, frame, skip].some(c => hit(x, y, c))) || [W / 2, H - h / 2 - 10];
    no.style.setProperty('--x', `${x - O.x}px`); no.style.setProperty('--y', `${y - O.y}px`);
  }
  punish() {
    this.step = 'why'; this.sound.tense(false); this.sound.sting(-6); this.q('#scold').textContent = 'Ai cho từ chối không sẵn sàng?';
    this.at(1900, () => {
      this.step = 'angry'; this.q('#scold').textContent = 'CHỊU PHẠT ĐI!'; this.sound.angry(); this.shake(16, 700); const n = innerWidth > innerHeight ? 22 : 16;
      this.q('#faces').innerHTML = Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, r = i % 2 ? 0.43 : 0.33; if (Math.abs(Math.sin(a) * r) < 0.17) return ''; return `<i style="left:${50 + Math.cos(a) * r * 100}%;top:${50 + Math.sin(a) * r * 100}%;--s:${46 + (i * 17) % 34}px;animation-delay:${i * 35}ms">${FACE}</i>`; }).join('');
    }); this.at(3700, () => this.end());
  }
  stop() { this.timers.forEach(clearTimeout); this.timers = []; this.sound.tense(false); this.step = 'gone'; } // cũng dùng khi bấm Bỏ qua
  end() { if (this.step === 'gone') return; this.stop(); this.onDone(); }
}
