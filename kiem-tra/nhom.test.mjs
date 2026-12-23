import test from 'node:test';
import assert from 'node:assert/strict';
import { joinNames, splitNames, checkName } from '../js/names.js';
import { People } from '../js/people.js';
import { nearChin } from '../js/gestures.js';
import { Tracker, tiles } from '../js/tracker.js';
import { goiNhom, greet } from '../js/loi.js';

// Vài file chạm tới trang web ngay lúc nạp, nên dựng một trang giả rồi mới nạp
const nap = async f => { const any = new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => 0 : any, apply: () => any, set: () => true }), G = { document: { createElement: () => any, querySelector: () => any }, window: any, requestIdleCallback() {}, matchMedia: () => any, addEventListener() {}, location: {} }; for (const k in G) globalThis[k] = G[k]; try { return await import(f); } finally { for (const k in G) delete globalThis[k]; } };
test('tên nhóm ghép rồi tách ra đúng như cũ, tên một người giữ nguyên', () => {
  for (const l of [['Bảo An'], ['Nam', 'Linh'], ['Nam', 'Bảo Linh', 'Huy']]) assert.deepEqual(splitNames(joinNames(l)), l);
  assert.equal(joinNames(['Nam', 'Linh', 'Huy']), 'Nam, Linh và Huy');
});
test('chơi nhóm mỗi tên tối đa 8 chữ cái, một ô không ghi hai người', () => {
  assert.equal(checkName('Bảo Trân', 8), ''); assert.match(checkName('Thanh Phương', 8), /Tối đa 8/); assert.equal(checkName('Thanh Phương'), ''); assert.match(checkName('Nam và Huy'), /một người/);
});

test('thư gọi cả nhóm là mấy bạn, chơi một mình thì giữ nguyên', () => {
  const s = 'Bạn đã giỏi rồi, cảm ơn bạn. Bạn bè thương bạn.'; assert.equal(goiNhom(s, 'Nam'), s);
  assert.equal(goiNhom('Bạn đã giỏi rồi, cảm ơn bạn.', 'Nam và Linh'), 'Mấy bạn đã giỏi rồi, cảm ơn mấy bạn.'); assert.match(greet(8, 'Nam và Linh').text, /^Chúc mấy bạn Nam và Linh có/);
});
test('mã cây: chơi nhóm có mã chung riêng của nhóm, không đè mã cá nhân đã có trên máy', async () => {
  const kho = new Map(); globalThis.localStorage = { getItem: k => kho.get(k) ?? null, setItem: (k, v) => kho.set(k, v) }; const { treeOf, setMyTree, myTree } = await import('../js/cloud.js');
  assert.equal(treeOf('Nam'), null); setMyTree({ ma: 'nam', chu: 'a', ten: 'Nam' }); assert.equal(treeOf('Nam').ma, 'nam'); assert.equal(treeOf('Nam Mới').ma, 'nam', 'máy cá nhân vẫn khóa mã cũ như trước');
  assert.equal(treeOf('Nam và Linh'), null); setMyTree({ ma: 'namlinh', chu: 'b', ten: 'Nam và Linh' }); assert.equal(myTree().ma, 'namlinh'); assert.equal(treeOf('Nam và Linh').ma, 'namlinh'); assert.equal(treeOf('Huy và Linh'), null);
  assert.equal(treeOf('Nam').ma, 'nam', 'về chơi một mình thì mã cá nhân còn nguyên'); delete globalThis.localStorage;
});
const face = (x, w = 0.06) => ({ top: { x, y: 0.3, z: 0 }, chin: { x, y: 0.3 + w * 2.5, z: 0 }, a: { x: x - w, y: 0.42, z: 0 }, b: { x: x + w, y: 0.42, z: 0 }, lip: { x, y: 0.48, z: 0 }, low: { x, y: 0.5, z: 0 }, smile: 0 });
const map = (x, y, z = 0) => [(1 - x) * 640, y * 480, -z * 640];
const run = (P, list, from, to) => { for (let t = from; t < to - 1e-9; t += 0.1) P.push(list(t), map, t); };
test('điểm danh: đủ số người thì nhận nhanh, tên xếp theo chỗ đứng từ trái sang trên màn hình', () => {
  const P = new People(); P.clear(3); run(P, () => [face(0.5), face(0.8), face(0.2)], 0, 1.5);
  assert.equal(P.count(1.4), 3); P.seat(); // ảnh camera lật gương: x lớn là bên trái màn hình
  assert.deepEqual([...P.list].sort((a, b) => a.pose.x - b.pose.x).map(p => p.seat), [0, 1, 2]);
});
test('người chen ngang phải đứng yên 2 giây mới được đội mũ, lướt qua thì không', () => {
  const P = new People(); P.clear(1); run(P, () => [face(0.3)], 0, 1);
  run(P, () => [face(0.3), face(0.7)], 1, 2.5); assert.equal(P.count(2.4), 1); run(P, () => [face(0.3), face(0.7)], 2.5, 3.4); assert.equal(P.count(3.3), 2);
});
test('khuất mặt một lúc rồi quay lại vẫn đúng tên cũ', () => {
  const P = new People(); P.clear(2); run(P, () => [face(0.7), face(0.3)], 0, 1.5); P.seat(); const seatAt = x => P.list.find(p => Math.abs(p.pose.x - (1 - x) * 640) < 40)?.seat, was = seatAt(0.3);
  run(P, () => [face(0.7)], 1.5, 4); assert.equal(P.list.length, 1); run(P, () => [face(0.7), face(0.32)], 4, 6.5); assert.equal(seatAt(0.32), was);
});
test('bàn tay của ai người đó dùng, tay ở quá xa thì không tính', () => {
  const P = new People(); P.clear(2); run(P, () => [face(0.75), face(0.25)], 0, 1.5); assert.equal(P.owner(160, 300), -1, 'chưa điểm danh'); P.seat();
  const [trai, phai] = [0, 1].map(i => P.at(i).pose); assert.ok(trai.x < phai.x); assert.equal(P.owner(trai.x + 50, trai.chin + 40), 0); assert.equal(P.owner(phai.x - 50, phai.chin + 40), 1); assert.equal(P.owner(phai.x, phai.chin + phai.scale * 12), -1);
});
test('số người xem tăng vọt rồi chậm lại, không bao giờ giảm', async () => {
  const { nguoiXem, soGon, xuongDong } = await nap('../js/len-song.js'); let cu = -1; for (let t = 0; t < 40; t += 0.25) { const n = nguoiXem(t); assert.ok(n >= cu); cu = n; }
  assert.ok(nguoiXem(2) < 1500 && nguoiXem(8) > 5000 && nguoiXem(14) > 20000); assert.equal(soGon(950.4), '950'); assert.equal(soGon(25120), '25.120');
  assert.deepEqual(xuongDong({ measureText: s => ({ width: s.length }) }, 'một hai ba bốn', 7), ['một hai', 'ba bốn']);
});
test('phụ kiện, nền và câu bình luận: mã không trùng, món nào cũng có tên, câu nào cũng có chữ', async () => {
  const { PHU_KIEN } = await nap('../js/phu-kien.js'), { LEN_SONG: L } = await import('../noi-dung.js'); assert.ok(PHU_KIEN.length >= 7); assert.equal(new Set(PHU_KIEN.map(m => m.id)).size, PHU_KIEN.length); for (const m of PHU_KIEN) assert.ok(m.ten && m.o.length === 4 && m.ve);
  assert.ok(L.nguoi.length > 12 && L.binhLuan.length > 25); for (const s of [...L.binhLuan, ...L.khen, ...Object.values(L.phanUng)]) assert.ok(s.trim() && [...s].length < 60, s);
});
test('soi một nửa khung hình thì người ở nửa kia không bị coi là đã đi', () => {
  const P = new People(); P.clear(2); let n = 0;
  for (let t = 0; t < 2; t += 0.1) P.push(++n % 2 ? [face(0.2)] : [face(0.8)], map, t, n % 2 ? { x: 0, y: 0, w: 0.55, h: 1 } : { x: 0.45, y: 0, w: 0.55, h: 1 });
  assert.equal(P.count(1.9), 2);
});
test('chưa thấy đủ người thì soi thêm từng phần phóng to, đủ rồi thì thôi', () => {
  assert.equal(tiles(true, 0.4).length, 1); const l = [...tiles(false, 0.4), ...tiles(false, 0.9, 0.6)]; assert.ok(l.length > 5); for (const v of l) assert.ok(v.x >= 0 && v.y >= 0 && v.x + v.w <= 1 + 1e-9 && v.y + v.h <= 1 + 1e-9);
  const T = new Tracker(); let got; T.onFace = (f, v) => { got = [f, v]; }; T.done({ what: 'face', faces: [{ top: { x: 0.5, y: 0.5, z: 0.2 }, smile: 0.7 }], ms: 1, view: { x: 0.4, y: 0.2, w: 0.5, h: 0.5 } });
  assert.deepEqual(got[0][0].top, { x: 0.65, y: 0.45, z: 0.1 }); assert.equal(got[0][0].smile, 0.7);
});
test('vuốt cằm: người nào trong nhóm làm cũng được', () => {
  const at = (x, y) => [{ lm: Array.from({ length: 21 }, () => ({ x, y, z: 0 })) }], F = [face(0.2), face(0.7)];
  assert.ok(F.some(f => nearChin(at(0.7, f.chin.y), f, 1.33))); assert.ok(!F.some(f => nearChin(at(0.45, 0.9), f, 1.33)));
});
test('video mở đầu: đứng quá 6 giây thì đi tiếp, đang chạy hoặc vừa quay lại trang thì không', async () => {
  const { Intro } = await nap('../js/intro.js');
  const movie = { currentTime: 0 }, I = Object.assign(Object.create(Intro.prototype), { movie });
  for (let t = 0; t < 9000; t += 100) { movie.currentTime = t; assert.equal(I.stalled(t), false); }
  let at = 0; for (let t = 9000; t < 17000 && !at; t += 100) if (I.stalled(t)) at = t; assert.ok(at > 14900 && at < 15300, String(at));
  assert.equal(I.stalled(60000), false);
});

test('túi mù: túi đầu không có quỷ, kẹo mỗi túi từ 1 tới 30 nên máy chủ luôn nhận', async () => {
  const { trongTui } = await nap('../js/tro/tui-mu.js'); let quy = 0; for (let i = 0; i < 4000; i++) { const a = trongTui(0), b = trongTui(6); assert.ok(!a.quy && a.keo >= 1 && a.keo <= 30); if (b.quy) { quy++; assert.equal(b.keo, 0); } else assert.ok(b.keo >= 1 && b.keo <= 30); }
  assert.ok(Math.abs(quy / 4000 - 0.55) < 0.05);
});
