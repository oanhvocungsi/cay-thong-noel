import test from 'node:test';
import assert from 'node:assert/strict';
import { profile } from '../js/profile.js';
import { CHUC_TRO, TEN_HO } from '../noi-dung.js';
test('danh hiệu theo cách chơi', () => {
  assert.equal(profile({ chua: 3 }).title, 'Cứng đầu nhất năm'); assert.equal(profile({ chua: 0, nut: 2 }).title, 'Ngón tay nhanh hơn não'); assert.equal(profile({ chua: 0, tui: { so: 4, mat: 30 } }).title, 'Tham nhưng đáng yêu');
  assert.equal(profile({ chua: 0, lyBach: 'ly', quy: true, nut: null, chung: true }).title, 'Trùm tâm lý'); assert.equal(profile({ chua: 0 }).title, 'Ngoan nhất xóm Noel'); assert.ok(profile({ chua: 1, lyBach: 'nguyen', quy: false, nut: 4.2, tui: { so: 2, keo: 19 }, chung: false, doc: true }).lines.length <= 5);
});
test('trò đọc suy nghĩ: mọi số hai chữ số đều ra bội của 9 và nằm trong bảng', () => { for (let n = 10; n < 100; n++) { const r = n - Math.floor(n / 10) - n % 10; assert.equal(r % 9, 0); assert.ok(r >= 9 && r <= 81); } });
test('mỗi trò có lời chúc thắng và thua', () => { for (const v of Object.values(CHUC_TRO)) assert.ok(v.dung && v.sai && v.dung !== v.sai); });
test('họ giả luôn khác họ thật', () => { assert.ok(TEN_HO.length > 5); for (const [ho, ten, gia] of TEN_HO) assert.ok(ten && ho !== gia); });
