import test from 'node:test';
import assert from 'node:assert/strict';
import { smile, laugh } from '../js/smile.js';
import { profile } from '../js/profile.js';
const face = (w, o, k = 1) => ({ e1: { x: 0.5 - 0.1 * k, y: 0.4 }, e2: { x: 0.5 + 0.1 * k, y: 0.4 }, m1: { x: 0.5 - w * k, y: 0.6 }, m2: { x: 0.5 + w * k, y: 0.6 }, up: { x: 0.5, y: 0.6 }, dn: { x: 0.5, y: 0.6 + o * k } });
const base = smile(face(0.06, 0), 1);
test('mặt bình thường không bị tính là cười', () => { assert.ok(laugh(smile(face(0.061, 0.002), 1), base) < 0.4); });
test('miệng rộng ra thì là cười', () => { assert.ok(laugh(smile(face(0.075, 0), 1), base) > 1); });
test('há miệng cười thì là cười', () => { assert.ok(laugh(smile(face(0.06, 0.05), 1), base) > 1); });
test('lại gần camera không bị tính là cười', () => { assert.ok(Math.abs(laugh(smile(face(0.06, 0, 1.8), 1), base)) < 0.05); });
test('danh hiệu theo cách chơi', () => {
  assert.equal(profile({ chua: 3 }).title, 'Cứng đầu nhất năm'); assert.equal(profile({ chua: 0, nut: 2 }).title, 'Ngón tay nhanh hơn não'); assert.equal(profile({ chua: 0, tui: { so: 4, mat: 30 } }).title, 'Tham nhưng đáng yêu');
  assert.equal(profile({ chua: 0, lyBach: 'ly', quy: true, nut: null, cuoi: null }).title, 'Trùm tâm lý'); assert.equal(profile({ chua: 0 }).title, 'Ngoan nhất xóm Noel'); assert.ok(profile({ chua: 1, lyBach: 'nguyen', quy: false, nut: 4.2, tui: { so: 2, keo: 19 }, cuoi: 3, doc: true }).lines.length <= 5);
});
test('trò đọc suy nghĩ: mọi số hai chữ số đều ra bội của 9 và nằm trong bảng', () => { for (let n = 10; n < 100; n++) { const r = n - Math.floor(n / 10) - n % 10; assert.equal(r % 9, 0); assert.ok(r >= 9 && r <= 81); } });
