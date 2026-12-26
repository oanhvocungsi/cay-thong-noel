// Màn đếm ngược: mốc giờ, cách tách số giây, và không được lộ mã mở sớm trong mã nguồn
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const read = f => readFileSync(join(import.meta.dirname, '..', f), 'utf8'), html = read('index.html'), js = read('js/cong.js');
test('mốc mở là 0 giờ 25/12/2026 giờ Việt Nam', () => {
  const moc = /window\.__mo = Date\.UTC\(([\d, ]+)\)/.exec(html)[1].split(',').map(Number);
  assert.equal(Date.UTC(...moc), Date.parse('2026-12-25T00:00:00+07:00'));
});
test('tách ngày giờ phút giây', () => {
  const tach = new Function(`return ${/export const tach = ([^;]+);/.exec(js)[1]}`)();
  assert.deepEqual(tach(86400 + 7200 + 180 + 4), { ngay: 1, gio: 2, phut: 3, giay: 4 });
  assert.deepEqual(tach(86399), { ngay: 0, gio: 23, phut: 59, giay: 59 });
});
test('chỉ cổng được gọi main.js, và chỉ giữ dấu băm của mã', () => {
  assert.doesNotMatch(html, /<script[^>]+main\.js/);
  assert.match(js, /const BAM = '[0-9a-f]{64}'/);
  assert.doesNotMatch(js.replace(/'[0-9a-f]{64}'/, ''), /\b\d{6}\b(?<!250000)/);
});
test('quên người chơi cũ đúng một lần, không đụng dữ liệu trang khác', () => {
  const doan = /\(function \(\) \{ var LAN[\s\S]*?\}\)\(\);/.exec(html)[0], kho = { 'mo-som': '1', 'hanh-trinh:ten': 'An', 'trang-khac': 'x' }, xoa = [];
  const L = Object.defineProperties(kho, { getItem: { value: k => kho[k] ?? null }, setItem: { value: (k, v) => { kho[k] = v; } }, removeItem: { value: k => { delete kho[k]; } } });
  const chay = () => new Function('localStorage', 'window', 'indexedDB', doan)(L, { indexedDB: 1 }, { deleteDatabase: n => xoa.push(n) });
  chay(); assert.deepEqual({ ...kho }, { 'trang-khac': 'x', 'lan-choi': '2' });
  kho['hanh-trinh:ten'] = 'Bình'; chay(); assert.equal(kho['hanh-trinh:ten'], 'Bình'); assert.deepEqual(xoa, ['hanh-trinh']);
});
test('đã chơi rồi thì giấu màn dọa ngay, người mới và ?dau thì không', () => {
  const doan = /\(function \(\) \{ try \{ var L = localStorage; if \(\(L[\s\S]*?\}\)\(\);/.exec(html)[0];
  const cu = (kho, search = '') => { let c = ''; new Function('localStorage', 'location', 'document', doan)({ getItem: k => kho[k] ?? null }, { search }, { documentElement: { classList: { add: x => { c = x; } } } }); return c; };
  assert.equal(cu({}), ''); assert.equal(cu({ 'hanh-trinh:ten': 'An' }), 'cu'); assert.equal(cu({ 'hanh-trinh:cay-toi': '{}' }), 'cu'); assert.equal(cu({ 'hanh-trinh:ten': 'An' }, '?dau'), '');
});
