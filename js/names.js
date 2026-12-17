// Quy tắc nhập tên và ghép tên thành cây, theo mục 4 trong QUYET_DINH.md
export const cleanName = v => v.normalize('NFC').trim().replace(/\s+/g, ' ');
export const letters = v => [...v.normalize('NFC')].filter(c => c !== ' ');
export function checkName(v) { // trả về lời nhắc, hoặc '' nếu dùng được
  const name = cleanName(v), n = letters(name).length;
  if (!n) return 'Nhập tên trước đã nhé.';
  if (!/^[\p{L}\p{M}\s]+$/u.test(name)) return 'Tên chỉ gồm chữ cái và dấu cách.';
  return n > 12 ? 'Tối đa 12 chữ cái. Bạn thử chỉ nhập tên đệm và tên.' : '';
}
const RULE = { 1: [9, 0], 2: [4, 1], 3: [3, 0], 4: [2, 1], 5: [2, 0], 6: [2, 0], 7: [1, 2], 8: [1, 1] }; // số lần lặp, số tầng tim
export function buildRows(raw) {
  const name = cleanName(raw).toLocaleUpperCase('vi'), n = letters(name).length; if (!n) return [];
  const [times, hearts] = RULE[n] || [1, 0], full = Array(times).fill(name).join(n === 1 ? '' : ' '), rows = []; let cur = '';
  for (const ch of full) { cur += ch; if (ch !== ' ') rows.push({ text: cur, hearts: 0 }); }
  for (let i = 1; i <= hearts; i++) rows.push({ text: full, hearts: i });
  return rows;
}
