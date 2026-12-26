import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { encodeMail, decodeMail, unlocked, limits } from '../js/keepsakes.js';
import { Music, SONGS } from '../js/music.js';
import { THU, SAO_GIAY, NHAC } from '../noi-dung.js';

test('Liên kết chỉ chứa fragment base64url, bảo toàn dấu, emoji và xuống dòng', () => {
  const to = 'Bạn 💕', message = 'Chúc bạn an lành!\n🎄 <b>Thương</b> #&?%', from = 'Người gửi';
  const hash = encodeMail(to, message, from);
  assert.match(hash, /^#thu=[A-Za-z0-9_-]+$/);
  assert.deepEqual(decodeMail(hash), { to, message, from });
  const url = new URL(hash, 'https://example.com/thu/');
  assert.equal(url.pathname + url.search, '/thu/');
});

test('Cho phép 300 ký tự, từ chối thư trống, hỏng, quá dài hoặc sai cấu trúc', () => {
  assert.equal(decodeMail(encodeMail('A', '💛'.repeat(300), 'B')).message, '💛'.repeat(300));
  assert.equal(encodeMail('A', 'x'.repeat(301), 'B'), null);
  assert.equal(encodeMail('A', ' ', 'B'), null);
  for (const hash of ['', '#thu=', '#thu=!@', '#thu=AB', '#thu=_w', '#thu=' + 'a'.repeat(5000),
    '#thu=' + btoa('[1,2,3]'), '#thu=' + btoa('{}'), '#thu=' + btoa('["A","' + 'x'.repeat(301) + '","B"]')]) {
    assert.equal(decodeMail(hash), null);
  }
});

test('Hũ mở theo ngày địa phương từ 24/12/2026 tới 01/01/2027', () => {
  assert.equal(unlocked(new Date(2026, 11, 23, 23, 59, 59)), 0);
  assert.equal(SAO_GIAY.length, 9);
  for (let i=0; i<9; i++) {
    assert.equal(unlocked(new Date(2026, 11, 24+i)), i+1);
    assert.equal(unlocked(new Date(2026, 11, 24+i, 23, 59)), i+1);
  }
  assert.equal(unlocked(new Date(2028, 0, 1)), 9);
});

test('Sáu lá thư có tên và bốn dòng thơ lục bát riêng', () => {
  assert.equal(new Set(THU.map(l => l.mood)).size, 6);
  assert.equal(new Set(THU.map(l => l.poem)).size, 6);
  for (const l of THU) {
    assert.equal(l.text.split('{tên}').length, 2);
    assert.deepEqual(l.poem.split('\n').map(line => line.trim().split(/\s+/).length), [6, 8, 6, 8], l.mood);
  }
});

test('Lửa sáng vào điệp khúc, đọc thư chỉ giảm âm lượng và giữ chế độ tắt tiếng', () => {
  const music = new Music(NHAC);
  const starts = [], fades = [];
  music.load = opts => starts.push(opts);
  music.fade = volume => fades.push(volume);
  music.byFire({ restart: true });
  assert.equal(starts.length, 0);
  music.i = NHAC.findIndex(t => t.tep === 'tu-choi:silent');
  music.playing = true;
  music.toggle();
  music.byFire({ restart: true });
  assert.equal(music.list[music.i].tep, 'tu-choi:jingle');
  assert.equal(starts[0].beat, SONGS.jingle.chorus);
  music.byFire({ reading: true });
  assert.equal(starts.length, 1);
  assert.ok(fades[0] > 0 && fades[0] < starts[0].volume);
  assert.ok(music.muted);
});

test('Đang phát bài mp3 người xem chọn thì lò sưởi giữ bài đó, chỉ vặn nhỏ khi đọc thư', () => {
  const music = new Music(NHAC), starts = [];
  music.load = opts => starts.push(opts);
  music.i = NHAC.findIndex(t => !t.tep.startsWith('tu-choi:')); music.playing = true;
  const a = music.audio[NHAC[music.i].tep] = { volume: 0.6 };
  music.byFire({ reading: true });
  assert.equal(starts.length, 0);
  assert.equal(a.volume, 0.3);
  music.byFire({ restart: true });
  assert.equal(a.volume, 0.6);
  assert.equal(music.list[music.i].tep.startsWith('tu-choi:'), false);
});

test('ô viết thư và máy chủ cùng cho phép lời chúc 1000 ký tự', () => {
  const d = new URL('../supabase/migrations/', import.meta.url), sql = readdirSync(d).sort().map(f => readFileSync(new URL(f, d), 'utf8')).join('\n');
  assert.equal(limits.message, 1000);
  assert.equal(+[...sql.matchAll(/char_length\(message\) between 1 and (\d+)/g)].at(-1)[1], limits.message);
});
