import test from 'node:test';
import assert from 'node:assert/strict';
import { greet, postscript, snowLetters } from '../js/loi.js';
import { readHash } from '../js/cloud.js';

test('câu chào đổi đúng mốc giờ', () => {
  const at = h => greet(h, 'Na').scene;
  assert.deepEqual([0, 4, 5, 9, 10, 12, 13, 16, 17, 21, 22, 23].map(at), ['khuya', 'khuya', 'sang', 'sang', 'trua', 'trua', 'chieu', 'chieu', 'toi', 'toi', 'khuya', 'khuya']);
  assert.ok(greet(8, 'Na').text.includes('Na') && !greet(8, 'Na').text.includes('{tên}'));
});
test('đúng ngày 25/12 thì chúc Giáng sinh, hôm khác theo giờ như cũ', () => {
  const o = (d, h) => greet(h, 'Na', new Date(2026, 11, d, h));
  for (const h of [0, 8, 12, 15, 19, 23]) { assert.match(o(25, h).head, /Giáng sinh vui vẻ nha Na/); assert.equal(o(25, h).scene, greet(h, 'Na').scene); }
  for (const d of [24, 26]) { assert.equal(o(d, 12).head, undefined); assert.match(o(d, 12).text, /Trưa/); }
  assert.equal(greet(12, 'Na', new Date(2026, 10, 25, 12)).head, undefined);
});
test('tái bút lấy dòng đầu tiên khớp', () => {
  assert.match(postscript({ tui: { mat: 3 }, nut: 2 }), /Kẹo/);
  assert.match(postscript({ nut: 2.5, chung: false }), /Tò mò/);
  assert.match(postscript({ chung: false }), /chụp một mình/);
  assert.match(postscript({ lyBach: 'nguyen' }), /hiền/);
  assert.equal(postscript({ lyBach: 'ly', chung: true }), '');
});
test('thư người tuyết mở mỗi ngày một lá', () => {
  const open = d => snowLetters(d).filter(l => !l.locked).length;
  assert.equal(open(new Date(2026, 11, 21)), 0); assert.equal(open(new Date(2026, 11, 24, 0, 1)), 1);
  assert.equal(open(new Date(2026, 11, 31)), 8); assert.equal(open(new Date(2027, 2, 1)), 9);
  assert.equal(snowLetters()[1].from, 'Tuần Lộc Vàng');
});
test('đọc link cây thư', () => {
  assert.deepEqual(readHash('#cay=abcdefghijklmnopqrstuvwx'), { kind: 'cay', key: 'abcdefghijklmnopqrstuvwx' });
  assert.equal(readHash('#viet=ngan'), null); assert.equal(readHash('#cay=<script>abcdefghijklmnop'), null); assert.equal(readHash(''), null);
});
import { slug, maHopLe } from '../js/loi.js';
test('mã cây gợi ý từ tên và đúng luật máy chủ', () => {
  assert.equal(slug('An Thy'), 'anthy'); assert.equal(slug('Đặng Lộc'), 'dangloc'); assert.equal(slug('Nguyễn Thị Minh Khai Phương'), 'nguyenthiminhkha');
  for (const m of ['anthy', 'an-thy', 'thy2', 'cute', 'long']) assert.ok(maHopLe(m), m);
  for (const m of ['a', 'ab', '-anthy', 'anthy-', 'an thy', 'AnThy', 'vclqua', 'quaaaaaaaaaaaaaadai']) assert.ok(!maHopLe(m), m);
  assert.deepEqual(readHash('#gui=AnThy'), { kind: 'gui', key: 'anthy' }); assert.equal(readHash('#gui=an thy'), null);
});
