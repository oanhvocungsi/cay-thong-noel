import { NHE, batNhe } from './nhe.js';
// Giữ nguyên bố cục và độ nét chữ. Giảm lớp hạt trước khi phải bớt chi tiết nền.
const levels = [
  { ratio: 1, density: 0.75, pixels: 1_200_000 },
  { ratio: 1.5, density: 0.875, pixels: 2_000_000 },
  { ratio: 2, density: 1, pixels: 3_200_000 }
];

export function pixelRatio(w, h, dpr, level = 2) {
  const { ratio, pixels } = levels[level];
  return Math.min(dpr || 1, ratio, Math.sqrt(pixels / Math.max(1, w * h)), 4096 / Math.max(w, h));
}

export class Quality {
  constructor({ deviceMemory, hardwareConcurrency } = {}) {
    this.level = NHE ? 0 : deviceMemory <= 4 || hardwareConcurrency <= 4 ? 1 : 2;
    this.reset();
  }

  // Chỉ bớt chi tiết trang trí, giữ nguyên thời gian và các mốc tương tác.
  get density() { return NHE ? 0.45 : levels[this.level].density; }

  count(total) {
    return Math.ceil(total * this.density);
  }

  reset() {
    this.frames = this.elapsed = this.slow = this.fast = 0;
    this.fps = 0;
  }

  // Cửa sổ theo thời gian thực để máy chậm không phải chờ đủ 120 khung.
  // Hai ngưỡng riêng tránh nhảy qua lại khi máy vừa đủ sức.
  sample(dt) {
    if (!(dt > 0) || dt >= 0.5) return false;
    this.frames++;
    this.elapsed += dt;
    if (this.elapsed < 1) return false;
    const fps = this.fps = this.frames / this.elapsed;
    this.elapsed = this.frames = 0;
    this.slow = fps < 48 ? this.slow + 1 : 0;
    this.fast = fps > 56 ? this.fast + 1 : 0;
    if (NHE) return false; // đã nhẹ hết mức, giữ yên
    this.duoi = this.level === 0 && fps < 24 ? (this.duoi || 0) + 1 : 0;
    if (this.duoi >= 4) { batNhe(true); return true; } // đã ở mức thấp nhất mà 4 giây liền vẫn dưới 24 hình/giây
    if (this.level > 0 && (fps < 30 || this.slow >= 2)) this.level--;
    else if (this.level < levels.length - 1 && this.fast >= 8) this.level++;
    else return false;
    this.fast = this.slow = 0;
    return true;
  }
}

export const quality = new Quality(globalThis.navigator);
