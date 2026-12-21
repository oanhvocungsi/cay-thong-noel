import test from 'node:test';
import assert from 'node:assert/strict';
import { greet, postscript, snowLetters } from '../js/loi.js';
import { readHash } from '../js/cloud.js';

test('câu chào đổi đúng mốc giờ', () => {
  const at = h => greet(h, 'Na').scene;
  assert.deepEqual([0, 4, 5, 9, 10, 12, 13, 16, 17, 21, 22, 23].map(at), ['khuya', 'khuya', 'sang', 'sang', 'trua', 'trua', 'chieu', 'chieu', 'toi', 'toi', 'khuya', 'khuya']);
  assert.ok(greet(8, 'Na').text.includes('Na') && !greet(8, 'Na').text.includes('{tên}'));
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
