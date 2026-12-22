// Sau dây ảnh: mọi tấm ảnh trong hành trình hiện ra, rồi bay lên treo thành cây thông ấm áp, sao trên ngọn rơi hai dải sáng thành tên.
// Kéo để xoay, chạm vào ảnh để xem to, rung cây, đổi màu đèn, bật tắt ruy băng, quay lại được thành video dọc. Mọi thứ chạy trên máy người xem, không gửi ảnh đi đâu
import { CAY_ANH as C } from '../noi-dung.js';
import { el, button } from './story.js';
import { quality } from './quality.js';
import { cl, eio } from './shapes.js';
import { vungMat } from './photo.js';
import { drawGift } from './gifts.js';
import { NHIEU, sanTuyet, tamSan } from './san-tuyet.js';

const TAU = Math.PI * 2;
// Mốc thời gian (giây): ảnh rời hàng bay lên cây, sao sáng, tên hiện, hết đoạn phim
const AT = { fly: 2.4, star: 5.3, name: 6, end: 11.6 };
const KIEU = ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'];
// Bộ màu đèn: bốn màu bóng, màu ruy băng, màu vòng sáng dưới gốc. Bộ đầu là vàng ấm
const MAU = [
  { bong: [[1, .80, .42], [1, .70, .32], [1, .90, .66], [1, .52, .34]], bang: [.93, .62, .20], vong: [1, .74, .36] },
  { bong: [[1, .42, .42], [.45, .92, .55], [1, .82, .36], [.45, .74, 1]], bang: [.82, .13, .18], vong: [1, .62, .40] },
  { bong: [[1, .62, .76], [1, .80, .86], [1, .46, .62], [1, .88, .62]], bang: [.93, .45, .58], vong: [1, .60, .70] },
  { bong: [[.72, .90, 1], [1, 1, 1], [.55, .80, 1], [1, .90, .70]], bang: [.80, .88, .96], vong: [.70, .86, 1] }
];
const R = h => 0.40 * Math.pow(1 - h, 0.95) + 0.014, Y = h => -0.50 + 1.22 * h; // bán kính tán và độ cao, h từ 0 (gốc) tới 1 (ngọn)
const TOP = 0.775; // tâm ngôi sao
const ICON = { mau: '<circle cx="12" cy="8.500" r="4.500"/><circle cx="8" cy="15" r="4.500"/><circle cx="16" cy="15" r="4.500"/>', rung: '<path d="M12 4l5 7h-3l4 6H6l4-6H7zM12 17v3M3 9q-1.500 3 0 6M21 9q1.500 3 0 6"/>', bang: '<path d="M3 9q4.500-5 9 0t9 0M3 16q4.500-5 9 0t9 0"/>', tron: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>' };

// shots: các ảnh { c, mat, label }. sound: bộ nhạc của trang. xong: gọi khi bấm Tiếp tục. Máy không vẽ được thì báo lỗi hoặc trả về null để đi thẳng tới lò sưởi
export function cayAnh({ shots, name, sound, calm = false, xong }) {
const box = el('section', 'cay-anh'), cv = el('canvas'), title = el('h2', 'sr', C.tieuDe), tip = el('p', 'goi-y', C.goiY), row = el('div', 'cay-nut'), tools = el('div', 'tron-nut');
const gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) return null;
shots = shots.slice(0, 8); title.tabIndex = -1; cv.setAttribute('aria-hidden', 'true');
const small = Math.min(screen.width, screen.height) < 600, N = small ? 2600 : 3800, NAME_N = small ? 9000 : 13000, BULB = 150;
const rnd = (seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647)(20261225), gauss = () => (rnd() + rnd() + rnd() - 1.5) * 0.82;

const COMMON = `#version 300 es
precision highp float;
uniform float T, aspect, S, px, up, ry, lean, lit; uniform vec3 vong, bong[4], bang;
vec4 clip(vec3 p) { float k = 3.2 / (3.2 - p.z); return vec4(p.x * k * S / aspect, p.y * k * S + up, 0., 1.); }
vec3 turn(vec3 p) { float c = cos(ry), s = sin(ry); p = vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c); p.x += lean * (p.y + .5); return p; }
`;
const FRAG_DOT = `#version 300 es
precision highp float; in vec4 v; in float solid; out vec4 o;
void main() { float d = length(gl_PointCoord - .5) * 2.; float a = pow(max(0., 1. - d), 2.) * .55 + (1. - smoothstep(.16, .42, d)) * .9; a = min(a, 1.) * v.a; if (a < .01) discard; vec3 c = mix(v.rgb, vec3(1., .98, .92), (1. - smoothstep(0., .3, d)) * .7 * (1. - solid)); o = vec4(c * a, a * mix(.1, .92, solid)); }`;
const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); return s; };
const prog = (vs, fs) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const k = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[k] = gl.getUniformLocation(p, k); } return { p, u }; };

// Nền vẽ sẵn một lần thành ảnh nên mỗi khung hình không phải tính lại
const BG = prog(`#version 300 es
in vec2 a; out vec2 uv; void main() { uv = a * .5 + .5; gl_Position = vec4(a, 0., 1.); }`, `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D tex; uniform float dark; void main() { o = vec4(texture(tex, vec2(uv.x, 1. - uv.y)).rgb * dark, 1.); }`);
// Vòng sáng ấm trên tuyết dưới gốc cây
const RING = prog(COMMON + `in vec2 a; out vec2 q; void main() { q = a * vec2(1.7, 2.6); gl_Position = clip(vec3(q.x * .50, -.585 + q.y * .085, 0.)); }`,
COMMON + `in vec2 q; out vec4 o; void main() { float d = length(q), g = atan(q.y, q.x), rim = exp(-pow((d - 1.) * 9., 2.)) * (.8 + .2 * sin(g * 9. + T)), a = rim * .95 + exp(-pow((d - 1.) * 3., 2.)) * .30 + exp(-d * d * 1.4) * .34; a *= lit * smoothstep(1.65, 1.2, d); o = vec4(vong * a, 0.); }`);
// Cành thông, ảnh, chuông, quả châu, hộp quà: tất cả là các tấm hình lấy từ một ảnh chung, xếp xa trước gần sau
const ORN = prog(COMMON + `in vec2 a; in vec4 iAt, iHow, iUv, iCol; out vec2 uv; out vec4 col; void main() { float c = cos(iHow.x), n = sin(iHow.x); vec2 q = (a - iHow.zw) * vec2(iHow.y, 1.) * iAt.w; q = vec2(q.x * c - q.y * n, q.x * n + q.y * c); gl_Position = clip(vec3(iAt.xy + q, iAt.z)); uv = iUv.xy + vec2(a.x, -a.y) * .5 * iUv.zw + .5 * iUv.zw; col = iCol; }`,
COMMON + `in vec2 uv; in vec4 col; out vec4 o; uniform sampler2D tex; void main() { vec4 c = texture(tex, uv); if (c.a < .01) discard; o = vec4(c.rgb * col.rgb, c.a) * col.a; }`);
// Đèn nháy quấn quanh cây và hạt kim tuyến li ti
const DOTS = prog(COMMON + `in vec4 aPos, aSeed; out vec4 v; out float solid; void main() { vec3 p = turn(aPos.xyz); float h = clamp((aPos.y + .5) / 1.22, 0., 1.), big = step(.012, aPos.w), on = smoothstep(0., .5, T - ${(AT.fly + 1.4).toFixed(2)} - h * 1.3 - aSeed.y * .3), tw = big > .5 ? .72 + .28 * sin(T * (1.2 + aSeed.y * 2.) + aSeed.x * 40.) : .15 + .85 * pow(.5 + .5 * sin(T * (1. + aSeed.y * 3.) + aSeed.x * 60.), 3.);
  gl_Position = clip(p); gl_PointSize = aPos.w * px * S * 3.2 / (3.2 - p.z); solid = 0.; v = vec4(bong[int(aSeed.w * 3.99)], on * tw * smoothstep(-.06, .10, p.z + (1. - h) * .02) * (big > .5 ? 1. : .8)); }`, FRAG_DOT);
// Ruy băng sa tanh quấn quanh tán
const BAND = prog(COMMON + `in vec2 a; uniform float on; out vec3 q; out float z; void main() { float u = a.x, h = .02 + .93 * u, g = u * 30. + 2.2, r = .40 * pow(1. - h, .95) + .024, w = .021 * (1. - .5 * u); vec3 p = vec3(cos(g) * r, -.52 + 1.22 * h + sin(u * 54. + .6) * .006, sin(g) * r); p.y += a.y * w; p = turn(p); z = p.z; q = vec3(u, a.y, smoothstep(0., .5, T - ${(AT.fly + 1.5).toFixed(2)} - h * 1.3) * on); gl_Position = clip(p); }`,
COMMON + `in vec3 q; in float z; out vec4 o; void main() { if (z < 0.) discard; float e = abs(q.y), sheen = pow(.5 + .5 * sin(q.x * 120. + q.y * 1.2 + T * .4), 3.), a = q.z * (1. - smoothstep(.92, 1., e)) * smoothstep(0., .07, z); vec3 c = bang * (.42 + .62 * sheen + .16 * smoothstep(.62, .9, e)) + vec3(1., .9, .7) * sheen * .16; o = vec4(c * a, a * .96); }`);
const NAME = prog(COMMON + `in vec4 aTo, aSeed; out vec4 v; out float solid; uniform vec2 at; uniform float scale;
void main() {
  float t0 = ${AT.name.toFixed(2)} + (aTo.x * .5 + .5) * .9 + aSeed.y * .45, b = clamp((T - t0) / 1.15, 0., 1.), e = 1. - pow(1. - b, 3.);
  vec3 from = vec3((aSeed.xz - .5) * .07 + vec2(0., ${TOP}), 0.), to = vec3(at + aTo.xy * scale, 0.);
  float side = aTo.x < 0. ? -1. : 1.; vec3 m = vec3(side * (.42 + .22 * aSeed.w), mix(.3, -.3, aSeed.z), .25 * (aSeed.x - .5));
  vec3 p = mix(mix(from, m, e), mix(m, to, e), e); p.xy += (aSeed.xy - .5) * .05 * (1. - e);
  gl_Position = clip(p); gl_PointSize = max(1.5, mix(.011, .006, e) * px * S); solid = .2;
  v = vec4(mix(bong[0], bong[2], step(.6, aSeed.z)), step(.001, b) * (1. - smoothstep(.2, .7, T - t0 - 1.15))); // tới nơi thì tan vào chữ nét
}`, FRAG_DOT);
const TEXT = prog(COMMON + `in vec2 a; out vec2 uv; uniform vec2 at, half_; void main() { uv = a * .5 + .5; gl_Position = clip(vec3(at + a * half_, 0.)); }`,
COMMON + `in vec2 uv; out vec4 o; uniform sampler2D tex; uniform float from; void main() { float k = smoothstep(from + uv.x * .7, from + uv.x * .7 + .5, T); o = texture(tex, vec2(uv.x, 1. - uv.y)) * k; }`);
// Quầng sáng của ngôi sao trên ngọn, lóe lên rồi vòng sáng lan ra
const FLARE = prog(COMMON + `in vec2 a; out vec2 q; void main() { q = a; gl_Position = clip(vec3(vec2(lean * 1.28, ${TOP}) + a * .6, 0.)); }`,
COMMON + `in vec2 q; out vec4 o; void main() { float d = length(q), t = T - ${AT.star.toFixed(2)}; if (t < 0.) discard; float hit = exp(-t * 2.2), on = .62 + .1 * sin(T * 2.1);
  float ray = exp(-abs(q.x) * 7.) * exp(-abs(q.y) * 90.) + exp(-abs(q.y) * 6.) * exp(-abs(q.x) * 90.), core = exp(-d * 7.) * .75, ring = exp(-pow((d - t * .8) * 16., 2.)) * exp(-t * 2.1) * .8; o = vec4(mix(vong, vec3(1., .95, .8), .45) * ((core + ray * .7) * (on + hit * 1.4) + ring) * smoothstep(1., .6, d), 0.); }`);
const SNOW = prog(COMMON + `in vec4 aSeed; out vec4 v; out float solid; uniform float more;
void main() { float z = aSeed.z, sp = .045 + .08 * z; vec2 p = vec2((aSeed.x * 2. - 1.) * aspect * 1.1 + sin(T * (.4 + aSeed.w) + aSeed.y * 40.) * .03, 1.1 - 2.2 * fract(aSeed.y + T * sp)); gl_Position = vec4(p.x / aspect, p.y, 0., 1.); gl_PointSize = (.006 + .014 * z * z) * px; solid = .5; v = vec4(1., .97, .93, (.3 + .5 * z) * more); }`, FRAG_DOT);

// ---- Ảnh chung: 8 ô ảnh ở nửa trên, cành thông và đồ trang trí ở nửa dưới
const A = 2048, atlas = el('canvas'), ax = atlas.getContext('2d'), cell = (x, y, w, h) => [x / A, y / A, w / A, h / A]; atlas.width = atlas.height = A; ax.imageSmoothingQuality = 'high';
const pics = shots.map((s, i) => { // khung giấy trắng ấm, kẹp gỗ phía trên
  const X = i % 4 * 512, Yy = Math.floor(i / 4) * 512, r = s.c.width > s.c.height ? 1.2 : 0.84, H = r > 1 ? 330 : 400, w = Math.round(H * r), fx = X + 256 - w / 2, fy = Yy + 74;
  ax.save(); ax.shadowColor = 'rgba(40,12,8,.55)'; ax.shadowBlur = 16; ax.shadowOffsetY = 6; ax.fillStyle = '#fffaf0'; ax.fillRect(fx - 14, fy - 14, w + 28, H + 34); ax.restore(); ax.strokeStyle = '#e9c98a'; ax.lineWidth = 3; ax.strokeRect(fx - 11, fy - 11, w + 22, H + 28);
  ax.drawImage(s.c, ...vungMat(s, r), fx, fy, w, H); ax.strokeStyle = '#f3d79a'; ax.lineWidth = 5; ax.beginPath(); ax.moveTo(X + 256, Yy + 4); ax.lineTo(X + 256, fy - 26); ax.stroke(); ax.fillStyle = '#c98a45'; ax.fillRect(X + 246, fy - 38, 20, 44); ax.fillStyle = '#e8b675'; ax.fillRect(X + 246, fy - 38, 7, 44); return { uv: cell(X, Yy, 512, 512), r, shot: s };
});
const LA = [0, 1, 2].map(k => { // cành thông: cuống bên trái, ngọn bên phải, lá kim dày, vài lá dính tuyết
  const X = k * 640, Yy = 1024; ax.save(); ax.beginPath(); ax.rect(X, Yy, 640, 320); ax.clip(); ax.translate(X, Yy + 160); ax.lineCap = 'round';
  const twig = (x0, y0, a, len, w) => { for (const [n, tone, jit] of [[len * 1.1, ['#0b2a1c', '#10351f'], 1.25], [len * 1.25, ['#1b5232', '#246640'], 1.05], [len * 0.8, ['#3c8a50', '#5aa565'], 0.85]]) for (let i = 0; i < n; i++) { const u = Math.pow(rnd(), 0.9), s = rnd() < 0.5 ? -1 : 1, l = w * jit * (1 - u * 0.55) * (0.7 + rnd() * 0.5), g = a + s * (0.62 + rnd() * 0.5), x = x0 + Math.cos(a) * len * u, y = y0 + Math.sin(a) * len * u; ax.strokeStyle = tone[rnd() < 0.5 ? 0 : 1]; ax.lineWidth = 2.6; ax.beginPath(); ax.moveTo(x, y); ax.lineTo(x + Math.cos(g) * l, y + Math.sin(g) * l); ax.stroke(); if (jit < 0.9 && rnd() < 0.10) { ax.strokeStyle = 'rgba(255,250,242,.9)'; ax.lineWidth = 3; ax.beginPath(); ax.moveTo(x + Math.cos(g) * l * 0.55, y + Math.sin(g) * l * 0.55); ax.lineTo(x + Math.cos(g) * l, y + Math.sin(g) * l); ax.stroke(); } } };
  for (const [u, s] of [[0.18, 1], [0.26, -1], [0.44, 1], [0.52, -1], [0.68, 1], [0.74, -1]]) twig(10 + 560 * u, 0, s * (0.46 + 0.1 * k * rnd()), 210 * (1 - u * 0.62), 40); twig(10, 0, 0, 560, 52); ax.restore(); return cell(X, Yy, 640, 320);
});
const toy = (i, f) => { const X = i * 256, Yy = 1400; ax.save(); ax.translate(X + 128, Yy); f(ax); ax.restore(); return cell(X, Yy, 256, 256); };
const ball = (hi, mid, lo) => x => { x.strokeStyle = '#f3d79a'; x.lineWidth = 4; x.beginPath(); x.moveTo(0, 2); x.lineTo(0, 44); x.stroke(); x.fillStyle = '#e8b75a'; x.fillRect(-15, 38, 30, 20); const g = x.createRadialGradient(-34, 112, 6, 0, 146, 96); g.addColorStop(0, '#fff'); g.addColorStop(0.2, hi); g.addColorStop(0.6, mid); g.addColorStop(1, lo); x.fillStyle = g; x.beginPath(); x.arc(0, 146, 92, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,214,150,.35)'; x.beginPath(); x.ellipse(26, 196, 40, 18, -0.5, 0, TAU); x.fill(); };
const TOY = {
  do: toy(0, ball('#ff9a8a', '#d4232f', '#5c0713')), vang: toy(1, ball('#fff0b0', '#eba22c', '#7c4306')), xanh: toy(2, ball('#bff0cf', '#1f8a5c', '#073b27')),
  chuong: toy(3, x => { x.strokeStyle = '#f3d79a'; x.lineWidth = 5; x.beginPath(); x.moveTo(0, 2); x.lineTo(0, 40); x.stroke(); const g = x.createLinearGradient(-90, 0, 90, 0); g.addColorStop(0, '#9a5a0c'); g.addColorStop(0.35, '#ffe08a'); g.addColorStop(0.6, '#f0a92e'); g.addColorStop(1, '#8a4c08'); x.fillStyle = g; x.beginPath(); x.moveTo(-12, 42); x.quadraticCurveTo(0, 30, 12, 42); x.quadraticCurveTo(64, 60, 68, 150); x.quadraticCurveTo(72, 184, 94, 198); x.lineTo(-94, 198); x.quadraticCurveTo(-72, 184, -68, 150); x.quadraticCurveTo(-64, 60, -12, 42); x.fill(); x.fillStyle = '#c4243f'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * 28, 46, 30, 17, s * 0.4, 0, TAU); x.fill(); } x.fillStyle = '#ffd98a'; x.beginPath(); x.arc(0, 212, 18, 0, TAU); x.fill(); }),
  tuyet: toy(4, x => { x.strokeStyle = '#fff6e6'; x.shadowColor = '#ffcf86'; x.shadowBlur = 16; x.lineCap = 'round'; x.lineWidth = 9; x.translate(0, 128); for (let i = 0; i < 6; i++) { x.rotate(TAU / 6); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -108); for (const [p, q] of [[46, 26], [76, 24]]) for (const s of [-1, 1]) { x.moveTo(0, -p); x.lineTo(s * q, -p - q * 0.8); } x.stroke(); } }),
  sao: toy(5, x => { x.translate(0, 132); const g = x.createLinearGradient(-90, -90, 90, 90); g.addColorStop(0, '#fffbe0'); g.addColorStop(0.5, '#ffd45a'); g.addColorStop(1, '#e08a1a'); for (const [r, f] of [[122, '#fff3c4'], [112, g]]) { x.fillStyle = f; x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * TAU / 10, q = i % 2 ? r * 0.44 : r; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.closePath(); x.fill(); } x.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * 112, Math.sin(a) * 112); x.lineTo(Math.cos(a - TAU / 10) * 49, Math.sin(a - TAU / 10) * 49); x.fill(); } })
};
const GIFT = [0, 1, 4].map((hue, i) => { const X = i * 256, Yy = 1680; ax.save(); ax.translate(X + 128, Yy + 236); drawGift(ax, 0, 0, 190, hue); ax.restore(); return cell(X, Yy, 256, 256); });

// ---- Hình cây
const BR = []; // cành: { h, g, r, uv }
for (let k = 0; k < 13; k++) { const h = 0.015 + 0.93 * (k / 13), n = Math.round(6 + 15 * R(h) / 0.41); for (let i = 0; i < n; i++) BR.push({ h: h + (rnd() - 0.5) * 0.03, g: (i + (k % 2) * 0.5 + rnd() * 0.35) / n * TAU, r: R(h) * (0.98 + 0.2 * rnd()), uv: LA[Math.floor(rnd() * 3)], tone: 0.86 + 0.28 * rnd() }); }
const HANG = [], put = (n, a, b, pow, f) => { for (let i = 0; i < n; i++) HANG.push({ h: a + b * Math.pow((i + 0.5) / n, pow), ph: rnd() * TAU, ...f(i) }); };
const many = small ? 22 : 26; // ảnh treo: mỗi tấm thật bay lên trước, sau đó nhân ra cho kín cây
put(many, 0.07, 0.72, 1.12, i => ({ pic: i % pics.length, first: i < pics.length, g: 1.2 + i * 2.39996, r: 1.14, size: (i < pics.length ? 0.112 : 0.092 + 0.016 * rnd()) }));
put(26, 0.03, 0.88, 1.05, i => ({ uv: TOY[['do', 'vang', 'do', 'xanh'][i % 4]], g: 2.3 + i * 2.39996 + 0.9, r: 1.05, size: 0.030 }));
put(9, 0.08, 0.78, 1, i => ({ uv: TOY.chuong, g: 0.4 + i * 2.2, r: 1.08, size: 0.036 })); put(9, 0.05, 0.86, 1, i => ({ uv: TOY.tuyet, g: 1.7 + i * 1.9, r: 1.1, size: 0.034 }));
HANG.filter(o => o.pic != null).forEach((o, i) => { o.size *= 1.12 - 0.42 * o.h; });
const QUA = Array.from({ length: 8 }, (_, i) => ({ g: i / 8 * TAU + 0.3 * rnd(), r: 0.36 + 0.08 * rnd(), uv: GIFT[i % 3], size: 0.056 + 0.02 * rnd() }));

const pos = new Float32Array(N * 4), seed = new Float32Array(Math.max(N, NAME_N, 420) * 4); for (let k = 0; k < seed.length; k++) seed[k] = rnd();
for (let i = 0; i < N; i++) {
  if (i < BULB) { const u = 1 - Math.sqrt((i + 0.5) / BULB), h = 0.03 + 0.92 * u, g = u * 44, r = R(h) * 1.1; pos.set([Math.cos(g) * r, Y(h) - 0.012 + 0.01 * Math.sin(i * 1.7), Math.sin(g) * r, 0.078 - 0.028 * h], i * 4); } // bóng đèn trên dây
  else { const h = 1 - Math.sqrt(rnd()) * 0.98, g = rnd() * TAU, r = R(h) * (0.85 + 0.4 * rnd()); pos.set([Math.cos(g) * r, Y(h) + gauss() * 0.03, Math.sin(g) * r, 0.0045 + 0.006 * rnd() ** 2], i * 4); }
}

// ---- Bộ đệm
const buf = (data, usage = gl.STATIC_DRAW) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, usage); return b; };
const vao = (P, list) => { const a = gl.createVertexArray(); gl.bindVertexArray(a); for (const [k, b, n, stride = 0, off = 0, each = 0] of list) { const l = gl.getAttribLocation(P.p, k); if (l < 0) continue; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, stride, off); if (each) gl.vertexAttribDivisor(l, 1); } gl.bindVertexArray(null); return a; };
const BAND_N = 360, strip = new Float32Array((BAND_N + 1) * 4); for (let i = 0; i <= BAND_N; i++) strip.set([i / BAND_N, -1, i / BAND_N, 1], i * 4);
const MAXI = BR.length + HANG.length + QUA.length + 1 + NHIEU, items = new Float32Array(MAXI * 16), quad = buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])), bSeed = buf(seed), nameTo = new Float32Array(NAME_N * 4), bName = buf(nameTo), bItem = buf(items, gl.DYNAMIC_DRAW), IA = ['iAt', 'iHow', 'iUv', 'iCol'];
const V = { bg: vao(BG, [['a', quad, 2]]), ring: vao(RING, [['a', quad, 2]]), text: vao(TEXT, [['a', quad, 2]]), flare: vao(FLARE, [['a', quad, 2]]), snow: vao(SNOW, [['aSeed', bSeed, 4]]), band: vao(BAND, [['a', buf(strip), 2]]), dots: vao(DOTS, [['aPos', buf(pos), 4], ['aSeed', bSeed, 4]]),
  orn: vao(ORN, [['a', quad, 2], ...IA.map((k, i) => [k, bItem, 4, 64, i * 16, 1])]), name: vao(NAME, [['aTo', bName, 4], ['aSeed', bSeed, 4]]) }, ornLoc = IA.map((k, i) => [gl.getAttribLocation(ORN.p, k), i * 16]);
const tex = mip => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
const upload = (t, c) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); };
const tOrn = tex(true), tSmall = tex(), tName = tex(), tBg = tex(), tSan = tex(true); upload(tSan, tamSan()); gl.generateMipmap(gl.TEXTURE_2D); upload(tOrn, atlas); gl.generateMipmap(gl.TEXTURE_2D); { const e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 4); }

// Nền: hoàng hôn ấm sau đồi tuyết, đốm đèn mờ xa xa, vài mái nhà sáng cửa
function nen(w, h, base) {
  const k = Math.min(1, 1400 / Math.max(w, h)), c = el('canvas'), x = c.getContext('2d'); w = c.width = Math.round(w * k); h = c.height = Math.round(h * k); const U = Math.min(w, h * 0.6), Hz = h * base, r = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(77);
  let g = x.createLinearGradient(0, 0, 0, Hz); for (const [p, f] of [[0, '#2a0f24'], [0.35, '#54182f'], [0.65, '#93352f'], [0.86, '#d0713a'], [1, '#f2ad5e']]) g.addColorStop(p, f); x.fillStyle = g; x.fillRect(0, 0, w, h);
  g = x.createRadialGradient(w / 2, Hz * 0.62, 0, w / 2, Hz * 0.62, U * 0.85); g.addColorStop(0, 'rgba(255,190,105,.42)'); g.addColorStop(1, 'rgba(255,170,90,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 46; i++) { const q = U * (0.018 + 0.05 * r() ** 2), X = r() * w, Yy = Hz * (0.04 + 0.9 * r()), f = ['255,206,128', '255,150,110', '255,226,176', '255,120,120'][i % 4], a = 0.10 + 0.16 * r(); g = x.createRadialGradient(X, Yy, q * 0.2, X, Yy, q); g.addColorStop(0, `rgba(${f},${a})`); g.addColorStop(0.82, `rgba(${f},${a * 0.9})`); g.addColorStop(1, `rgba(${f},0)`); x.fillStyle = g; x.beginPath(); x.arc(X, Yy, q, 0, TAU); x.fill(); }
  for (const [amp, f, off] of [[0.07, '#7c2f3c', 0], [0.045, '#5b2237', 0.02]]) { x.fillStyle = f; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= 90; i++) { const u = i / 90, t = i % 2 ? 0 : 0.6 + 0.4 * r(); x.lineTo(u * w, Hz + off * h - amp * h * (0.25 + 0.75 * Math.abs(u - 0.5) * 2) * t); } x.lineTo(w, h); x.fill(); } // hàng thông xa
  g = x.createLinearGradient(0, Hz, 0, h); g.addColorStop(0, '#ffd9ae'); g.addColorStop(0.3, '#e9a98c'); g.addColorStop(1, '#6d2f44'); x.fillStyle = g; x.beginPath(); x.moveTo(0, Hz + h * 0.03); x.quadraticCurveTo(w * 0.28, Hz - h * 0.02, w * 0.5, Hz + h * 0.02); x.quadraticCurveTo(w * 0.76, Hz + h * 0.05, w, Hz); x.lineTo(w, h); x.lineTo(0, h); x.fill();
  for (const [u, s] of [[0.09, 1], [0.2, 0.7], [0.83, 0.75], [0.93, 1.1]]) { const X = u * w, q = U * 0.075 * s, Yy = Hz + h * 0.035; x.fillStyle = '#5a2030'; x.fillRect(X - q, Yy - q * 1.1, q * 2, q * 1.2); x.fillStyle = '#fff1de'; x.beginPath(); x.moveTo(X - q * 1.35, Yy - q * 0.95); x.lineTo(X, Yy - q * 2.1); x.lineTo(X + q * 1.35, Yy - q * 0.95); x.fill(); for (const d of [-0.5, 0.5]) { x.shadowColor = '#ffc46a'; x.shadowBlur = q * 0.9; x.fillStyle = '#ffdf96'; x.fillRect(X + d * q - q * 0.22, Yy - q * 0.75, q * 0.44, q * 0.46); x.shadowBlur = 0; } }
  g = x.createRadialGradient(w / 2, h * 0.5, Math.min(w, h) * 0.35, w / 2, h * 0.5, Math.max(w, h) * 0.75); g.addColorStop(0, 'rgba(30,6,20,0)'); g.addColorStop(1, 'rgba(30,6,20,.62)'); x.fillStyle = g; x.fillRect(0, 0, w, h); upload(tBg, c);
}
let nameHalf = [0.4, 0.1];
// Chữ vẽ to, viền nâu đậm để đọc rõ trên nền sáng lẫn tối
function chu(s, size, most, fill) {
  const c = el('canvas'), x = c.getContext('2d', { willReadFrequently: true }); let z = size; const f = () => (x.font = `${z}px "Cherry Bomb One", "Baloo 2", sans-serif`); f(); while (x.measureText(s).width > most && z > 40) { z -= 4; f(); }
  const w = c.width = Math.ceil(x.measureText(s).width) + 90, h = c.height = Math.ceil(z * 1.9); f(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.fillStyle = '#fff'; x.fillText(s, w / 2, h / 2); const D = x.getImageData(0, 0, w, h).data; x.clearRect(0, 0, w, h);
  x.shadowColor = 'rgba(60,14,10,.9)'; x.shadowBlur = z * 0.16; x.lineWidth = z * 0.17; x.strokeStyle = '#5a1a18'; x.strokeText(s, w / 2, h / 2); x.shadowBlur = 0; const g = x.createLinearGradient(0, h * 0.2, 0, h * 0.8); fill.forEach((q, i) => g.addColorStop(i / (fill.length - 1), q)); x.fillStyle = g; x.fillText(s, w / 2, h / 2); return { c, D, w, h, z };
}
function setName(s) {
  const { c, D, w, h, z } = chu(s, 190, 1500, ['#fffdf2', '#ffe9b0', '#ffc861']), on = []; for (let y = 0; y < h; y += 3) for (let X = 0; X < w; X += 3) if (D[(y * w + X) * 4 + 3] > 120) on.push([X, y]);
  const half = Math.min(0.49, 0.074 * w / z), k = half / (w / 2); nameHalf = [half, h / 2 * k];
  for (let i = 0; i < NAME_N; i++) { const p = on[Math.floor(rnd() * on.length)] || [w / 2, h / 2]; nameTo.set([(p[0] - w / 2) / (w / 2), -(p[1] - h / 2) / (w / 2), 0, 0], i * 4); }
  gl.bindBuffer(gl.ARRAY_BUFFER, bName); gl.bufferSubData(gl.ARRAY_BUFFER, 0, nameTo); upload(tName, c);
}
let smallHalf = [0.3, 0.05]; function setSmall() { const { c, w, h } = chu(C.chuc, 96, 1200, ['#ffffff', '#ffe6c0']); smallHalf = [0.27, 0.27 * h / w]; upload(tSmall, c); }

// ---- Khung hình. Máy vẽ không kịp thì bớt hạt và tuyết trước, độ nét không bao giờ thấp hơn điểm ảnh của màn hình
let T = calm ? AT.end : 0, last = 0, ry = 0.4, vy = 0, W = 1, H = 1, recording = false, nhe = quality.level ? 1 : 0.6, slowN = 0, slowT = 0, rungAt = -9, mau = 0, bang = 1, bangTo = 1, view = null;
const mauNow = JSON.parse(JSON.stringify(MAU[0]));
function fit() {
  if (recording) { cv.width = 720; cv.height = 1280; } else { const d = Math.max(1, Math.min(small ? 2 : 1.5, devicePixelRatio || 1) * (nhe < 0.5 ? 0.75 : 1)); cv.width = Math.round(innerWidth * d); cv.height = Math.round(innerHeight * d); } W = cv.width; H = cv.height;
  const { S, up } = khung(); nen(W, H, 0.5 - (-0.50 * S + up) / 2);
}
// Màn dọc: nâng và thu cây vừa đủ để tên nằm trên hàng nút, sao nằm dưới bốn nút tròn
const khung = () => { const aspect = W / H, doc = !recording && aspect < 1.1, foot = doc ? 150 / innerHeight : 0, head = doc ? 128 / innerHeight : 0, S = Math.min(1, aspect / 0.5, (1.97 - foot - head) / 1.79), up = recording ? 0.02 : doc ? foot - 1 + (0.80 + nameHalf[1]) * S + 0.02 : 0.055; return { aspect, S, up }; };
const nghieng = () => { const a = T - rungAt; return a < 0 || a > 2.6 ? 0 : Math.sin(a * 11) * 0.13 * Math.exp(-a * 1.7); };
const back = u => { u = cl(u); const c = 1.6; return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2; };
// Hàng ảnh lúc đầu: xếp lưới vừa màn hình
function luoi(aspect, S, up) {
  const n = pics.length, w = 2 * aspect / S * 0.94, h = 2 / S * 0.86; let best = null; for (let cols = 1; cols <= n; cols++) { const rows = Math.ceil(n / cols), s = Math.min(w / cols / 1.9, h / rows / 2) * 0.96; if (!best || s > best.s) best = { cols, rows, s }; }
  const { cols, rows, s } = best, sz = Math.min(s, 0.42); return pics.map((_, i) => { const r = Math.floor(i / cols), inRow = r === rows - 1 ? n - r * cols : cols; return { x: (i % cols - (inRow - 1) / 2) * sz * 1.95, y: ((rows - 1) / 2 - r) * sz * 2 + sz - up / S, s: sz }; });
}
function place(lean) {
  const c = Math.cos(ry), s = Math.sin(ry), { aspect, S, up } = view, L = [], grid = T < AT.fly + 2.2 ? luoi(aspect, S, up) : null, show = h => calm ? 1 : cl((T - AT.fly - h * 1.5) / 0.7);
  for (const b of BR) { const g = show(b.h); if (!g) continue; const cx = Math.cos(b.g) * c + Math.sin(b.g) * s, cz = -Math.cos(b.g) * s + Math.sin(b.g) * c, y = Y(b.h), dx = cx * b.r, dy = Math.max(-b.r * (0.26 + 0.34 * Math.max(0, cz)), -0.575 - y), len = Math.max(Math.min(b.r * 0.62, y + 0.66), Math.hypot(dx, dy)) * (0.6 + 0.4 * back(g)), k = (0.40 + 0.60 * cl((cz + 0.5) / 1.3)) * b.tone;
    L.push({ x: lean * (y + 0.5), y: y + 0.035, z: cz * b.r * 0.75 - 0.01, sz: len * 0.27, ang: Math.atan2(dy, dx) + (calm ? 0 : Math.sin(T * 1.1 + b.g * 3) * 0.012) + lean * 0.5, ratio: 2, px: -1, py: 0, uv: b.uv, col: [k * 1.12, k, k * 0.86], a: Math.min(1, g * 2), leaf: 1 }); }
  HANG.forEach((o, i) => {
    const r = R(o.h) * o.r + 0.012, x0 = Math.cos(o.g) * r, z0 = Math.sin(o.g) * r, y = Y(o.h) + (o.pic != null ? 0.05 : 0.02), X = x0 * c + z0 * s + lean * (y + 0.5), z = -x0 * s + z0 * c, k = 0.42 + 0.58 * cl((z + 0.22) / 0.3); let p = { x: X, y, z, sz: o.size, ang: (calm ? 0 : Math.sin(T * 1.2 + o.ph) * 0.05) - lean * 2.6 * (0.8 + 0.3 * Math.sin(o.ph)), ratio: 1, px: 0, py: 1, uv: o.pic != null ? pics[o.pic].uv : o.uv, col: [k, k * 0.97, k * 0.92], a: 1, pic: o.pic };
    if (o.first && grid) { // ảnh thật: hiện ở hàng, rồi lượn vòng lên cây
      const q = grid[o.pic], e = calm ? 1 : eio(cl((T - AT.fly - o.pic * 0.14) / 1.5)), pop = calm ? 1 : back((T - 0.15 - o.pic * 0.11) / 0.5), arc = Math.sin(Math.PI * e), mix = (a, b) => a + (b - a) * e;
      p.x = mix(q.x, p.x) + arc * 0.3 * (o.pic % 2 ? 1 : -1); p.y = mix(q.y, p.y) + arc * 0.16; p.z = mix(0, p.z) + arc * 0.5; p.sz = mix(q.s, p.sz) * pop; p.ang += (1 - e) * (o.pic % 2 ? 0.035 : -0.035) + arc * 0.5 * (o.pic % 2 ? -1 : 1); p.col = p.col.map(v => mix(1, v)); p.a = cl(pop * 2); if (e < 1) p.top = 1;
    } else if (o.pic != null) { const g = calm ? 1 : back((T - AT.fly - 1.9 - (i - pics.length) * 0.05) / 0.45); if (g <= 0) return; p.sz *= g; } else { const g = show(o.h + 0.25); if (!g) return; p.sz *= back(g); }
    L.push(p);
  });
  for (const o of QUA) { const g = show(0.1); if (!g) continue; const x0 = Math.cos(o.g) * o.r, z0 = Math.sin(o.g) * o.r, z = -x0 * s + z0 * c; L.push({ x: x0 * c + z0 * s, y: -0.575 - z * 0.15, z, sz: o.size * back(g), ang: 0, ratio: 1, px: 0, py: -0.9, uv: o.uv, col: [1, 0.96, 0.9].map(v => v * (0.6 + 0.4 * cl((z + 0.3) / 0.5))), a: 1 }); }
  L.sort((p, q) => (p.top || 0) - (q.top || 0) || p.z - q.z); return L;
}
function draw(dt = 0) {
  view = khung(); const { aspect, S, up } = view, lit = cl((T - AT.fly - 1.5) / 1.2), lean = nghieng(), M = MAU[mau], near = Math.min(1, dt * 3);
  bang += (bangTo - bang) * Math.min(1, dt * 4); for (const k of ['bang', 'vong']) M[k].forEach((v, i) => { mauNow[k][i] += (v - mauNow[k][i]) * near; }); M.bong.forEach((q, j) => q.forEach((v, i) => { mauNow.bong[j][i] += (v - mauNow.bong[j][i]) * near; }));
  const use = (P, a) => { gl.useProgram(P.p); gl.bindVertexArray(a); for (const [k, v] of [['T', T], ['aspect', aspect], ['S', S], ['px', H / 2], ['up', up], ['lit', lit], ['ry', ry], ['lean', lean]]) if (P.u[k]) gl.uniform1f(P.u[k], v); if (P.u.vong) gl.uniform3f(P.u.vong, ...mauNow.vong); if (P.u.bang) gl.uniform3f(P.u.bang, ...mauNow.bang); if (P.u.bong) gl.uniform3fv(P.u.bong, mauNow.bong.flat()); };
  gl.viewport(0, 0, W, H); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); use(BG, V.bg); gl.uniform1f(BG.u.dark, (calm ? 1 : cl(T / 0.9)) * (0.5 + 0.5 * cl((T - AT.fly + 0.4) / 1.4))); gl.bindTexture(gl.TEXTURE_2D, tBg); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  use(SNOW, V.snow); gl.uniform1f(SNOW.u.more, 1); gl.drawArrays(gl.POINTS, 0, Math.round(120 * nhe)); if (lit) { use(RING, V.ring); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  const L = place(lean), front = q => !q.leaf && (q.z > 0.02 || q.top), sau = L.filter(q => !front(q)), truoc = L.filter(front), { xa, gan } = sanTuyet(T - AT.star, aspect / S, (1 - up) / S, calm), all = [...xa, ...sau, ...truoc, ...gan]; all.forEach((q, i) => items.set([q.x, q.y, q.z, q.sz, q.ang, q.ratio, q.px, q.py, ...q.uv, ...q.col, q.a], i * 16)); gl.bindBuffer(gl.ARRAY_BUFFER, bItem); gl.bufferSubData(gl.ARRAY_BUFFER, 0, items, 0, all.length * 16);
  const draws = (from, n, hinh = tOrn) => { if (n < 1) return; use(ORN, V.orn); gl.bindTexture(gl.TEXTURE_2D, hinh); gl.bindBuffer(gl.ARRAY_BUFFER, bItem); for (const [l, off] of ornLoc) gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 64, off + from * 64); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); };
  draws(0, xa.length, tSan); draws(xa.length, sau.length); if (bang > 0.02 && lit) { use(BAND, V.band); gl.uniform1f(BAND.u.on, bang); gl.drawArrays(gl.TRIANGLE_STRIP, 0, (BAND_N + 1) * 2); }
  if (T > AT.fly + 1) { use(DOTS, V.dots); gl.drawArrays(gl.POINTS, 0, Math.round(BULB + (N - BULB) * nhe)); } draws(xa.length + sau.length, truoc.length); draws(all.length - gan.length, gan.length, tSan);
  if (T > AT.star - 0.5) { // ngôi sao vàng, rồi quầng sáng
    const g = calm ? 1 : back((T - AT.star + 0.5) / 0.6); items.set([lean * 1.28, TOP, 0.02, 0.085 * g, Math.sin(T * 0.8) * 0.05 + lean, 1, 0, 0, ...TOY.sao, 1, 1, 1, 1], 0); gl.bindBuffer(gl.ARRAY_BUFFER, bItem); gl.bufferSubData(gl.ARRAY_BUFFER, 0, items, 0, 16); draws(0, 1); use(FLARE, V.flare); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  if (T > AT.name) {
    const at = [0, -0.84], chuOf = (t, y, half, from) => { use(TEXT, V.text); gl.uniform2f(TEXT.u.at, 0, y); gl.uniform2f(TEXT.u.half_, ...half); gl.uniform1f(TEXT.u.from, from); gl.bindTexture(gl.TEXTURE_2D, t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    chuOf(tSmall, at[1] + nameHalf[1] + 0.012, smallHalf, AT.name + 0.1); chuOf(tName, at[1], nameHalf, AT.name + 1.35); use(NAME, V.name); gl.uniform2f(NAME.u.at, ...at); gl.uniform1f(NAME.u.scale, nameHalf[0]); if (T < AT.name + 4) gl.drawArrays(gl.POINTS, 0, NAME_N);
  }
  use(SNOW, V.snow); gl.uniform1f(SNOW.u.more, 1); gl.drawArrays(gl.POINTS, 150, Math.round(60 * nhe)); const roi = Math.max(0, 1 - (T - rungAt) / 4.5); if (roi && T > rungAt) { gl.uniform1f(SNOW.u.more, roi); gl.drawArrays(gl.POINTS, 230, 190); } // rung cây thì tuyết rơi dày một lúc
}
function loop(now) {
  if (!box.isConnected) return don(); requestAnimationFrame(loop);
  const raw = (now - last) / 1000, dt = Math.min(0.05, raw); last = now; if (document.hidden) return;
  slowN++; slowT += raw; if (raw > 0.4) slowN = slowT = 0; else if (slowT > 1) { if (slowN / slowT < 34 && nhe > 0.3 && !recording && T > AT.fly + 2) { nhe -= 0.25; if (nhe < 0.5) fit(); } slowN = slowT = 0; }
  T += dt; if (!drag && T > AT.fly) { vy *= Math.exp(-dt * 1.6); ry += (vy + (calm || to ? 0 : 0.2 * cl((T - AT.fly) / 2))) * dt; }
  draw(dt); if (!recording) { box.classList.toggle('co', T > AT.star); box.classList.toggle('du', T > AT.name + 1.8); }
}

// ---- Kéo để xoay, chạm vào ảnh để xem to
let drag = null, to = null;
// Ảnh nào nằm dưới ngón tay, gần người xem nhất
function trung(X, Yy) {
  const r = cv.getBoundingClientRect(), { aspect, S, up } = view, x = ((X - r.left) / r.width * 2 - 1) * aspect, y = 1 - (Yy - r.top) / r.height * 2, L = place(nghieng());
  for (let i = L.length - 1; i >= 0; i--) { const q = L[i]; if (q.pic == null || q.z < -0.03) continue; const k = 3.2 / (3.2 - q.z) * S, half = Math.max(q.sz * k, 40 / r.height); if (Math.abs(x - q.x * k) < half * 0.9 && Math.abs(y - up - (q.y - q.sz) * k) < half) return q.pic; } return -1;
}
function xemTo(i) { // tấm ảnh gốc, nét, phóng lên giữa màn hình
  const s = pics[i].shot, f = el('button', 'xem-to'), c = el('canvas'), k = Math.min(1, 1400 / Math.max(s.c.width, s.c.height)); f.type = 'button'; f.setAttribute('aria-label', C.dongAnh); c.width = Math.round(s.c.width * k); c.height = Math.round(s.c.height * k); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(s.c, 0, 0, c.width, c.height); f.style.setProperty('--r', c.width / c.height); f.append(c, el('span', '', s.label || ''));
  f.onclick = () => { ting(67); f.classList.add('di'); setTimeout(() => f.remove(), 260); to = null; }; to = f; box.append(f); f.focus({ preventScroll: true }); ting(72);
}
cv.onpointerdown = e => { drag = { x: e.clientX, t: performance.now(), moved: 0, id: e.pointerId }; vy = 0; try { cv.setPointerCapture(e.pointerId); } catch {} };
cv.onpointermove = e => { if (!drag || drag.id !== e.pointerId) return; const dx = e.clientX - drag.x, now = performance.now(); ry -= dx * 0.008; vy = vy * 0.6 - dx * 0.008 / Math.max(0.008, (now - drag.t) / 1000) * 0.4; drag.moved += Math.abs(dx); drag.x = e.clientX; drag.t = now; };
cv.onpointerup = cv.onpointercancel = e => {
  if (e.type === 'pointerup' && drag && drag.moved < 8 && T > AT.star && !recording) { if (box.classList.contains('tron')) thoat(); else { const i = trung(e.clientX, e.clientY); if (i >= 0) xemTo(i); } }
  vy = Math.max(-6, Math.min(6, vy)); drag = null;
};
const nutTron = (k, f) => { const b = button('', () => f(b)); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`; b.setAttribute('aria-label', C[k]); b.title = C[k]; tools.append(b); return b; };
nutTron('mau', () => { mau = (mau + 1) % MAU.length; ting(64 + mau * 3); });
nutTron('rung', b => { rungAt = T; leng(); try { navigator.vibrate?.([30, 40, 30]); } catch {} b.setAttribute('aria-pressed', 'true'); setTimeout(() => b.removeAttribute('aria-pressed'), 1600); });
nutTron('bang', b => { bangTo = bangTo ? 0 : 1; b.setAttribute('aria-pressed', String(!bangTo)); ting(62); });
// iPhone không có toàn màn hình cho trang web, nên ít nhất cũng giấu hết nút để ngắm trọn cây
nutTron('tron', () => { box.classList.add('tron'); box.requestFullscreen?.().catch(() => {}); });
function thoat() { box.classList.remove('tron'); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }
const onFull = () => { if (!document.fullscreenElement) box.classList.remove('tron'); }; document.addEventListener('fullscreenchange', onFull);

// ---- Nhạc nền người chơi đã chọn lặp suốt cảnh này. Riêng lúc quay video thì dùng hộp nhạc tự chơi, vì chỉ nó thu được vào video: câu đầu bài Đêm thánh vô cùng (nhạc cổ, hết bản quyền), tiếng lấp lánh lúc cây hiện ra, hợp âm lúc sao sáng.
// Đi qua âm lượng chung của trang nên nút tắt nhạc vẫn có tác dụng; nhánh tap để thu vào video
const ac = sound?.ctx; let bus, tap;
if (ac) { bus = ac.createGain(); bus.gain.value = 0.5; const d = ac.createDelay(1), f = ac.createGain(), l = ac.createBiquadFilter(); d.delayTime.value = 0.27; f.gain.value = 0.34; l.type = 'lowpass'; l.frequency.value = 2600; bus.connect(d); d.connect(l); l.connect(f); f.connect(d); tap = ac.createMediaStreamDestination?.(); for (const o of [bus, f]) { o.connect(sound.master); if (tap) o.connect(tap); } }
const hz = n => 440 * 2 ** ((n - 69) / 12);
let voices = [];
function bell(n, at, v = 0.2, len = 1.6) { for (const [m, k, d] of [[1, 1, len], [2.756, 0.32, len * 0.35], [5.4, 0.12, 0.12]]) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = hz(n) * m; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v * k, at + 0.004); g.gain.exponentialRampToValueAtTime(0.0004, at + d); o.connect(g).connect(bus); o.start(at); o.stop(at + d + 0.05); voices.push(o); } }
function hiss(at, len, from, to, v) { const n = ac.sampleRate * len, b = ac.createBuffer(1, n, ac.sampleRate), D = b.getChannelData(0); for (let i = 0; i < n; i++) D[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(from, at); f.frequency.exponentialRampToValueAtTime(to, at + len); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + len * 0.4); g.gain.linearRampToValueAtTime(0, at + len); s.connect(f).connect(g).connect(bus); s.start(at); voices.push(s); }
function score(quay) {
  if (!ac) return;
  voices.forEach(o => { try { o.stop(); } catch {} }); voices = []; const t = ac.currentTime + 0.05, q = 0.42;
  if (quay) { let at = t + 0.2; for (const [n, d] of [[67, 1.5], [69, 0.5], [67, 1], [64, 3], [67, 1.5], [69, 0.5], [67, 1], [64, 3], [74, 2], [74, 1], [71, 3], [72, 2], [72, 1], [67, 3]]) { if (at - t < AT.end - 0.6) bell(n + 5, at, 0.17, 1.8); at += d * q; }
  for (const [n, k] of [[48, 0], [55, 3], [48, 6], [55, 9], [43, 12], [50, 15], [48, 18], [55, 21]]) bell(n + 5, t + 0.2 + k * q, 0.16, 2.4); }
  hiss(t + AT.fly, 2.2, 700, 3000, 0.06); for (let i = 0; i < 26; i++) bell(72 + [0, 2, 4, 7, 9, 12][i % 6], t + AT.fly + 0.2 + i * 0.085 + Math.random() * 0.04, 0.025, 0.5);
  if (quay) [60, 64, 67, 72, 76].forEach((n, i) => bell(n + 5, t + AT.star + i * 0.035, 0.16, 3)); hiss(t + AT.star - 0.25, 1.1, 400, 7000, 0.09);
}
function ting(n) { if (ac) { bell(n + 5, ac.currentTime, 0.12, 0.9); bell(n + 12, ac.currentTime + 0.05, 0.05, 0.6); } }
function leng() { if (ac) for (let i = 0; i < 16; i++) bell(79 + [0, 4, 7, 12][i % 4], ac.currentTime + i * 0.085 + Math.random() * 0.03, 0.06, 0.35); } // chuông leng keng khi rung cây

// ---- Quay thành video dọc 720x1280 ngay trên máy
let clip = null; const kieu = cv.captureStream && window.MediaRecorder && KIEU.find(m => MediaRecorder.isTypeSupported(m));
const quay = button(C.video, record, 'quay'), tiep = button(C.tiep, () => { if (recording) return; box.classList.add('tat'); im(0.5); setTimeout(() => { don(); xong(); }, calm ? 0 : 520); }, 'tiep');
if (kieu) row.append(quay); row.append(tiep);
const out = el('dialog', 'cay-video'), film = el('video'), info = el('p'), nut = el('div');
film.playsInline = film.loop = film.controls = true; nut.append(button(C.luu, luu), button(C.dong, () => out.close(), 'quiet')); out.append(film, info, nut); out.addEventListener('close', () => { film.pause(); URL.revokeObjectURL(film.src); film.removeAttribute('src'); im(0); sound?.rest(false); });
async function record() {
  if (recording) return; recording = true; box.classList.add('dang-quay'); fit(); T = 0; ry = 0.4; vy = 0; rungAt = -9; to?.click(); sound?.rest(true); score(true);
  const st = cv.captureStream(30), parts = []; tap?.stream.getAudioTracks().forEach(a => st.addTrack(a.clone()));
  try {
    const r = new MediaRecorder(st, { mimeType: kieu, videoBitsPerSecond: 6e6 }), het = new Promise((ok, no) => { r.onstop = ok; r.onerror = e => no(e.error || Error('quay')); }); r.ondataavailable = e => e.data.size && parts.push(e.data); r.start(500);
    while (T < AT.end && box.isConnected) { tip.textContent = C.dangQuay.replace('{giây}', Math.ceil(AT.end - T)); await Promise.race([het, new Promise(ok => setTimeout(ok, 100))]); }
    if (r.state !== 'inactive') r.stop(); await het; if (!box.isConnected) return; clip = new Blob(parts, { type: kieu.split(';')[0] }); if (clip.size < 20000) throw Error('video rỗng');
    film.src = URL.createObjectURL(clip); info.textContent = C.xong.replace('{mb}', (clip.size / 1048576).toFixed(1)); im(0.3); out.showModal(); film.play().catch(() => {});
  } catch (e) { console.warn('Không quay được:', e); tip.textContent = C.loi; quay.remove(); sound?.rest(false); }
  st.getTracks().forEach(k => k.stop()); recording = false; box.classList.remove('dang-quay'); if (tip.textContent !== C.loi) tip.textContent = C.goiY; fit();
}
async function luu() { // điện thoại: bảng chia sẻ có mục Lưu video, đăng story; máy tính: tải xuống
  const f = new File([clip], 'giang-sinh.' + (clip.type.includes('mp4') ? 'mp4' : 'webm'), { type: clip.type });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [f] })) try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; }
  const a = el('a'); a.href = URL.createObjectURL(clip); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000);
}
function im(s) { if (bus) bus.gain.setTargetAtTime(s ? 0 : 0.5, ac.currentTime, s || 0.05); if (s) setTimeout(() => { voices.forEach(o => { try { o.stop(); } catch {} }); voices = []; }, s * 1600); } // im(giây) cho nhạc nhỏ dần, im(0) mở lại
let dep = false; function don() { if (dep) return; dep = true; removeEventListener('resize', onResize); document.removeEventListener('fullscreenchange', onFull); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); voices.forEach(o => { try { o.stop(); } catch {} }); bus?.disconnect(); if (out.open) out.close(); gl.getExtension('WEBGL_lose_context')?.loseContext(); }
const onResize = () => { if (!recording) fit(); }; addEventListener('resize', onResize);
cv.addEventListener('webglcontextlost', () => { if (!dep) { don(); xong(); } });

setName(name); setSmall(); fit(); document.fonts?.load('40px "Cherry Bomb One"', name + C.chuc).then(() => { if (!dep) { setName(name); setSmall(); } }).catch(() => {});
box.append(title, cv, tools, tip, row, out); if (calm) box.classList.add('co', 'du');
requestAnimationFrame(n => { last = n; draw(); gl.finish(); requestAnimationFrame(k => { last = k; if (!calm) score(); sound?.rest(false); loop(k); }); }); // khung đầu nạp xong hình rồi mới bắt đầu tính giờ
box.tua = s => { T = s; }; // cho việc thử
return box;
}
