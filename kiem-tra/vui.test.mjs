import test from 'node:test';
import assert from 'node:assert/strict';
import { profile } from '../js/profile.js';
import { score, People } from '../js/people.js';
import { gain, vungMat } from '../js/photo.js';
test('cắt ảnh quanh mặt: đúng tỉ lệ, nằm trong ảnh, không mất đầu', () => {
  const doc = { width: 720, height: 1559 }, ngang = { width: 1280, height: 720 };
  for (const [c, mat, r] of [[doc, [0.2, 0.05, 0.8, 0.4], 1.125], [doc, null, 0.9], [ngang, [0.4, 0.1, 0.6, 0.7], 0.9], [ngang, [0.02, 0.2, 0.2, 0.7], 1.125], [ngang, [0.05, 0.1, 0.95, 0.8], 1.125]]) {
    const [x, y, w, h] = vungMat({ c, mat }, r); assert.ok(Math.abs(w / h - r) < 0.01); assert.ok(x >= 0 && y >= 0 && x + w <= c.width + 1 && y + h <= c.height + 1);
    if (mat && (mat[3] - mat[1]) * c.height <= h) assert.ok(y <= mat[1] * c.height + 1 && y + h >= mat[3] * c.height - 1);
  }
});
import { CHUC_TRO, TEN_HO } from '../noi-dung.js';
test('danh hiệu theo cách chơi', () => {
  assert.equal(profile({ chua: 3 }).title, 'Cứng đầu nhất năm'); assert.equal(profile({ chua: 0, nut: 2 }).title, 'Ngón tay nhanh hơn não'); assert.equal(profile({ chua: 0, tui: { so: 4, mat: 30 } }).title, 'Tham nhưng đáng yêu');
  assert.equal(profile({ chua: 0, lyBach: 'ly', quy: true, nut: null, chung: true }).title, 'Trùm tâm lý'); assert.equal(profile({ chua: 0 }).title, 'Ngoan nhất xóm Noel'); assert.ok(profile({ chua: 1, lyBach: 'nguyen', quy: false, nut: 4.2, tui: { so: 2, keo: 19 }, chung: false, doc: true }).lines.length <= 5);
});
test('trò đọc suy nghĩ: mọi số hai chữ số đều ra bội của 9 và nằm trong bảng', () => { for (let n = 10; n < 100; n++) { const r = n - Math.floor(n / 10) - n % 10; assert.equal(r % 9, 0); assert.ok(r >= 9 && r <= 81); } });
test('mỗi trò có lời chúc thắng và thua', () => { for (const v of Object.values(CHUC_TRO)) assert.ok(v.dung && v.sai && v.dung !== v.sai); });
test('họ giả luôn khác họ thật', () => { assert.ok(TEN_HO.length > 5); for (const [ho, ten, gia] of TEN_HO) assert.ok(ten && ho !== gia); });
test('điểm cười tăng theo nụ cười và không quá 99', () => { assert.ok(score(0) < score(0.4) && score(0.4) < score(0.8)); assert.ok(score(1) <= 99 && score(0) >= 30); });
test('ảnh tối được làm sáng, ảnh đủ sáng giữ nguyên', () => { assert.equal(gain(140), 1); assert.ok(gain(45) > 1.8); assert.ok(gain(5) <= 2.5); });
test('người chơi chính giữ nguyên khi máy đổi thứ tự khuôn mặt', () => {
  const f = (x, w = 0.1) => ({ top: { x, y: 0.3, z: 0 }, chin: { x, y: 0.55, z: 0 }, a: { x: x - w, y: 0.42, z: 0 }, b: { x: x + w, y: 0.42, z: 0 }, lip: { x, y: 0.48, z: 0 }, low: { x, y: 0.5, z: 0 }, smile: x }), map = (x, y, z = 0) => [(1 - x) * 640, y * 480, -z * 640], P = new People(); P.clear(2);
  P.push([f(0.3)], map, 0); const me = P.main; P.push([f(0.7, 0.11), f(0.31)], map, 0.1); assert.equal(P.main, me); assert.equal(P.list.length, 2); P.push([f(0.32), f(0.71)], map, 0.2); assert.equal(P.main, me); assert.equal(P.count(0.2), 1); P.push([f(0.32), f(0.71)], map, 0.3); for (const at of [0.4, 0.5, 0.6, 0.7]) P.push([f(0.32), f(0.71)], map, at); assert.equal(P.count(0.7), 2); P.push([f(0.72)], map, 2.4); assert.equal(P.list.length, 1);
});
test('mặt ma (lóe vài khung hoặc quá nhỏ) không được đội mũ', () => {
  const f = (x, w = 0.1) => ({ top: { x, y: 0.3, z: 0 }, chin: { x, y: 0.3 + w * 2.5, z: 0 }, a: { x: x - w, y: 0.42, z: 0 }, b: { x: x + w, y: 0.42, z: 0 }, lip: { x, y: 0.48, z: 0 }, low: { x, y: 0.5, z: 0 }, smile: 0 }), map = (x, y, z = 0) => [(1 - x) * 640, y * 480, -z * 640], P = new People();
  P.push([f(0.3)], map, 0); assert.ok(P.main.ok);
  for (let i = 1; i <= 8; i++) P.push(i % 2 ? [f(0.3), f(0.7)] : [f(0.3)], map, i * 0.1); assert.equal(P.count(0.8), 1); // lóe rồi mất liên tục
  for (let i = 9; i <= 16; i++) P.push([f(0.3), f(0.75, 0.02)], map, i * 0.1); assert.equal(P.count(1.6), 1); // thấy đều nhưng quá nhỏ
});
