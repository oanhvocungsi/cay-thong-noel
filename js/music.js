// Nhạc nền. Hai bài có sẵn do trang tự chơi bằng Web Audio, giai điệu đã hết bản quyền
// (Jingle Bells, 1857 và Silent Night, 1818). Bài thêm vào là file âm thanh thường.
const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, midi = s => 12 * (+s.at(-1) + 1) + N[s[0]] + (s[1] === '#' ? 1 : 0);
const line = s => s.trim().split(/\s+/).map(q => { const [n, l] = q.split(':'); return [n === '-' ? 0 : midi(n), +l]; }); // "E5:1" là nốt và số phách
export const SONGS = {
  jingle: {
    bpm: 196, bar: 4, dance: true, chorus: 64,
    tune: line(`G4:1 E5:1 D5:1 C5:1 G4:3 G4:1 G4:1 E5:1 D5:1 C5:1 A4:4 A4:1 F5:1 E5:1 D5:1 B4:4 G5:1 G5:1 F5:1 D5:1 E5:4
      G4:1 E5:1 D5:1 C5:1 G4:4 G4:1 E5:1 D5:1 C5:1 A4:3 A4:1 A4:1 F5:1 E5:1 D5:1 G5:1 G5:1 G5:1 G5:1 A5:1 G5:1 F5:1 D5:1 C5:2 G5:2
      E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:1 E5:1 D5:1 D5:1 E5:1 D5:2 G5:2
      E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:1 G5:1 G5:1 F5:1 D5:1 C5:4`),
    chords: 'C C C F F G G C C C C F F G G C C C C C F C D G C C C C F C G C'.split(' ')
  },
  silent: {
    bpm: 96, bar: 3, dance: false,
    tune: line(`G4:1.5 A4:.5 G4:1 E4:3 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 B4:3 C5:2 C5:1 G4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3
      A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 F5:1.5 D5:.5 B4:1 C5:3 E5:3 C5:1 G4:1 E4:1 G4:1.5 F4:.5 D4:1 C4:3 C4:3`),
    chords: 'C C C C G G C C F F C C F F C C G G C C C G C C'.split(' ')
  }
};
export const beats = song => song.tune.reduce((s, [, l]) => s + l, 0);
const CHORD = { C: [48, 60, 64, 67], F: [41, 60, 65, 69], G: [43, 59, 62, 67], D: [50, 60, 62, 66] };

// Đang nghe hay đang thu giọng nói trong thư thì nhạc nhỏ hẳn, xong thì to lại
let may = null;
export const nhuongGiong = on => may?.nhuong(on);
export function ngheGiong(audio) { audio.onplay = () => nhuongGiong(true); audio.onpause = audio.onended = audio.onerror = () => nhuongGiong(false); return audio; }
export class Music {
  constructor(list) { this.list = list; this.i = 0; this.muted = false; this.playing = false; this.audio = {}; may = this; }
  get name() { return this.list[this.i]?.ten || ''; }
  unlock() { // phải gọi trong lúc người xem chạm
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; const c = (this.ctx = window.__ctx || new AC()); /* có thể đã tạo sẵn ở lần chạm đầu trong index.html */ this.master = c.createGain(); this.master.gain.value = this.muted ? 0 : 1;
      const squash = c.createDynamicsCompressor(); this.master.connect(squash); squash.connect(c.destination); this.bus = c.createGain(); this.bus.gain.value = 0; this.bus.connect(this.master);
      const n = c.createBuffer(1, c.sampleRate * 0.4, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.noiseBuf = n;
    }
    this.ctx.resume().catch(() => {});
  }
  start() { if (this.playing || !this.list.length) return; this.unlock(); this.playing = true; this.load(); }
  load({ beat = 0, volume = .8, fadeTime = .25 } = {}) {
    clearInterval(this.timer); for (const a of Object.values(this.audio)) a.pause(); const src = this.list[this.i].tep;
    if (!src.startsWith('tu-choi:')) { const a = (this.audio[src] ||= Object.assign(new Audio(src), { loop: true, volume: 0.6 })); a.muted = this.muted; a.currentTime = 0; a.volume = 0.6; a.play().catch(() => addEventListener('pointerdown', () => { if (this.playing && this.list[this.i].tep === src) a.play().catch(() => {}); }, { once: true })); this.fade(0); return; } // máy chặn tự phát thì phát ở lần chạm kế tiếp
    const song = SONGS[src.slice(8)];
    if (!song || !this.ctx) return;
    this.song = song;
    this.at = this.ctx.currentTime + .12;
    this.beat = beat;
    let b = 0;
    this.notes = song.tune.map(([n, l]) => {
      const entry = [b, n, l];
      b += l;
      return entry;
    });
    this.len = b;
    this.fade(volume, fadeTime);
    this.timer = setInterval(() => this.plan(), 90);
    this.plan();
  }

  // Vào điệp khúc sau khoảng lặng. Khi xem lại thư, tiếp tục nhạc đang phát.
  byFire({ restart = false, reading = false } = {}) {
    if (!this.playing) return;
    const cur = this.list[this.i]?.tep; if (cur && !cur.startsWith('tu-choi:')) { const a = this.audio[cur]; if (a) a.volume = reading ? .3 : .6; return; } // người xem tự chọn bài mp3 thì giữ bài đó, chỉ vặn nhỏ khi đọc thư
    const index = this.list.findIndex(track => track.tep === 'tu-choi:jingle');
    if (index < 0) return this.quiet(false);
    const volume = reading ? .32 : .58;
    if (!restart && this.i === index) return this.fade(volume, .55);
    this.i = index;
    this.load({ beat: SONGS.jingle.chorus, volume, fadeTime: .72 });
  }

  fade(v, seconds = .25) {
    if (!this.ctx) return;
    // Ngừng xếp nốt khi màn hình tối để nhạc cũ không chồng lên điệp khúc.
    this.paused = v === 0;
    const g = this.bus.gain, n = this.ctx.currentTime;
    g.cancelScheduledValues(n);
    g.setTargetAtTime(v, n, seconds);
  }
  pick(i) { if (i === this.i && this.playing) return; this.i = i; if (this.playing) this.load(); }
  toggle() { this.muted = !this.muted; if (this.ctx) this.master.gain.setTargetAtTime(this.muted ? 0 : 1, this.ctx.currentTime, 0.04); for (const a of Object.values(this.audio)) a.muted = this.muted; return this.muted; }
  hush(hidden) { // trang bị ẩn thì ngừng, mở lại thì chơi tiếp
    const a = this.audio[this.list[this.i]?.tep]; if (hidden) { this.ctx?.suspend(); a?.pause(); } else if (this.ctx) { this.ctx.resume().catch(() => {}); if (this.playing && !this.resting) a?.play().catch(() => {}); }
  }
  // Xếp lịch trước nửa phách một, để nhạc không vấp khi máy bận vẽ
  plan() {
    if (this.paused || !this.notes || this.ctx.state !== 'running') return; const { song, ctx } = this, sec = 60 / song.bpm; if (this.at < ctx.currentTime - 0.3) this.at = ctx.currentTime + 0.05;
    while (this.at < ctx.currentTime + 0.35) {
      const b = this.beat % this.len, t = this.at, ch = CHORD[song.chords[Math.floor(b / song.bar) % song.chords.length]], inBar = b % song.bar, whole = b % 1 === 0;
      for (const [s, n, l] of this.notes) if (s >= b && s < b + 0.5 && n) this.bell(n + (song.dance ? 0 : 12), t + (s - b) * sec, Math.max(0.5, l * sec * 1.5), song.dance ? 0.16 : 0.13);
      if (song.dance) {
        if (whole && inBar % 2 === 0) { this.kick(t); this.tone(ch[0], t, sec * 1.5, 0.2, 'triangle'); }
        if (whole && inBar % 2 === 1) { this.noise(t, 0.12, 1900, 0.11); for (const n of ch.slice(1)) this.tone(n, t, sec * 0.5, 0.045, 'sawtooth', 1500); }
        this.noise(t, 0.045, 7600, whole ? 0.06 : 0.032); // chuông xe trượt tuyết
      } else if (whole) { if (inBar === 0) this.tone(ch[0], t, sec * 3.2, 0.1, 'triangle'); this.tone(ch[1 + inBar % 3] + 12, t, sec * 1.6, 0.05, 'sine'); }
      this.beat = (this.beat + 0.5) % this.len; this.at += sec / 2;
    }
  }
  env(t, dur, vol, out = this.bus) { const g = this.ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); g.connect(out); return g; }
  osc(type, f, t, dur, to) { const o = this.ctx.createOscillator(); o.type = type; o.frequency.value = f; o.connect(to); o.start(t); o.stop(t + dur + 0.02); return o; }
  tone(n, t, dur, vol, type, cut, out) { let to = this.env(t, dur, vol, out); if (cut) { const f = this.ctx.createBiquadFilter(); f.frequency.value = cut; f.connect(to); to = f; } this.osc(type, 440 * 2 ** ((n - 69) / 12), t, dur, to); }
  bell(n, t, dur, vol, out) { const f = 440 * 2 ** ((n - 69) / 12); for (const [m, v, l] of [[1, 1, 1], [2, 0.42, 0.7], [3.01, 0.2, 0.45], [5.4, 0.09, 0.22]]) this.osc('sine', f * m, t, dur * l, this.env(t, dur * l, vol * v, out)); }
  kick(t, out) { const o = this.osc('sine', 140, t, 0.2, this.env(t, 0.2, 0.42, out)); o.frequency.exponentialRampToValueAtTime(44, t + 0.12); }
  noise(t, dur, freq, vol, out) { const s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(); s.buffer = this.noiseBuf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.9; s.connect(f); f.connect(this.env(t, dur, vol, out)); s.start(t); s.stop(t + dur); }
  // Tiếng chuông khi qua pha, khi đổi mũ
  chime(k = 0) { if (!this.ctx) return; const t = this.ctx.currentTime, up = [72, 76, 79, 84, 88, 91, 96]; [0, 1, 2].forEach(i => this.bell(up[(k + i) % 7] + (k + i > 6 ? 12 : 0), t + i * 0.07, 0.9, 0.09, this.master)); }
  // Tiếng cho màn mở đầu, đều tự tạo
  slam(d) { if (!this.ctx) return; const t = this.ctx.currentTime, m = this.master; this.noise(t, d, 900, 0.25, m); this.noise(t + d * 0.4, d * 0.6, 2400, 0.3, m); this.kick(t + d, m); this.kick(t + d + 0.03, m); this.tone(28, t + d, 0.9, 0.5, 'triangle', 0, m); this.noise(t + d, 0.38, 420, 0.9, m); for (const n of [64, 71, 78]) this.bell(n, t + d, 1.1, 0.07, m); }
  sting(k) { if (!this.ctx) return; const t = this.ctx.currentTime; for (const n of [40, 52, 59, 63]) this.tone(n + k, t, 0.75, 0.085, 'sawtooth', 1300, this.master); this.kick(t, this.master); }
  hit(k) { if (!this.ctx) return; const t = this.ctx.currentTime, m = this.master; this.kick(t, m); this.kick(t + 0.02, m); this.noise(t, 0.16 + k * 0.05, 340 + k * 60, 0.6 + k * 0.1, m); this.tone(30 - k, t, 0.5 + k * 0.2, 0.36, 'triangle', 0, m); for (const n of [43, 49, 50]) this.tone(n + k, t, 0.22 + k * 0.12, 0.07, 'sawtooth', 1500, m); if (k === 4) { this.noise(t + 0.03, 0.5, 4200, 0.5, m); this.growl(0); } } // chữ nện xuống, chữ sau nặng hơn chữ trước
  // Tiếng nút: như gõ nhẹ lên gỗ, trầm và ngắn. Không dùng chuông vì nghe lâu bị chói
  tap() { if (this.ctx?.state !== 'running') return; const t = this.ctx.currentTime; this.tone(64, t, 0.11, 0.13, 'sine', 900, this.master); this.tone(52, t, 0.07, 0.10, 'triangle', 500, this.master); }
  whoosh() { if (!this.ctx) return; const t = this.ctx.currentTime; this.noise(t, 0.34, 900, 0.16, this.master); this.tone(60, t + 0.03, 0.3, 0.05, 'sine', 900, this.master); }
  thud() { if (!this.ctx) return; const t = this.ctx.currentTime; this.kick(t, this.master); this.tone(31, t, 0.5, 0.34, 'triangle', 0, this.master); this.noise(t, 0.14, 300, 0.4, this.master); }
  // Lỗ đen: tiếng trầm xuống dần, gió hút rít lên, tới giây d thì sập lại một tiếng nổ trầm kèm chuông
  whirl(d) { if (!this.ctx) return; const t = this.ctx.currentTime, n = 30; for (let i = 0; i < n; i++) { const u = i / n, k = u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2, at = t + d * (0.5 + (u - k) * 0.6 + (u - 0.5) * 0.9); this.noise(at, 0.05, 1500 + 900 * Math.sin(Math.PI * u), 0.2, this.master); } this.noise(t, d, 480, 0.3, this.master); } // tiếng lạch cạch, dùng khi in dải ảnh
  hole(d) {
    if (!this.ctx) return; const c = this.ctx, t = c.currentTime, m = this.master, g = c.createGain(), s = c.createBufferSource(), f = c.createBiquadFilter(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.34, t + d * 0.92); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.06); g.connect(m);
    s.buffer = this.noiseBuf; s.loop = true; f.type = 'bandpass'; f.Q.value = 1.6; f.frequency.setValueAtTime(180, t); f.frequency.exponentialRampToValueAtTime(3200, t + d); s.connect(f); f.connect(g); s.start(t); s.stop(t + d + 0.1);
    for (const h of [98, 147.5]) { const o = c.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(h, t); o.frequency.exponentialRampToValueAtTime(h / 3.4, t + d); o.connect(g); o.start(t); o.stop(t + d + 0.1); }
    this.kick(t + d + 0.05, m); this.tone(26, t + d + 0.05, 1.4, 0.5, 'triangle', 0, m); this.noise(t + d + 0.05, 0.7, 420, 0.7, m); [76, 83, 88, 95].forEach((n, i) => this.bell(n, t + d + 0.12 + i * 0.07, 1.3, 0.07, m));
  }
  growl(k) { // tiếng gầm: răng cưa trầm rung nhanh, có phần trung cho loa điện thoại
    if (!this.ctx) return; const c = this.ctx, t = c.currentTime, d = k ? 1.1 : 1.6, g = c.createGain(), f = c.createBiquadFilter(), am = c.createGain(), l = c.createOscillator(), depth = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.4, t + (k ? 0.12 : 0.6)); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    f.frequency.setValueAtTime(350, t); f.frequency.linearRampToValueAtTime(1100, t + d * 0.4); f.frequency.linearRampToValueAtTime(260, t + d); am.gain.value = 0.6; l.frequency.value = 27; depth.gain.value = 0.4; l.connect(depth); depth.connect(am.gain); l.start(t); l.stop(t + d); f.connect(am); am.connect(g); g.connect(this.master);
    for (const h of [58, 87, 119]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(h * 1.35, t); o.frequency.exponentialRampToValueAtTime(h * 0.72, t + d); o.connect(f); o.start(t); o.stop(t + d); } this.noise(t, d * 0.8, 600, 0.3, this.master);
  }
  shutter() { if (!this.ctx) return; const t = this.ctx.currentTime; this.noise(t, 0.05, 5200, 0.5, this.master); this.noise(t + 0.09, 0.07, 3000, 0.4, this.master); this.bell(96, t + 0.02, 0.5, 0.05, this.master); }
  quiet(on) { this.fade(on ? 0 : 0.8); for (const a of Object.values(this.audio)) a.volume = on ? 0 : 0.6; } // trò có nhạc riêng thì nhạc nền lặng đi
  nhuong(on) {
    if (!!this.nho === on) return; this.nho = on; const a = this.audio[this.list[this.i]?.tep]; if (this.ctx) this.master.gain.setTargetAtTime(this.muted ? 0 : on ? 0.12 : 1, this.ctx.currentTime, 0.12);
    if (!a) return; if (!on) { a.volume = this.truoc; if (this.playing && !this.resting) a.play().catch(() => {}); return; }
    this.truoc = a.volume; a.volume = Math.min(a.volume, 0.07); if (a.volume > 0.1) a.pause(); // iPhone không cho vặn nhỏ file nhạc nên tạm dừng
  }
  // Nhường hẳn cho cảnh có nhạc riêng. iPhone không cho chỉnh âm lượng file nhạc nên phải tạm dừng, không chỉ vặn nhỏ
  rest(on) { this.resting = on; this.quiet(on); const a = this.audio[this.list[this.i]?.tep]; if (on) a?.pause(); else if (this.playing) a?.play().catch(() => {}); }
  // Nhịp tim "thịch... thụp", nhanh dần. Có thêm phần trung 90 tới 170 Hz vì loa điện thoại gần như không phát được tiếng quá trầm
  thump(t, vol, f) {
    const c = this.ctx, low = c.createBiquadFilter(); low.frequency.value = 260; low.connect(this.master);
    for (const [m, v, len] of [[1, 1, 0.2], [2, 0.6, 0.13], [3, 0.22, 0.08]]) { const g = c.createGain(), o = c.createOscillator(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol * v, t + 0.018); g.gain.exponentialRampToValueAtTime(0.0001, t + len); g.connect(low); o.frequency.setValueAtTime(f * m, t); o.frequency.exponentialRampToValueAtTime(f * m * 0.62, t + len); o.connect(g); o.start(t); o.stop(t + len + 0.02); }
  }
  tense(on) {
    clearTimeout(this.pulse); if (!on || !this.ctx) return; let i = 0;
    const beat = () => { const gap = Math.max(0.6, 0.92 - i++ * 0.03); if (this.ctx.state === 'running') { const t = this.ctx.currentTime + 0.03; this.thump(t, 0.5, 62); this.thump(t + Math.min(0.27, gap * 0.31), 0.33, 52); } this.pulse = setTimeout(beat, gap * 1000); }; beat();
  }
  lamp(i, n) { if (!this.ctx) return; const t = this.ctx.currentTime, up = [60, 64, 67, 72, 76, 79, 84, 88, 91, 96]; if (i < n - 1) this.bell(up[i % 10] + 12, t, 0.7, 0.09, this.master); else for (const k of [72, 76, 79, 84, 91]) this.bell(k - 5, t, 1.6, 0.06, this.master); }
  boing(k) { if (!this.ctx) return; const t = this.ctx.currentTime, o = this.osc('triangle', 240 + k * 70, t, 0.34, this.env(t, 0.34, 0.28, this.master)); o.frequency.exponentialRampToValueAtTime(820 + k * 160, t + 0.14); o.frequency.exponentialRampToValueAtTime(360, t + 0.34); }
  angry() { if (!this.ctx) return; const t = this.ctx.currentTime; [0, 0.2, 0.4].forEach((d, i) => { this.kick(t + d, this.master); this.noise(t + d, 0.16, 500, 0.5, this.master); for (const n of [43, 44, 50]) this.tone(n - i * 2, t + d, i === 2 ? 1 : 0.18, 0.12, 'sawtooth', 1500, this.master); }); }
  tick() { if (this.ctx) this.tone(69, this.ctx.currentTime, 0.18, 0.12, 'sine', 1200, this.master); }
}
