// Theo dõi tối đa ba người trong khung hình. Người đầu tiên là người chơi chính, giữ nguyên chỗ dù máy trả về thứ tự khác
import { crownPose, facePose, eyePose, PoseFilter } from './head.js';
export const MOST = 3;
const within = (f, v) => { const x = (f.a.x + f.b.x) / 2, y = (f.top.y + f.chin.y) / 2; return x > v.x + 0.04 && x < v.x + v.w - 0.04 && y > v.y && y < v.y + v.h; };
export class People {
  constructor() { this.clear(); }
  // need: số người chơi đã chọn. Đủ người rồi thì ai chen vào phải đứng yên 2 giây mới tính là vào chơi
  clear(need = 1) { this.list = []; this.need = need; this.spots = null; }
  get main() { return this.list[0]; }
  count(t, hold = 1.2) { return this.list.filter(p => p.ok && t - p.at < hold).length; }
  // Đã thấy đủ người ngay trong cả khung hình chưa. Chưa thì js/tracker.js soi thêm từng phần phóng to
  enough(t) { return this.list.filter(p => t - p.full < 1).length >= this.need; }
  get smile() { return Math.max(0, ...this.list.filter(p => p.ok).map(p => p.smile)); }
  // Xếp tên theo chỗ đứng, từ trái sang phải trên màn hình
  // shortcut: nhớ người theo chỗ đứng chứ không nhận mặt, hai người đổi chỗ lúc khuất hình thì đổi tên cho nhau
  seat() { this.spots = []; this.list.filter(p => p.ok).slice(0, this.need).sort((a, b) => a.pose.x - b.pose.x).forEach((p, i) => { p.seat = i; this.spots[i] = p.pose; }); }
  at(seat) { return this.list.find(p => p.ok && p.seat === seat); }
  // Bàn tay ở (x, y) trên màn hình là của ai: người có ngực gần nhất, tính theo cỡ mặt. Xa quá thì -1
  owner(x, y) { let best = -1, near = 5.5; for (const p of this.list) if (p.ok && p.seat != null) { const d = Math.hypot(x - p.pose.x, (y - p.pose.chin) * 0.75) / p.pose.scale; if (d < near) { near = d; best = p.seat; } } return best; }
  sit(p) {
    const free = Array.from({ length: this.need }, (_, i) => i).filter(i => !this.list.some(q => q.seat === i)), far = i => { const s = this.spots[i]; return s ? Math.hypot(s.x - p.pose.x, s.y - p.pose.y) : 1e6 + i; };
    if (free.length) p.seat = free.sort((a, b) => far(a) - far(b))[0];
  }
  push(faces, map, t, view) { // view: phần khung hình vừa soi, bỏ trống là cả khung
    const found = faces.map(f => ({ raw: f, pose: crownPose(f, map), beard: facePose(f, map), eye: eyePose(f, map), smile: f.smile || 0 })).sort((a, b) => b.pose.scale - a.pose.scale), pairs = [], all = !view || view.w === 1;
    this.list.forEach(p => found.forEach(q => { const d = Math.hypot(p.pose.x - q.pose.x, p.pose.y - q.pose.y) / q.pose.scale; if (d < 2.2) pairs.push([d, p, q]); })); pairs.sort((a, b) => a[0] - b[0]); const used = new Set(), got = new Set();
    for (const [, p, q] of pairs) if (!used.has(q) && !got.has(p)) { used.add(q); got.add(p); const s = p.smile + (q.smile - p.smile) * 0.5; Object.assign(p, q, { at: t, smile: s, run: p.run + 1 }); if (all) p.full = t; }
    for (const p of this.list) if (!got.has(p) && (all ? t - p.full < 1 : within(p.raw, view))) p.run = 0;
    this.list = this.list.filter(p => t - p.at < 1.5); for (const q of found) if (!used.has(q) && this.list.length < MOST) this.list.push({ ...q, at: t, full: all ? t : -9, born: t, in: 0, run: 1, ok: !this.list.length, hat: new PoseFilter(), hair: new PoseFilter(), kinh: new PoseFilter(), sy: 1 });
    // Mặt phụ chỉ được tính là người thật khi máy thấy liền 4 lần, đứng đủ lâu và không quá nhỏ so với mặt chính. Hoa văn áo, đồ vật phía sau thường chỉ lóe vài khung hoặc rất nhỏ
    const main = this.list[0]; if (main) main.ok = true;
    for (const p of this.list) if (!p.ok && p.run >= 4 && t - p.born >= (this.list.filter(q => q.ok).length < this.need ? 0.5 : 2) && p.pose.scale >= main.pose.scale * (this.need > 1 ? 0.3 : 0.4)) p.ok = true;
    if (this.spots) for (const p of this.list) { if (p.ok && p.seat == null) this.sit(p); if (p.seat != null) this.spots[p.seat] = p.pose; }
  }
}
// Điểm cười 0..99 để khoe ở cuối trang
export const score = smile => Math.round(38 + 61 * Math.min(1, smile * 1.08));
