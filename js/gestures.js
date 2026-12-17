// Nhận cử chỉ từ 21 điểm của mỗi bàn tay. Không đụng tới trình duyệt nên kiểm tra được bằng node.
// hands: [{ lm: [{x,y,z}], label, score }], tọa độ 0..1 của ảnh; aspect: rộng / cao của ảnh
const D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const LABEL = { v: 'Victory', point: 'Pointing_Up', palms: 'Open_Palm', thumbs: 'Thumb_Up' };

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

export class Hold { // cộng dồn thời gian giữ, buông thì tụt nhanh
  constructor(need) { this.need = need; this.value = 0; }
  add(strength, dt) { this.value = strength ? this.value + strength * dt : Math.max(0, this.value - dt * 1.5); return this.value >= this.need - 1e-9; }
  reset() { this.value = 0; }
}
