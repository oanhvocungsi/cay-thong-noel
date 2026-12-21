import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { extname, resolve } from 'node:path';
import { execFile } from 'node:child_process';

const root = fileURLToPath(new URL('.', import.meta.url));
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.css': 'text/css', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.wasm': 'application/wasm',
  '.png': 'image/png', '.webp': 'image/webp', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg', '.task': 'application/octet-stream'
};

const server = createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname).slice(1) || 'index.html';
    if (!/^(index\.html|style\.css|world\.css|story\.css|noi-dung\.js|(?:media|fonts|vendor|js|tro-choi)\/[\w./-]+)$/.test(path) || path.includes('..')) throw Error();
    const file = resolve(root, path);
    const { size } = await stat(file);
    const type = types[extname(file)];
    if (!type || !file.startsWith(root)) throw Error();
    const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range);
    const start = range ? Number(range[1]) : 0;
    const end = range?.[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    if (start > end) return res.writeHead(416, { 'Content-Range': 'bytes */' + size }).end();
    if (range) res.setHeader('Content-Range', `bytes ${start}-${end}/${size}`);
    res.writeHead(range ? 206 : 200, {
      'Content-Type': type, 'Content-Length': end - start + 1, 'Accept-Ranges': 'bytes',
      'Cache-Control': /^(fonts|vendor|media)\//.test(path) ? 'max-age=3600' : 'no-store'
    });
    if (req.method === 'HEAD') return res.end();
    const stream = createReadStream(file, { start, end });
    stream.on('error', () => res.destroy()).pipe(res);
    res.on('close', () => stream.destroy());
  } catch {
    res.writeHead(404).end();
  }
});
let port = Number(process.env.PORT || 4187);
server.on('error', err => {
  if (err.code === 'EADDRINUSE' && !process.env.PORT && port < 4210) server.listen(++port, '127.0.0.1');
  else throw err;
});
server.on('listening', () => {
  const url = 'http://127.0.0.1:' + port + '/';
  console.log(url);
  if (process.argv.includes('--open') && process.platform === 'win32') execFile('rundll32.exe', ['url.dll,FileProtocolHandler', url]);
});
server.listen(port, '127.0.0.1');
