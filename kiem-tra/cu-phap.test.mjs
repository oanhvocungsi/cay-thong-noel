// Mọi file js phải đúng cú pháp và mọi import phải trỏ tới file, tên có thật. Lỗi loại này làm cả web không mở được mà các bài thử khác không thấy
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = join(import.meta.dirname, '..'), files = ['noi-dung.js', ...['js', 'js/tro'].flatMap(d => readdirSync(join(root, d)).filter(f => f.endsWith('.js')).map(f => `${d}/${f}`))];
const read = f => readFileSync(join(root, f), 'utf8');
test('cú pháp từng file', async () => {
  const todo = [...files], bad = [], check = f => new Promise(ok => { const p = execFile(process.execPath, ['--input-type=module', '--check'], e => { if (e) bad.push(`${f}: ${e.message.split('\n').find(l => /Error/.test(l)) || ''}`); ok(); }); p.stdin.end(read(f)); });
  await Promise.all(Array.from({ length: 6 }, async () => { while (todo.length) await check(todo.pop()); })); assert.deepEqual(bad, []);
});
test('import đúng file, đúng tên', () => {
  const bad = [];
  for (const f of files) for (const [, names, from] of read(f).matchAll(/import\s*\{([^}]+)\}\s*from\s*'(\.[^']+)'/g)) {
    const target = join(root, dirname(f), from); if (!existsSync(target)) { bad.push(`${f} -> ${from}`); continue; } if (target.includes('vendor')) continue; const src = readFileSync(target, 'utf8');
    for (const n of names.split(',').map(s => s.trim().split(/\s+as\s+/)[0]).filter(Boolean)) if (!new RegExp(`export\\s+(?:async\\s+)?(?:const|let|function\\*?|class)\\s+${n}\\b|export\\s*\\{[^}]*\\b${n}\\b[^}]*\\}|export\\s+const\\s[^;]*\\b${n}\\s*=`).test(src)) bad.push(`${f}: ${n} không có trong ${from}`);
  }
  assert.deepEqual(bad, []);
});
test('không dùng kiểu viết mà iPhone, Safari cũ không hiểu', () => {
  const cam = [[/\(\?<[!=]/, '(?<! hoặc (?<= : iOS dưới 16.4 đứng cả trang'], [/\.(toSorted|toReversed|toSpliced|with)\(|Object\.groupBy|Promise\.withResolvers/, 'hàm quá mới'], [/(?<!\? )requestIdleCallback\(/, 'requestIdleCallback: Safari không có']], bad = [];
  for (const f of files) read(f).split('\n').forEach((l, i) => { for (const [r, vi] of cam) if (r.test(l.replace(/\/\/ không dùng.*/, '')) && !/window\.requestIdleCallback \?/.test(l)) bad.push(`${f}:${i + 1} ${vi}`); }); for (const f of readdirSync(join(root, 'vendor/three')).filter(f => f.endsWith('.js'))) if (/static ?\{|\(\?<[!=]/.test(read('vendor/three/' + f))) bad.push(`${f}: khối static{} hoặc (?<!`);
  assert.deepEqual(bad, []);
});
