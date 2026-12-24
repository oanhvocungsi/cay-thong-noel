// Chế độ nhẹ cho máy yếu. Máy khác không đi vào bất kỳ nhánh nào ở đây.
// Tự bật theo loại máy, hoặc khi đang chơi mà hình tụt quá thấp (xem quality.js). Thêm ?nhe vào link để ép bật, ?du để ép tắt
// Khi bật: vẽ 30 hình/giây cho đều, nhận diện mặt và tay thưa hơn trên ảnh nhỏ, bớt hạt, bỏ khói, bỏ bóng mờ, màn đếm ngược dùng ảnh thay video
const KHOA = 'hanh-trinh:may-yeu';

// canh: cạnh dài màn hình. iPhone 6s, 7, SE đời đầu dừng ở iOS 15; iPhone 8 dừng ở iOS 16, phân biệt với máy mới hơn bằng màn hình
export function mayYeu({ userAgent = '', deviceMemory, hardwareConcurrency } = {}, canh = 0) {
  const ios = /iPhone|iPod/.test(userAgent) && +(/ OS (\d+)_/.exec(userAgent)?.[1] || 99);
  if (ios) return ios <= 15 || ios === 16 && canh <= 736;
  return deviceMemory <= 2 || deviceMemory <= 4 && hardwareConcurrency <= 4 || hardwareConcurrency <= 2;
}

export let NHE = false;
export function batNhe(nho = false) {
  if (NHE || typeof document === 'undefined') return;
  NHE = true; document.documentElement.classList.add('nhe');
  if (nho) try { localStorage.setItem(KHOA, '1'); } catch { /* chế độ riêng tư: lần sau tự dò lại */ }
  // Gom mọi vòng vẽ về 30 hình mỗi giây. Máy yếu cố chạy 60 thì lúc nhanh lúc chậm, nhìn giật hơn 30 đều
  const goc = window.requestAnimationFrame.bind(window), huy = window.cancelAnimationFrame.bind(window); let hang = new Map(), dang = hang, so = 1e9, cu = 0, cho = false;
  const nhip = n => {
    if (n - cu < 30) { goc(nhip); return; }
    cu = n; cho = false; dang = hang; hang = new Map();
    for (const [i, f] of dang) if (dang.has(i)) try { f(n); } catch (e) { setTimeout(() => { throw e; }); }
  };
  window.requestAnimationFrame = f => { hang.set(++so, f); if (!cho) { cho = true; goc(nhip); } return so; };
  window.cancelAnimationFrame = i => { if (!hang.delete(i) && !dang.delete(i)) huy(i); };
}

if (typeof document !== 'undefined') {
  const q = new URLSearchParams(location.search); let nho = false; try { nho = localStorage.getItem(KHOA) === '1'; } catch { /* không đọc được thì dò theo máy */ }
  if (q.has('nhe') || !q.has('du') && (nho || mayYeu(navigator, Math.max(screen.width, screen.height)))) batNhe();
}
