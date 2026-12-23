// Chọn câu chữ theo dữ liệu. Không đụng tới trình duyệt nên kiểm tra được bằng node
import { CHAO_GIO, CHUC_NOEL, TAI_BUT, KY_NGUOI_TUYET, SAO_GIAY, NHOM } from '../noi-dung.js';
import { splitNames } from './names.js';
import { unlocked } from './keepsakes.js';

// Chơi nhóm thì thư, lời chúc gọi "mấy bạn" thay cho "bạn"
export const goiNhom = (s, name) => splitNames(name).length < 2 ? s : s.replace(/(^|[^\p{L}])(b)ạn(?!\p{L})/giu, (_, truoc, b) => truoc + (b === 'B' ? NHOM.xung[0].toUpperCase() + NHOM.xung.slice(1) : NHOM.xung)); // không dùng (?<!...): iPhone dưới iOS 16.4 không hiểu, cả trang không chạy
// Bầu trời luôn theo giờ. Đúng ngày 25/12 thì đổi sang lời chúc Giáng sinh, có thêm dòng đầu riêng
export function greet(hour, name, date) {
  const h = ((hour % 24) + 24) % 24, row = h < 5 ? CHAO_GIO.at(-1) : [...CHAO_GIO].reverse().find(([from]) => h >= from);
  const noel = date?.getDate() === CHUC_NOEL.ngay && date.getMonth() + 1 === CHUC_NOEL.thang, ten = s => goiNhom(s, name).replaceAll('{tên}', name);
  return noel ? { scene: row[1], head: ten(CHUC_NOEL.dau), text: ten(CHUC_NOEL.loi) } : { scene: row[1], text: ten(row[2]) };
}
export function postscript(s = {}) {
  if (s.tui?.mat != null) return TAI_BUT.keo;
  if (Number.isFinite(s.nut)) return TAI_BUT.nut;
  if (s.chung === false) return TAI_BUT.chung;
  if (s.lyBach === 'nguyen') return TAI_BUT.ho;
  return '';
}
// Chín lá thư người tuyết, lá chưa tới ngày thì khóa
export function snowLetters(date = new Date()) {
  const open = unlocked(date);
  return SAO_GIAY.map((message, i) => ({ id: 'tuyet-' + i, snow: i, from: KY_NGUOI_TUYET[i], message, locked: i >= open, day: i < 8 ? (24 + i) + '/12' : '01/01' }));
}

// Mã cây: gợi ý từ tên, kiểm tra giống hệt luật trên máy chủ
const TUC = /(dmm|dcm|vcl|vkl|clm|fuck|shit|porn)/;
export const slug = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 16);
export const maHopLe = m => /^[a-z0-9][a-z0-9-]{1,14}[a-z0-9]$/.test(m) && !TUC.test(m);
