// Chạy: node --test ban-thu/kiem-tra/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { match, Hold } from '../js/gestures.js';
import { coverMap, crownPose } from '../js/head.js';

// Bàn tay giả lập, cổ tay ở dưới, ngón hướng lên. up: cái, trỏ, giữa, áp út, út
function hand(up, { cx = 0.5, cy = 0.7, s = 0.1, rot = 0, flip = 1 } = {}) {
  const P = Array.from({ length: 21 }, () => [0, 0]), mcp = [[-0.35, -0.95], [0, -1], [0.28, -0.93], [0.52, -0.8]];
  P[1] = [-0.35, -0.25]; P[2] = [-0.6, -0.55];
  if (up[0] === 'up') { P[1] = [-0.3, -0.5]; P[2] = [-0.35, -1]; P[3] = [-0.35, -1.5]; P[4] = [-0.35, -1.95]; }
  else if (up[0]) { P[3] = [-0.85, -0.8]; P[4] = [-1.05, -1.05]; } else { P[3] = [-0.35, -0.75]; P[4] = [0, -0.7]; }
  mcp.forEach(([x, y], i) => {
    const b = 5 + i * 4; P[b] = [x, y];
    if (up[i + 1]) { P[b + 1] = [x * 1.15, y - 0.45]; P[b + 2] = [x * 1.25, y - 0.72]; P[b + 3] = [x * 1.35, y - 0.95]; }
    else { P[b + 1] = [x, y - 0.32]; P[b + 2] = [x, y - 0.05]; P[b + 3] = [x, y + 0.22]; }
  });
  return { label: 'None', score: 0, lm: P.map(([x, y]) => { x *= flip; const a = x * Math.cos(rot) - y * Math.sin(rot), b = x * Math.sin(rot) + y * Math.cos(rot); return { x: cx + a * s, y: cy + b * s, z: 0 }; }) };
}
const V = [0, 1, 1, 0, 0], POINT = [0, 1, 0, 0, 0], OPEN = [1, 1, 1, 1, 1], FIST = [0, 0, 0, 0, 0], THUMB = ['up', 0, 0, 0, 0];
const L = { cx: 0.3 }, RR = { cx: 0.7, flip: -1 };

test('mỗi cử chỉ một tay chỉ khớp với đúng nó', () => {
  const poses = { v: V, point: POINT };
  for (const [k, up] of Object.entries(poses)) for (const want of Object.keys(poses)) assert.equal(match(want, [hand(up)], 1), want === k ? 1 : 0, `${k} so với ${want}`);
  for (const want of ['v', 'point', 'palms', 'thumbs', 'heart']) assert.equal(match(want, [hand(FIST)], 1), 0, `nắm tay so với ${want}`);
});
test('tay nghiêng vừa phải vẫn nhận', () => { for (const rot of [-0.5, 0.5]) assert.equal(match('v', [hand(V, { rot })], 1), 1); });
test('chữ V chúc xuống không nhận', () => assert.equal(match('v', [hand(V, { rot: Math.PI })], 1), 0));
test('hai tay xòe nhận ngay, một tay thì chậm hơn', () => {
  assert.equal(match('palms', [hand(OPEN, L), hand(OPEN, RR)], 1), 1);
  const one = match('palms', [hand(OPEN)], 1); assert.ok(one > 0 && one < 0.5);
  assert.equal(match('palms', [hand(V), hand(POINT, RR)], 1), 0);
});
test('hai ngón cái', () => {
  assert.equal(match('thumbs', [hand(THUMB, L), hand(THUMB, RR)], 1), 1);
  const one = match('thumbs', [hand(THUMB)], 1); assert.ok(one > 0 && one < 0.5);
  assert.equal(match('thumbs', [hand(OPEN, L), hand(OPEN, RR)], 1), 0);
});
test('một tay xòe là đủ để giữ quả cầu', () => { assert.equal(match('palm', [hand(OPEN)], 1), 1); assert.equal(match('palm', [hand(POINT)], 1), 0); });
test('dấu OK', () => {
  const ok = hand([1, 0, 1, 1, 1]), at = (x, y) => ({ x: 0.5 + x * 0.1, y: 0.7 + y * 0.1, z: 0 }); ok.lm[6] = at(-0.55, -1.35); ok.lm[7] = at(-0.75, -1.25); ok.lm[8] = at(-0.82, -1.02); ok.lm[3] = at(-0.78, -0.75); ok.lm[4] = at(-0.85, -0.95);
  assert.equal(match('ok', [ok], 1), 1); for (const up of [V, POINT, OPEN, FIST, THUMB]) assert.equal(match('ok', [hand(up)], 1), 0, String(up));
});
// ghép tim: hai đầu ngón trỏ chạm nhau ở trên, hai đầu ngón cái chạm nhau ở dưới
function heartHand(side) {
  const h = hand(OPEN, { cx: 0.5 + side * 0.16, cy: 0.75, flip: -side });
  h.lm[8] = { x: 0.5 + side * 0.01, y: 0.58, z: 0 }; h.lm[4] = { x: 0.5 + side * 0.01, y: 0.72, z: 0 }; return h;
}
test('ghép tim hai tay', () => {
  assert.equal(match('heart', [heartHand(-1), heartHand(1)], 1), 1);
  assert.equal(match('heart', [hand(OPEN, L), hand(OPEN, RR)], 1), 0, 'hai tay xòe không phải tim');
});
test('bắn tim một tay', () => {
  const h = hand(FIST), s = 0.1, at = (x, y) => ({ x: 0.5 + x * s, y: 0.7 + y * s, z: 0 });
  h.lm[6] = at(-0.4, -1.4); h.lm[7] = at(-0.42, -1.6); h.lm[8] = at(-0.5, -1.72); h.lm[2] = at(-0.5, -0.8); h.lm[3] = at(-0.55, -1.25); h.lm[4] = at(-0.4, -1.66);
  assert.equal(match('heart', [h], 1), 1);
  for (const up of [V, POINT, OPEN, THUMB]) assert.equal(match('heart', [hand(up)], 1), 0, String(up));
});
test('tin nhãn có sẵn của bộ nhận diện khi đủ chắc', () => {
  const h = { ...hand(FIST), label: 'Victory', score: 0.8 }; assert.equal(match('v', [h], 1), 1);
  assert.equal(match('v', [{ ...h, score: 0.3 }], 1), 0);
});
test('không có tay hoặc khung hình dẹt không gây lỗi', () => {
  assert.equal(match('v', [], 1), 0); assert.equal(match('heart', [], 1.33), 0);
  const a = 4 / 3, h = hand(V); h.lm = h.lm.map(p => ({ ...p, x: p.x / a })); assert.equal(match('v', [h], a), 1);
});
test('phải giữ cử chỉ một lúc, chớp qua không tính', () => {
  const h = new Hold(0.35); let hit = false; for (let i = 0; i < 2; i++) hit = h.add(1, 0.1) || hit; assert.equal(hit, false);
  h.add(0, 0.3); assert.equal(h.value, 0);
  let t = 0; while (!h.add(1, 0.05)) t += 0.05; assert.ok(t > 0.2 && t < 0.4);
  h.reset(); t = 0; while (!h.add(0.35, 0.05)) t += 0.05; assert.ok(t > 0.8 && t < 1.2, 'một tay mất khoảng 1 giây');
});

test('đổi tọa độ camera ra màn hình: soi gương và cắt kín khung', () => {
  const m = coverMap(640, 480, 390, 780); assert.deepEqual(m(0.5, 0.5).map(Math.round), [195, 390, 0]);
  assert.ok(m(0.4, 0.5)[0] > 195, 'bên trái ảnh hiện ở bên phải màn hình'); assert.ok(Math.abs(m(0.5, 0)[1]) < 1e-6);
});
const face = (dx = 0, roll = 0) => { // trán, cằm, hai bên mặt trong ảnh 640x480
  const c = [320 + dx, 240], r = (x, y) => [(c[0] + x * Math.cos(roll) - y * Math.sin(roll)) / 640, (c[1] + x * Math.sin(roll) + y * Math.cos(roll)) / 480];
  const q = (x, y) => { const [a, b] = r(x, y); return { x: a, y: b, z: 0 }; }; return { top: q(0, -80), chin: q(0, 80), a: q(-60, 0), b: q(60, 0) };
};
test('vương miện nằm trên trán và to theo mặt', () => {
  const m = coverMap(640, 480, 640, 480), p = crownPose(face(), m);
  assert.ok(Math.abs(p.x - 320) < 1); assert.ok(p.y < 160, `y=${p.y}`); assert.ok(p.y > 80); assert.ok(p.scale > 55 && p.scale < 95);
  assert.ok(p.ex[0] > 0.99 && p.ey[1] > 0.99 && p.ez[2] > 0.99, 'nhìn thẳng thì không xoay');
});
test('mặt lệch và nghiêng thì vương miện theo, đã soi gương', () => {
  const m = coverMap(640, 480, 640, 480); assert.ok(crownPose(face(100), m).x < 230);
  const p = crownPose(face(0, 0.4), m); assert.ok(p.x < 310, 'nghiêng về bên nào thì đỉnh lệch bên đó'); assert.ok(Math.abs(Math.atan2(p.ex[1], p.ex[0]) + 0.4) < 0.01);
});
test('một ngón cái là đủ', () => { assert.equal(match('thumb', [hand(THUMB)], 1), 1); assert.equal(match('thumb', [hand(FIST)], 1), 0); assert.equal(match('thumb', [hand(OPEN)], 1), 0); });
