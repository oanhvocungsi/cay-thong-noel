import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.document = { createElement: () => ({}) }; // snowfolk.js tạo sẵn một canvas lúc nạp
const { sanTuyet, NHIEU } = await import('../js/san-tuyet.js');

test('sân tuyết: số liệu luôn hợp lệ và không tràn bộ đệm, cả màn ngang lẫn dọc', () => {
  for (const edge of [0.46, 0.56, 1, 1.95, 2.4]) for (let t = -1; t < 60; t += 0.03) {
    const { xa, gan } = sanTuyet(t, edge, 0.95, false), L = [...xa, ...gan];
    assert.ok(L.length <= NHIEU, `${L.length} hình ở giây ${t}`);
    for (const q of L) for (const v of [q.x, q.y, q.sz, q.ang, q.ratio, q.px, q.py, q.a, ...q.uv, ...q.col]) assert.ok(Number.isFinite(v));
  }
  assert.equal(sanTuyet(-0.1, 1, 1, false).gan.length, 0); // chưa có sao thì chưa ai ra sân
});

test('máy bật giảm chuyển động: mọi người đứng yên', () => {
  assert.deepEqual(sanTuyet(1, 1.9, 0.95, true), sanTuyet(9, 1.9, 0.95, true));
});
