// Màn dọa dùng nhiều tên lớp ngắn (hoi, bac, lua, out...). Luật viết trống ở file css khác mà trùng tên là làm hỏng màn dọa, như lần dấu "?" của ngôi nhà
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
test('css của màn sau không đụng tên lớp của màn dọa', () => {
  const js = read('js/opening.js'), html = read('index.html'), box = html.slice(html.indexOf('<div id="opening"'), html.indexOf('<form id="form"')), names = new Set();
  for (const [, s] of (js + box).matchAll(/class(?:Name)?\s*=\s*(?:"([^"]*)")/g)) s?.split(/\s+/).forEach(n => names.add(n));
  for (const [line] of js.matchAll(/(?:className|classList)[^;\n]*/g)) for (const [, s] of line.matchAll(/'([\w -]+)'/g)) s.split(/\s+/).forEach(n => names.add(n));
  names.delete('quiet'); names.delete('');
  assert.ok(names.has('hoi') && names.has('eye-vid') && names.has('bac'));
  for (const f of ['world.css', 'story.css']) for (const [, sel] of read(f).replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(?:^|[}\s])([^{}@;]+)\{/g)) for (const one of sel.split(',')) { const m = /^\s*\.([\w-]+)(?:::?[\w-]+)?\s*$/.exec(one); if (m) assert.ok(!names.has(m[1]), `${f}: .${m[1]} trùng tên lớp của màn dọa`); }
});
