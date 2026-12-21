// Theo dõi tối đa ba người trong khung hình. Người đầu tiên là người chơi chính, giữ nguyên chỗ dù máy trả về thứ tự khác
import { crownPose, facePose, PoseFilter } from './head.js';
export const MOST = 3;
export class People {
  constructor() { this.list = []; }
  clear() { this.list = []; }
  get main() { return this.list[0]; }
  count(t, hold = 1.2) { return this.list.filter(p => p.ok && t - p.at < hold).length; }
  get smile() { return Math.max(0, ...this.list.filter(p => p.ok).map(p => p.smile)); }
  push(faces, map, t) {
    const found = faces.map(f => ({ raw: f, pose: crownPose(f, map), beard: facePose(f, map), smile: f.smile || 0 })).sort((a, b) => b.pose.scale - a.pose.scale), pairs = [];
    this.list.forEach(p => found.forEach(q => { const d = Math.hypot(p.pose.x - q.pose.x, p.pose.y - q.pose.y) / q.pose.scale; if (d < 2.2) pairs.push([d, p, q]); })); pairs.sort((a, b) => a[0] - b[0]); const used = new Set(), got = new Set();
    for (const [, p, q] of pairs) if (!used.has(q) && !got.has(p)) { used.add(q); got.add(p); const s = p.smile + (q.smile - p.smile) * 0.5; Object.assign(p, q, { at: t, smile: s, run: p.run + 1 }); }
    for (const p of this.list) if (!got.has(p)) p.run = 0;
    this.list = this.list.filter(p => t - p.at < 1.5); for (const q of found) if (!used.has(q) && this.list.length < MOST) this.list.push({ ...q, at: t, born: t, in: 0, run: 1, ok: !this.list.length, hat: new PoseFilter(), hair: new PoseFilter(), sy: 1 });
    // Mặt phụ chỉ được tính là người thật khi máy thấy liền 4 lần và không nhỏ hơn 40% mặt chính. Hoa văn áo, đồ vật phía sau thường chỉ lóe vài khung hoặc rất nhỏ
    const main = this.list[0]; if (main) main.ok = true; for (const p of this.list) if (!p.ok && p.run >= 4 && p.pose.scale >= main.pose.scale * 0.4) p.ok = true;
  }
}
// Điểm cười 0..99 để khoe ở cuối trang
export const score = smile => Math.round(38 + 61 * Math.min(1, smile * 1.08));
