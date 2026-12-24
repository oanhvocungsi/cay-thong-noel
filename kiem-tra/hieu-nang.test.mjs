import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pixelRatio, Quality } from '../js/quality.js';
import { Tracker } from '../js/tracker.js';

function run(q, fps, seconds) {
  let changes = 0;
  for (let n = 0; n < fps * seconds; n++) if (q.sample(1 / fps)) changes++;
  return changes;
}

test('Độ nét tuân theo màn hình và ngân sách điểm ảnh, cả ở 4K', () => {
  assert.equal(pixelRatio(375, 812, 3), 2);
  assert.equal(pixelRatio(800, 600, 1), 1);
  assert.equal(pixelRatio(390, 844, 3, 1), 1.5);
  for (const [w, h] of [[3840, 2160], [900, 1440], [5120, 1440]]) {
    for (const [i, max] of [1.2e6, 2e6, 3.2e6].entries()) {
      const d = pixelRatio(w, h, 3, i);
      assert.ok(w * h * d ** 2 <= max + 1e-6);
      assert.ok(Math.max(w, h) * d <= 4096);
    }
  }
});

test('Số chi tiết đổi theo mức hiện tại, không tắt hẳn hiệu ứng', () => {
  const q = new Quality();
  assert.equal(q.count(80), 80);
  run(q, 20, 1);
  assert.equal(q.count(80), 70);
  run(q, 20, 1);
  assert.equal(q.count(80), 60);
  assert.equal(q.count(1), 1);
  assert.equal(q.count(0), 0);
  run(q, 60, 8);
  assert.equal(q.count(80), 70);
});

test('Khởi động nhẹ trên máy ít RAM hoặc ít luồng xử lý', () => {
  assert.equal(new Quality({ deviceMemory: 4 }).level, 1);
  assert.equal(new Quality({ hardwareConcurrency: 2 }).level, 1);
  assert.equal(new Quality().level, 2);
});

test('Bỏ qua thời gian ẩn trang, không hạ chất lượng chỉ vì một giây hơi chậm', () => {
  const q = new Quality();
  for (const gap of [0, 5, 30, -1, Infinity, NaN]) assert.equal(q.sample(gap), false);
  assert.equal(run(q, 40, 1), 0);
  assert.equal(run(q, 60, 2), 0);
  assert.equal(q.level, 2);
});

test('Hạ từng nấc khi chậm kéo dài, chỉ tăng lại khi FPS cao ổn định', () => {
  const q = new Quality();
  assert.equal(run(q, 40, 2), 1);
  assert.equal(q.level, 1);
  assert.equal(run(q, 20, 1), 1);
  assert.equal(q.level, 0);
  assert.equal(run(q, 20, 3), 0);
  assert.equal(run(q, 60, 7), 0);
  assert.equal(run(q, 60, 1), 1);
  assert.equal(run(q, 52, 10), 0);
  assert.equal(q.level, 1);
  assert.equal(run(q, 60, 9), 1);
  assert.equal(q.level, 2);
});

test('Đổi cảnh xóa thống kê cũ và giữ mức đồ họa hiện tại', () => {
  const q = new Quality();
  run(q, 20, 1);
  run(q, 60, 6);
  q.reset();
  assert.equal(q.fps, 0);
  assert.equal(run(q, 60, 3), 0);
  assert.equal(q.level, 1);
});

test('Không nhận diện hai lần trên một khung video, vẫn nhận luồng mới', async () => {
  const q = new Tracker();
  q.ready.face = true;
  q.run = () => ({ faces: [], ms: 10 });
  let frame = 1, count = 0;
  const video = { readyState: 2, videoWidth: 640, srcObject: {}, getVideoPlaybackQuality: () => ({ totalVideoFrames: frame }) };
  q.onFace = () => count++;
  assert.equal(await q.send('face', video), true);
  q.sentAt.face -= 100;
  assert.equal(await q.send('face', video), false);
  frame++;
  assert.equal(await q.send('face', video), true);
  q.sentAt.face -= 100;
  video.srcObject = {};
  assert.equal(await q.send('face', video), true);
  assert.equal(count, 3);
});

test('mặt đang bận thì tay vẫn được gửi, vì hai luồng riêng', () => {
  const q = new Tracker(), video = { readyState: 2, videoWidth: 640, srcObject: {}, currentTime: 1 };
  q.w = {}; q.ready = { face: true, hand: true }; q.busy.face = true;
  assert.equal(q.canSend('face', video), false);
  assert.equal(q.canSend('hand', video), true);
  q.done({ what: 'face', faces: [], ms: 1 });
  assert.equal(q.canSend('face', video), true);
});

test('Chế độ nhẹ chỉ dành cho máy yếu', async () => {
  const { mayYeu } = await import('../js/nhe.js'), ip = v => ({ userAgent: `Mozilla/5.0 (iPhone; CPU iPhone OS ${v} like Mac OS X) AppleWebKit/605.1.15`, hardwareConcurrency: 2 });
  assert.ok(mayYeu(ip('15_8'), 667), 'iPhone 7'); assert.ok(mayYeu(ip('16_7'), 667), 'iPhone 8');
  assert.ok(!mayYeu(ip('16_5'), 844), 'iPhone 12 chưa cập nhật'); assert.ok(!mayYeu(ip('18_1'), 667), 'iPhone SE đời mới'); assert.ok(!mayYeu(ip('26_0'), 874));
  assert.ok(mayYeu({ deviceMemory: 2, hardwareConcurrency: 8 }), 'Android 2 GB'); assert.ok(mayYeu({ deviceMemory: 4, hardwareConcurrency: 4 }));
  assert.ok(!mayYeu({ deviceMemory: 4, hardwareConcurrency: 8 }), 'Android tầm trung'); assert.ok(!mayYeu({ deviceMemory: 8, hardwareConcurrency: 12 }), 'laptop'); assert.ok(!mayYeu({ hardwareConcurrency: 8 }), 'Mac');
});

test('Máy yếu: tay vẫn tới lượt dù nhận tay nặng hơn nhận mặt', () => {
  const src = readFileSync(new URL('../js/tracker.js', import.meta.url), 'utf8').replace(/import \{ NHE \}.*/, 'const NHE = true;').replace('export const tiles', 'const tiles').replace('export class', 'class').replaceAll('import.meta.url', "''");
  let gio = 0; const T = new Function('performance', src + ';return Tracker;')({ now: () => gio }), k = new T(), dem = { face: 0, hand: 0 }, ms = { face: 200, hand: 350 };
  k.ready = { face: true, hand: true }; const video = { readyState: 4, videoWidth: 640, srcObject: 1, get currentTime() { return gio; } };
  for (let turn = 0; gio < 20000; gio += 16) if (k.canSend('face', video)) { const what = ++turn % 4 ? 'hand' : 'face'; if (!k.canSend(what, video)) continue; k.sentAt[what] = gio; gio += ms[what]; k.done({ what, faces: [], hands: [], ms: ms[what] }); dem[what]++; }
  assert.ok(dem.hand >= 10 && dem.face >= 3, JSON.stringify(dem));
});
