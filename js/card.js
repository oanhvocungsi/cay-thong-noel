// Ảnh dọc 9:16 để lưu: vẽ lại cả cây, tên, má hồng và lời chúc, không chụp màn hình
import { Tree } from './tree.js';
export const inApp = /Zalo|FBAN|FBAV|FB_IAB|Messenger|Instagram|TikTok|musical_ly|Bytedance/i.test(navigator.userAgent);
export async function makeCard(name, wish, hat) {
  const w = 360, h = 640, d = 3, c = document.createElement('canvas'); c.width = w * d; c.height = h * d;
  const x = c.getContext('2d'), tree = new Tree({ name, wish, hat, w, h, d, progressive: true });
  while (!tree.prepare(5)) await new Promise(requestAnimationFrame);
  x.scale(d, d); tree.draw(x, tree.T.end + 1);
  return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('Không tạo được ảnh')), 'image/png'));
}
const fileName = (name, kind, type) => `${kind}-${name.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z]+/g, '-')}.${type === 'image/jpeg' ? 'jpg' : 'png'}`;
// Trả về 'saved', 'shared', 'cancelled' hoặc 'show' (máy chặn tải, cần hiện ảnh để nhấn giữ)
export async function saveCard(blob, name, kind = 'cay-thong') {
  if (inApp) return 'show';
  const file = new File([blob], fileName(name, kind, blob.type), { type: blob.type });
  if (matchMedia('(pointer: coarse)').matches) {
    if (!navigator.canShare?.({ files: [file] })) return 'show';
    try { await navigator.share({ files: [file] }); return 'shared'; } catch (e) { return e.name === 'AbortError' ? 'cancelled' : 'show'; }
  }
  const a = document.createElement('a'), url = URL.createObjectURL(blob); a.href = url; a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 10000); return 'saved';
}
