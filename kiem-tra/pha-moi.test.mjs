import test from 'node:test';
import assert from 'node:assert/strict';
import { Swipe, Shake, nearChin } from '../js/gestures.js';
import { SONGS, beats } from '../js/music.js';
const run = (s, f, n = 10, dt = 0.1, t0 = 0) => Array.from({ length: n }, (_, i) => s.add(...f(i / (n - 1)), t0 + i * dt)).filter(Boolean);
test('vuốt ngang nhận đúng chiều, một lần vuốt chỉ tính một', () => { assert.deepEqual(run(new Swipe(), u => [0.2 + u * 0.4, 0.5], 6), [1]); assert.deepEqual(run(new Swipe(), u => [0.6 - u * 0.4, 0.5], 6), [-1]); });
test('máy chậm: hai lần thấy tay cách nhau nửa giây vẫn nhận ra vuốt', () => { const s = new Swipe(0.11); s.win = 1.1; assert.equal(s.add(0.2, 0.5, 0), 0); assert.equal(s.add(0.6, 0.5, 0.7), 1); });
test('đưa tay về ngay sau khi vuốt không bị tính là vuốt ngược', () => { const s = new Swipe(); assert.deepEqual(run(s, u => [0.2 + u * 0.4, 0.5], 5), [1]); assert.deepEqual(run(s, u => [0.6 - u * 0.4, 0.5], 5, 0.1, 0.5), []); });
test('vuốt dọc, nhích chậm hoặc rung nhẹ không tính', () => { assert.deepEqual(run(new Swipe(), u => [0.5, 0.2 + u * 0.6], 6), []); assert.deepEqual(run(new Swipe(), u => [0.2 + u * 0.4, 0.5], 40), []); assert.deepEqual(run(new Swipe(), u => [0.5 + Math.sin(u * 40) * 0.02, 0.5], 30), []); });
test('lắc qua lại thì nhận, đưa tay một chiều hoặc rung nhẹ thì không', () => {
  assert.ok(run(new Shake(), u => [0.5 + Math.sin(u * 16) * 0.09, 0.5], 16).length > 0); assert.ok(run(new Shake(), u => [0.5, 0.5 + Math.sin(u * 16) * 0.09], 16).length > 0, 'lắc lên xuống');
  assert.equal(run(new Shake(), u => [0.2 + u * 0.6, 0.5], 16).length, 0); assert.equal(run(new Shake(), u => [0.5 + Math.sin(u * 30) * 0.012, 0.5], 30).length, 0);
});
test('lắc vẫn nhận khi lúc thấy hai tay, lúc thấy một tay', () => { const s = new Shake(); let ok = false; for (let i = 0; i < 16; i++) { const n = i % 5 === 3 ? 1 : 2; ok ||= s.add((n > 1 ? 0.5 : 0.25) + Math.sin(i * 1.3) * 0.08, 0.5, i * 0.12, n); } assert.ok(ok); });
test('thấy thêm hoặc mất một tay khi đứng yên thì không phải là lắc', () => { const s = new Shake(); for (let i = 0; i < 20; i++) assert.equal(s.add(i % 4 > 1 ? 0.5 : 0.25, 0.5, i * 0.12, i % 4 > 1 ? 2 : 1), false); });
test('độ mạnh tăng khi lắc rồi giảm dần', () => { const s = new Shake(); run(s, u => [0.5 + Math.sin(u * 16) * 0.12, 0.5], 12); assert.ok(s.power > 0.4); for (let i = 0; i < 60; i++) s.cool(0.1); assert.ok(s.power < 0.02); });
test('tay lên cằm', () => {
  const face = { chin: { x: 0.5, y: 0.5 }, a: { x: 0.35, y: 0.3 }, b: { x: 0.65, y: 0.3 } }, at = (x, y) => [{ lm: Array.from({ length: 21 }, () => ({ x, y, z: 0 })) }];
  assert.equal(nearChin(at(0.5, 0.55), face, 0.75), 1); assert.equal(nearChin(at(0.9, 0.9), face, 0.75), 0); assert.equal(nearChin(at(0.5, 0.55), null, 0.75), 0); assert.equal(nearChin([], face, 0.75), 0);
});
test('hai bài nhạc có sẵn đủ phách, khớp với hợp âm', () => { for (const [k, s] of Object.entries(SONGS)) assert.equal(beats(s), s.chords.length * s.bar, k); });
