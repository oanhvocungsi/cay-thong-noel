import test from 'node:test';
import assert from 'node:assert/strict';
import { buildRows, checkName, cleanName, letters } from '../js/names.js';
const rows = n => buildRows(n).map(r => '♥'.repeat(r.hearts) + r.text);
test('đúng ví dụ MINH HIẾU trong file quyết định', () => assert.deepEqual(rows('Minh Hiếu'), ['M', 'MI', 'MIN', 'MINH', 'MINH H', 'MINH HI', 'MINH HIẾ', 'MINH HIẾU', '♥MINH HIẾU']));
test('tên nào cũng 9 đến 12 tầng, tầng cuối là tên trọn vẹn', () => {
  for (const n of ['Y', 'An', 'Lan', 'Hiếu', 'Trang', 'Phương', 'Bảo Trân', 'Minh Hiếu', 'Khánh Hòa', 'Thanh Phương', 'Nguyễn Huỳnh', 'abcdefghijkl']) {
    const r = buildRows(n), k = cleanName(n).toLocaleUpperCase('vi'); assert.ok(r.length >= 9 && r.length <= 12, `${n}: ${r.length}`); assert.ok(r.at(-1).text.endsWith(k));
  }
});
test('tên 1 chữ viết liền', () => assert.equal(rows('Y').at(-1), 'YYYYYYYYY'));
test('dấu gõ kiểu tổ hợp vẫn tính là một chữ', () => { const s = 'Hiếu'.normalize('NFD'); assert.equal(letters(s).length, 4); assert.equal(rows(s).length, 9); assert.equal(checkName(s), ''); });
test('lời nhắc khi nhập sai', () => {
  for (const v of ['', '   ']) assert.match(checkName(v), /Nhập tên/); for (const v of ['123', 'Anh@', '<b>']) assert.match(checkName(v), /chữ cái và dấu cách/);
  assert.match(checkName('Nguyễn Thị Minh Hiếu'), /Tối đa 12/); for (const v of ['Đức', ' minh  hiếu ']) assert.equal(checkName(v), '');
});
