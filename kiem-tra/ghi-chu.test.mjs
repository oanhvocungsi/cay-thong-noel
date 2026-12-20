import { test } from 'node:test';
import assert from 'node:assert/strict';
import { notesFor } from '../js/notes.js';
import { GHI_CHU as N } from '../noi-dung.js';

test('Không trêu trò chưa chơi hoặc kết quả bỏ trống', () => {
  assert.deepEqual(notesFor({ chua: 2 }), [N[8]]);
  assert.deepEqual(notesFor({ nut: null, lyBach: 'ly', chung: true, quy: true }), [N[8]]);
});

test('Đúng ưu tiên, cao nhất ba note, số 0 vẫn là lần bấm nút', () => {
  assert.deepEqual(notesFor({ tui: { mat: 20 }, lyBach: 'nguyen', nut: 0, quy: false, chung: false, chua: 3 }), [N[0], N[1], N[3]]);
  assert.deepEqual(notesFor({ lyBach: 'do', quy: false, chung: false }), [N[2], N[4], N[5]]);
});

test('Từ chối ba lần, giữ đúng số kẹo', () => {
  assert.deepEqual(notesFor({ chua: 3, tui: { keo: 14 } }), [N[6], '🍬 Ôm 14 viên kẹo mà không chia ai. Ghi sổ rồi nha!']);
});
