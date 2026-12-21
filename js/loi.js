// Chọn câu chữ theo dữ liệu. Không đụng tới trình duyệt nên kiểm tra được bằng node
import { CHAO_GIO, TAI_BUT, KY_NGUOI_TUYET, SAO_GIAY } from '../noi-dung.js';
import { unlocked } from './keepsakes.js';

export function greet(hour, name) {
  const h = ((hour % 24) + 24) % 24, row = h < 5 ? CHAO_GIO.at(-1) : [...CHAO_GIO].reverse().find(([from]) => h >= from);
  return { scene: row[1], text: row[2].replaceAll('{tên}', name) };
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
