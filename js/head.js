import { NHE } from './nhe.js';
// Từ 4 điểm trên mặt ra vị trí, cỡ và hướng của vương miện. Tọa độ màn hình: y hướng xuống, z hướng về người xem.
export function coverMap(vw, vh, w, h) { // ảnh camera soi gương, phóng kín màn hình
  const s = Math.max(w / vw, h / vh);
  return (x, y, z = 0) => [w / 2 + (0.5 - x) * vw * s, h / 2 + (y - 0.5) * vh * s, 0 - z * vw * s];
}
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
export function basis(x, y) { const ex = unit(x), d = dot(y, ex), ey = unit([y[0] - ex[0] * d, y[1] - ex[1] * d, y[2] - ex[2] * d]); return { ex, ey, ez: [ex[1] * ey[2] - ex[2] * ey[1], ex[2] * ey[0] - ex[0] * ey[2], ex[0] * ey[1] - ex[1] * ey[0]] }; }

// face: { top: đỉnh trán, chin: cằm, a: mép mặt bên trái ảnh, b: mép mặt bên phải ảnh }
export function crownPose(face, map) {
  const P = k => map(face[k].x, face[k].y, face[k].z), top = P('top'), chin = P('chin'), across = sub(P('a'), P('b')), down = sub(chin, top);
  const { ex, ey, ez } = basis(across, down), width = Math.hypot(...across), tall = Math.hypot(...down), scale = width * 0.59;
  const back = scale * 0.6, lift = scale * 0.4 + tall * 0.15; // tâm vòng nằm sau trán, vành ngồi ngay trên chân tóc
  const at = i => top[i] - ez[i] * back - ey[i] * lift;
  return { x: at(0), y: at(1), scale, ex, ey, ez, chin: chin[1] };
}
// Chỗ đặt râu và má hồng: gốc ở giữa miệng, đơn vị là nửa bề ngang mặt, sy là độ dài cằm so với mặt chuẩn
export function facePose(face, map) {
  const P = k => map(face[k].x, face[k].y, face[k].z), across = sub(P('a'), P('b')), chin = P('chin'), lip = P('lip'), low = P('low'), { ex, ey, ez } = basis(across, sub(chin, P('top'))), scale = Math.hypot(...across) / 2;
  return { x: (lip[0] + low[0]) / 2, y: (lip[1] + low[1]) / 2, scale, ex, ey, ez, sy: Math.max(0.75, Math.min(1.35, Math.hypot(...sub(chin, low)) / (scale * 0.46))) };
}

// Chỗ đeo kính, mũi đỏ, bịt tai: gốc ở giữa hai mắt, đơn vị là nửa bề ngang mặt. nose: chóp mũi tính theo đơn vị đó
export function eyePose(face, map) {
  if (!face.e1) return null; const P = k => map(face[k].x, face[k].y, face[k].z), across = sub(P('a'), P('b')), { ex, ey, ez } = basis(across, sub(P('chin'), P('top'))), scale = Math.hypot(...across) / 2, u = P('e1'), v = P('e2'), x = (u[0] + v[0]) / 2, y = (u[1] + v[1]) / 2, n = P('nose'), dx = (n[0] - x) / scale, dy = (n[1] - y) / scale;
  return { x, y, scale, ex, ey, ez, nose: [dx * ex[0] + dy * ex[1], dx * ey[0] + dy * ey[1]] };
}

// Lọc rung: đứng yên thì lọc mạnh, di chuyển nhanh thì bám sát
export class PoseFilter {
  constructor() { this.p = null; }
  push(q, dt) {
    if (!this.p) return (this.p = q);
    const p = this.p, move = Math.hypot(q.x - p.x, q.y - p.y) / q.scale / Math.max(dt, 1e-3), k = c => 1 - Math.exp(-dt * c), kp = NHE ? k(6) : k(8 + move * 14) /* máy yếu nhận mặt thưa: lướt đều thay cho nhảy từng nấc */, kr = k(9);
    return (this.p = { x: p.x + (q.x - p.x) * kp, y: p.y + (q.y - p.y) * kp, scale: p.scale + (q.scale - p.scale) * k(7), ...basis(mix(p.ex, q.ex, kr), mix(p.ey, q.ey, kr)) });
  }
}
