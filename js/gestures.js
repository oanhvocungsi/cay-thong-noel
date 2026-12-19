// Nhận cử chỉ từ 21 điểm của mỗi bàn tay. Không đụng tới trình duyệt nên kiểm tra được bằng node.
// hands: [{ lm: [{x,y,z}], label, score }], tọa độ 0..1 của ảnh; aspect: rộng / cao của ảnh
const D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const LABEL = { v: 'Victory', point: 'Pointing_Up', palms: 'Open_Palm', palm: 'Open_Palm', thumbs: 'Thumb_Up', thumb: 'Thumb_Up' };

function read(h, aspect) {
  const p = h.lm.map(q => [q.x * aspect, q.y, (q.z || 0) * aspect]), size = Math.max(1e-4, D(p[0], p[9]));
  const fingers = [5, 9, 13, 17].map(b => {
    const len = D(p[b], p[b + 1]) + D(p[b + 1], p[b + 2]) + D(p[b + 2], p[b + 3]), straight = D(p[b], p[b + 3]) / (len || 1), reach = D(p[0], p[b + 3]) / (D(p[0], p[b + 1]) || 1);
    const dy = p[b][1] - p[b + 3][1], lean = Math.atan2(Math.abs(p[b + 3][0] - p[b][0]), dy); // 0 là chỉ thẳng lên
    return { out: straight > 0.86 && reach > 1.08, in: straight < 0.78 || reach < 1.02, up: lean < 1.1 };
  });
  return { p, size, f: fingers, label: h.label, score: h.score || 0 };
}

const one = {
  v: ({ f, p, size }) => f[0].out && f[1].out && f[0].up && f[1].up && f[2].in && f[3].in && D(p[8], p[12]) > size * 0.2,
  point: ({ f }) => f[0].out && f[0].up && f[1].in && f[2].in && f[3].in,
  palms: ({ f }) => f.every(q => q.out && q.up),
  thumbs: ({ f, p, size }) => {
    const x = p[4][0] - p[2][0], y = p[2][1] - p[4][1];
    return f.filter(q => q.in).length >= 3 && !f[0].out && y > size * 0.4 && Math.abs(x) < y * 1.1 && [5, 6, 9, 10].every(i => p[4][1] < p[i][1] - size * 0.2);
  }
};
one.palm = one.palms; one.thumb = one.thumbs;
one.ok = ({ f, p, size }) => D(p[4], p[8]) < size * 0.38 && [1, 2, 3].filter(i => f[i].out).length > 1 && (f[1].up || f[2].up); // đầu ngón cái chạm đầu ngón trỏ, ba ngón kia duỗi
const is = (k, h) => (h.label === LABEL[k] && h.score > 0.5) || one[k](h);

function fingerHeart({ f, p, size }) { // ngón cái bắt chéo đầu ngón trỏ, ba ngón kia gập
  const far = i => D(p[0], p[i]), rest = Math.max(far(12), far(16), far(20));
  return f[1].in && f[2].in && f[3].in && D(p[4], p[8]) < size * 0.4 && far(8) > rest * 1.15 && far(4) > rest * 1.1 && p[8][1] < p[5][1] && p[4][1] < p[5][1];
}
function twoHandHeart(a, b) {
  const s = (a.size + b.size) / 2, index = D([...a.p[8].slice(0, 2), 0], [...b.p[8].slice(0, 2), 0]), thumb = D([...a.p[4].slice(0, 2), 0], [...b.p[4].slice(0, 2), 0]);
  const top = (a.p[8][1] + b.p[8][1]) / 2, low = (a.p[4][1] + b.p[4][1]) / 2, wrists = Math.abs(a.p[0][0] - b.p[0][0]);
  return index < s * 0.7 && thumb < s * 0.7 && low - top > s * 0.3 && wrists > s * 0.8;
}

// 1: đúng hẳn. 0,35: cử chỉ hai tay mà mới thấy một tay, vẫn nhận nhưng phải giữ lâu hơn. 0: chưa đúng
export function match(kind, hands, aspect) {
  const H = hands.map(h => read(h, aspect)); if (!H.length) return 0;
  if (kind === 'heart') return (H.length > 1 && twoHandHeart(H[0], H[1])) || H.some(fingerHeart) ? 1 : 0;
  const n = H.filter(h => is(kind, h)).length;
  return kind === 'palms' || kind === 'thumbs' ? (n > 1 ? 1 : n ? 0.35 : 0) : n ? 1 : 0;
}

// Tay đưa lên cằm, dáng ngón tay thế nào cũng được. face: { chin, a, b } trong ảnh camera
export function nearChin(hands, face, aspect) {
  if (!face) return 0; const wide = Math.hypot((face.a.x - face.b.x) * aspect, face.a.y - face.b.y);
  return hands.some(h => h.lm.some(p => Math.hypot((p.x - face.chin.x) * aspect, p.y - face.chin.y) < wide * 0.5)) ? 1 : 0;
}
// Bàn tay đang duỗi ngón trỏ, để lấy đầu ngón làm chỗ bám hạt sáng
export const pointer = (hands, aspect) => hands.find(h => { const { f } = read(h, aspect); return f[0].out && !(f[1].out && f[2].out && f[3].out); });

// Vuốt ngang: đi đủ xa, đủ nhanh, và ngang nhiều hơn dọc. Trả về 1 (sang phải), -1 hoặc 0
export class Swipe {
  constructor(far = 0.16) { this.far = far; this.p = []; this.rest = 0; }
  add(x, y, t) {
    if (t < this.rest) return 0; this.p.push([x, y, t]); while (this.p.length && t - this.p[0][2] > 0.6) this.p.shift();
    for (const [a, b] of this.p) if (Math.abs(x - a) > this.far && Math.abs(x - a) > Math.abs(y - b) * 1.5) { this.p = []; this.rest = t + 0.65; return Math.sign(x - a); } // nghỉ một chút để lúc đưa tay về không bị tính là vuốt ngược
    return 0;
  }
  lost() { this.p = []; }
}
// Lắc: đổi chiều hai lần trong 1,6 giây, hoặc đổi chiều một lần mà đi quãng dài. power 0..1 là độ mạnh, tự giảm dần
export class Shake {
  constructor(far = 0.027) { this.far = far; this.reset(); }
  reset() { this.q = null; this.turns = []; this.path = []; this.power = 0; this.n = 0; }
  // n: số bàn tay đang thấy. Lắc nhanh thì máy hay mất rồi thấy lại một tay, điểm giữa nhảy chỗ, nên chỉ dời mốc chứ không tính quãng đó
  add(x, y, t, n = 1) {
    const p = [x, y]; if (!this.q) { this.q = { last: p, from: [...p], dir: [0, 0] }; this.n = n; return false; } const { q } = this;
    if (n !== this.n) { q.from = q.from.map((v, i) => v + p[i] - q.last[i]); q.last = p; this.n = n; return false; }
    const d = Math.hypot(x - q.last[0], y - q.last[1]); this.power = Math.min(1, this.power + d * 1.6); if (d > 0.01) this.path.push([t, d]); q.last = p;
    p.forEach((v, i) => { const m = v - q.from[i]; if (q.dir[i] && Math.sign(m) === q.dir[i]) q.from[i] = v; else if (Math.abs(m) > this.far) { if (q.dir[i]) this.turns.push(t); q.dir[i] = Math.sign(m); q.from[i] = v; } });
    this.turns = this.turns.filter(v => t - v < 1.6); this.path = this.path.filter(v => t - v[0] < 1.6); return this.turns.length >= 2 || this.turns.length === 1 && this.path.reduce((a, v) => a + v[1], 0) > 0.24;
  }
  cool(dt) { this.power *= Math.exp(-dt * 1.1); }
}

export class Hold { // cộng dồn thời gian giữ, buông thì tụt nhanh
  constructor(need) { this.need = need; this.value = 0; }
  add(strength, dt) { this.value = strength ? this.value + strength * dt : Math.max(0, this.value - dt * 1.5); return this.value >= this.need - 1e-9; }
  reset() { this.value = 0; }
}
