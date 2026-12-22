// Trước cảnh kết: hình người chơi vừa cắt được móc lên cành, ống kính lùi ra thì thấy cả cây thông ánh sáng treo đầy hình đó, rồi sao trên ngọn rơi hai dải sáng thành tên.
// Kéo để xoay, chạm vào hình để xem to, rung cây, đổi màu, quay lại được thành video dọc. Mọi thứ chạy trên máy người xem, không gửi ảnh đi đâu
import { CAY_ANH as C } from '../noi-dung.js';
import { el, button } from './story.js';
import { quality } from './quality.js';
import { cl } from './shapes.js';

const TAU = Math.PI * 2;
// Mốc thời gian (giây): ống kính bắt đầu lùi, sao sáng, tên hiện, hết đoạn phim
const AT = { gone: 0.9, star: 3.7, name: 4.4, end: 10 }, ZOOM = 5.2;
const KIEU = ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'];
// Màu ánh sáng của cây: [hạt và cành, quầng sáng dưới gốc]
const MAU = [[[1, .74, .38], [1, .86, .72]], [[.45, .78, 1], [.7, .88, 1]], [[1, .52, .72], [1, .74, .86]], [[.42, .95, .62], [.76, 1, .84]]];
const R = h => 0.41 * Math.pow(1 - h, 0.92) + 0.012, Y = h => -0.52 + 1.24 * h; // bán kính tán và độ cao, h từ 0 (gốc) tới 1 (ngọn)
const HOME = { h: 0.4, size: 0.1 };
const ICON = { mau: '<circle cx="12" cy="8.500" r="4.500"/><circle cx="8" cy="15" r="4.500"/><circle cx="16" cy="15" r="4.500"/>', rung: '<path d="M12 4l5 7h-3l4 6H6l4-6H7zM12 17v3M3 9q-1.500 3 0 6M21 9q1.500 3 0 6"/>', bang: '<path d="M3 9q4.500-5 9 0t9 0M3 16q4.500-5 9 0t9 0"/>', tron: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>' };

// hinh: canvas vuông đã cắt viền, móc treo nằm giữa mép trên. sound: bộ nhạc của trang. xong: gọi khi bấm Tiếp tục. Máy không vẽ được thì báo lỗi hoặc trả về null để đi thẳng tới cảnh kết
export function cayAnh({ hinh, name, sound, calm = false, xong }) {
const box = el('section', 'cay-anh'), cv = el('canvas'), title = el('h2', 'sr', C.tieuDe), tip = el('p', 'goi-y', C.goiY), row = el('div', 'cay-nut'), tools = el('div', 'tron-nut');
const gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) return null;
title.tabIndex = -1; cv.setAttribute('aria-hidden', 'true');
const small = Math.min(screen.width, screen.height) < 600, N = Math.round((small ? 9000 : 14000) * [0.6, 0.8, 1][quality.level]), NAME_N = small ? 11000 : 16000;
const rnd = (seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647)(20261225), gauss = () => (rnd() + rnd() + rnd() - 1.5) * 0.82;

// ---- Shader dùng chung. cam: ống kính nhìn vào đâu (x, y) và phóng mấy lần (z). ry: góc xoay cây, lean: cây nghiêng khi bị rung
const COMMON = `#version 300 es
precision highp float;
uniform float T, aspect, S, px, up, ry, lean; uniform vec3 cam, tint, glow;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
vec4 clip(vec3 p) { p.xy = (p.xy - cam.xy) * cam.z; float k = 3.2 / (3.2 - p.z); return vec4(p.x * k * S / aspect, p.y * k * S + up / cam.z, 0., 1.); }
vec3 turn(vec3 p) { float c = cos(ry), s = sin(ry); p = vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c); p.x += lean * (p.y + .52); return p; }
float reveal(vec3 p, float late) { return smoothstep(0., .7, T - ${AT.gone.toFixed(2)} - length(p.xy - vec2(0., ${Y(HOME.h).toFixed(3)})) * 1.9 - late * .7); } // hiện dần từ tấm hình đầu tiên lan ra
`;
const FRAG_DOT = `#version 300 es
precision highp float; in vec4 v; in float solid; out vec4 o;
void main() { float d = length(gl_PointCoord - .5) * 2.; float a = (1. - smoothstep(.05, 1., d)) * .5 + (1. - smoothstep(.25, .62, d)) * .75; a = min(a, 1.) * v.a; if (a < .01) discard; vec3 c = mix(v.rgb, vec3(1.), (1. - smoothstep(0., .4, d)) * .5 * (1. - solid)); o = vec4(c * a, a * mix(.12, .92, solid)); }`;
const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); return s; };
const prog = (vs, fs) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const k = gl.getActiveUniform(p, i).name; u[k] = gl.getUniformLocation(p, k); } return { p, u }; };

// Trời đêm xanh thẳm có tinh vân, và vòng sáng tròn dưới gốc cây
const SKY = prog(`#version 300 es
in vec2 a; out vec2 q; void main() { q = a; gl_Position = vec4(a, 0., 1.); }`, COMMON + `in vec2 q; out vec4 o; uniform float lit;
void main() {
  vec2 p = vec2(q.x * aspect, q.y - up / cam.z) / S, w = p / mix(1., cam.z, .25) + cam.xy * .6; float y = q.y * .5 + .5;
  vec3 c = mix(vec3(.075, .06, .15), vec3(.02, .035, .10), smoothstep(0., .8, y));
  float n = noise(w * 1.7 + vec2(T * .015, 3.)) * .6 + noise(w * 4.1 - vec2(T * .02, 0.)) * .3 + noise(w * 9.) * .1, m = noise(w * 1.2 + vec2(8., T * .012));
  c += vec3(.10, .24, .52) * smoothstep(.42, .85, n) * (.5 + y * .8) + vec3(.30, .12, .36) * smoothstep(.5, .95, m * .6 + n * .5) * (1.1 - y);
  vec2 g = w * 30., id = floor(g); float s = hash(id + 7.); vec2 off = fract(g) - .5 - (vec2(hash(id), hash(id + 3.)) - .5) * .7;
  if (s > .84) c += vec3(.85, .92, 1.) * smoothstep(.10, .0, length(off)) * (.3 + .7 * pow(.5 + .5 * sin(T * 1.5 + s * 90.), 2.));
  vec2 r = ((p / cam.z + cam.xy) - vec2(0., -.565)) / vec2(.50, .082); float d = length(r), rim = exp(-pow((d - 1.) * 7., 2.)), wisp = .65 + .5 * noise(vec2(atan(r.y, r.x) * 5., T * .5));
  c = mix(c, vec3(.24, .10, .06) * tint * 1.5, smoothstep(1.02, .8, d) * .75 * lit); c += glow * (rim * wisp * .95 + exp(-max(0., d - 1.) * 3.2) * step(1., d) * .20) * lit;
  c += glow * .32 * smoothstep(-.62, -1.15, p.y) * noise(vec2(p.x * 2.2 + T * .05, p.y * 5.)) * lit;
  c += tint * lit * (.13 * exp(-length((p - vec2(0., .02)) * vec2(1.7, .9)) * 2.4) + .20 * exp(-abs(p.x) * 26.) * smoothstep(.7, 1.1, p.y));
  o = vec4(c + (hash(gl_FragCoord.xy) - .5) / 160., 1.);
}`);

// Thân và cành: những vệt sáng mảnh
const LINE = prog(COMMON + `in vec2 a; in vec4 iA, iB; out float e; out vec4 v;
void main() { vec3 A = turn(iA.xyz), B = turn(iB.xyz), P = mix(A, B, a.x * .5 + .5); vec4 p = clip(A), q = clip(B), m = clip(P); vec2 d = normalize((q.xy - p.xy) * vec2(aspect, 1.) + 1e-5); float w = iA.w * mix(1., .3, a.x * .5 + .5) * S * cam.z + 1.6 / px;
  gl_Position = vec4(m.xy + vec2(-d.y / aspect, d.x) * a.y * w, 0., 1.); e = a.y; v = vec4(tint * vec3(1., .72, .5), reveal(P, iB.w) * mix(.3, .95, smoothstep(-.35, .25, P.z)) * (.75 + .25 * sin(T * 1.7 + iB.w * 30.)) * mix(1., .35, a.x * .5 + .5)); }`,
`#version 300 es
precision highp float; in float e; in vec4 v; out vec4 o; void main() { float k = exp(-e * e * 9.) + .35 * exp(-e * e * 2.2); o = vec4(v.rgb * k * v.a, k * v.a * .2); }`);

// Hạt lấp lánh quanh cành. aCol.a: 0 đổi theo màu cây, 1 giữ màu riêng (trắng, xanh băng)
const TREE = prog(COMMON + `in vec4 aPos, aCol, aSeed; out vec4 v; out float solid;
void main() { vec3 p = turn(aPos.xyz + vec3(sin(T * .7 + aSeed.x * 40.), sin(T * .9 + aSeed.y * 40.), 0.) * .004); float tw = .25 + .75 * pow(.5 + .5 * sin(T * (1. + aSeed.y * 3.4) + aSeed.x * 60.), 2.);
  gl_Position = clip(p); gl_PointSize = max(1.5, aPos.w * px * S * sqrt(cam.z) * 3.2 / (3.2 - p.z)); solid = .02; v = vec4(mix(tint, aCol.rgb, aCol.a), reveal(p, aSeed.z) * tw * mix(.35, 1., smoothstep(-.35, .25, p.z))); }`, FRAG_DOT);

// Đồ treo: hình đã cắt, chuông vàng, bông tuyết. Mỗi món là một tấm luôn quay mặt về người xem, đung đưa quanh cái móc
const ORN = prog(COMMON + `in vec2 a; in vec4 iAt, iHow; out vec2 uv; out vec2 how; void main() { float s = iAt.w, c = cos(iHow.x), n = sin(iHow.x); vec2 q = vec2(a.x, a.y - 1.) * s; q = vec2(q.x * c - q.y * n, q.x * n + q.y * c); gl_Position = clip(vec3(iAt.xy + q, iAt.z));
  vec2 t = vec2(a.x, -a.y) * .5 + .5; float k = iHow.y; uv = k < .5 ? t * vec2(.5, 1.) : vec2(.5 + (k - 1.) * .25, 0.) + t * vec2(.25, .5); how = iHow.zw; }`,
COMMON + `in vec2 uv, how; out vec4 o; uniform sampler2D tex; void main() { vec4 c = texture(tex, uv); o = vec4(c.rgb * how.x, c.a) * how.y; }`);

// Ruy băng voan quấn quanh cây, mép sáng, vẽ phần sau trước, phần trước sau
const BAND = prog(COMMON + `in vec2 a; uniform float on; out vec3 q; out float z; void main() { float u = a.x, h = .015 + .955 * u, g = u * 34.5 + .8, r = .45 * pow(1. - h, .92) + .022, tw = sin(u * 26. + T * .8) * .55 + .25, w = .036 * (1. - .62 * u) * (1. + 1.1 * smoothstep(.05, 0., u));
  vec3 p = vec3(cos(g) * r, -.53 + 1.25 * h, sin(g) * r) + vec3(cos(g) * sin(tw), cos(tw), sin(g) * sin(tw)) * a.y * w; p.y += sin(u * 60. + T) * .004; p = turn(p); z = p.z; q = vec3(u, a.y, reveal(p, .4) * on); gl_Position = clip(p); }`,
COMMON + `in vec3 q; in float z; out vec4 o; uniform float side; void main() { if (z * side < 0.) discard; float e = abs(q.y), k = .10 + .55 * smoothstep(.86, 1., e) + .16 * pow(.5 + .5 * sin(q.x * 90. - T * .9 + q.y * 1.4), 6.) + .05 * noise(vec2(q.x * 300., q.y * 5.)); float a = k * q.z * (side < 0. ? .45 : 1.); o = vec4(mix(vec3(.82, .92, 1.), glow, .4) * a, a * .55); }`);

const NAME = prog(COMMON + `in vec4 aTo, aSeed; out vec4 v; out float solid; uniform vec2 at; uniform float scale;
void main() {
  float b = clamp((T - (${AT.name.toFixed(2)} + (aTo.x * .5 + .5) * .9 + aSeed.y * .45)) / 1.15, 0., 1.), e = 1. - pow(1. - b, 3.);
  vec3 from = vec3((aSeed.xz - .5) * .07 + vec2(0., .768), 0.), to = vec3(at + aTo.xy * scale, 0.);
  float side = aTo.x < 0. ? -1. : 1.; vec3 m = vec3(side * (.36 + .22 * aSeed.w), mix(.3, -.3, aSeed.z), .25 * (aSeed.x - .5));
  vec3 p = mix(mix(from, m, e), mix(m, to, e), e); p.xy += (aSeed.xy - .5) * .05 * (1. - e) + vec2(sin(T * 2. + aSeed.x * 30.), cos(T * 1.7 + aSeed.y * 30.)) * .0012;
  gl_Position = clip(p); gl_PointSize = max(1.5, mix(.0075, .0052 + .003 * aSeed.w, e) * px * S);
  solid = mix(.05, .7, e); float tw = .85 + .15 * sin(T * 3. + aSeed.x * 60.);
  v = vec4(mix(tint, mix(vec3(1., .97, .93), mix(tint, vec3(1.), .3), step(.8, aSeed.z)), e) * tw, step(.001, b));
}`, FRAG_DOT);
const TEXT = prog(COMMON + `in vec2 a; out vec2 uv; uniform vec2 at, half_; void main() { uv = a * .5 + .5; gl_Position = clip(vec3(at + a * half_, 0.)); }`,
COMMON + `in vec2 uv; out vec4 o; uniform sampler2D tex; uniform float from; void main() { float k = smoothstep(from + uv.x * .7, from + uv.x * .7 + .5, T); o = texture(tex, vec2(uv.x, 1. - uv.y)) * k; }`);

// Ngôi sao tám cánh trên ngọn, lóe lên rồi vòng sáng lan ra
const FLARE = prog(COMMON + `in vec2 a; out vec2 q; void main() { q = a; gl_Position = clip(vec3(vec2(lean * 1.29, .768) + a * .85, 0.)); }`,
COMMON + `in vec2 q; out vec4 o; uniform float lit;
float ray(vec2 p, float l, float w) { return exp(-abs(p.x) * l) * exp(-abs(p.y) * w * (1. + abs(p.x) * 14.)); }
void main() { float d = length(q), t = T - ${AT.star.toFixed(2)}; if (t < 0.) discard; float hit = exp(-t * 2.4), on = .72 + .12 * sin(T * 2.3); vec2 r = vec2(q.x + q.y, q.x - q.y) * .7071;
  float star = ray(q, 8., 100.) + ray(q.yx, 6., 100.) + .7 * (ray(r, 17., 110.) + ray(r.yx, 17., 110.)), core = exp(-d * 26.) * 1.3 + exp(-d * 6.) * .2, ring = exp(-pow((d - t * .75) * 20., 2.)) * exp(-t * 2.1) * .7;
  float fade = smoothstep(1., .7, d); o = vec4(mix(tint, vec3(1.), .45 * core + .25) * ((core + star) * (on + hit * 1.5) + ring) * fade, 0.); }`);
const SNOW = prog(COMMON + `in vec4 aSeed; out vec4 v; out float solid; uniform float more;
void main() { float z = aSeed.z, sp = .05 + .09 * z; vec2 p = vec2((aSeed.x * 2. - 1.) * aspect * 1.1 + sin(T * (.4 + aSeed.w) + aSeed.y * 40.) * .03, 1.1 - 2.2 * fract(aSeed.y + T * sp)); gl_Position = vec4(p.x / aspect, p.y, 0., 1.); gl_PointSize = (.004 + .011 * z * z) * px; solid = .4; v = vec4(vec3(.95, .98, 1.), (.2 + .5 * z) * more); }`, FRAG_DOT);

// ---- Hình cây
const pos = new Float32Array(N * 4), col = new Uint8Array(N * 4), seed = new Float32Array(Math.max(N, NAME_N, 420) * 4), lines = [], hang = [];
for (let k = 0; k < seed.length; k++) seed[k] = rnd();
const branch = (x0, y0, z0, x1, y1, z1, w) => lines.push(x0, y0, z0, w, x1, y1, z1, rnd());
for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, b = a + 0.9; for (let k = 0; k < 4; k++) { const p = k / 4, q = (k + 1) / 4, r = v => 0.012 * (1 - v) + 0.002; branch(Math.cos(a + b * p) * r(p), -0.55 + 1.27 * p, Math.sin(a + b * p) * r(p), Math.cos(a + b * q) * r(q), -0.55 + 1.27 * q, Math.sin(a + b * q) * r(q), 0.005 * (1.2 - p)); } } // thân xoắn từ sáu sợi sáng
const twigs = []; for (let i = 0; i < 92; i++) { const h = 0.02 + 0.9 * Math.pow(i / 92, 1.15), g = i * 2.39996, r = R(h) * (0.82 + 0.3 * rnd()), y = Y(h), dy = 0.02 - 0.07 * R(h) / 0.41; branch(0, y + 0.02, 0, Math.cos(g) * r, y + dy, Math.sin(g) * r, 0.0036); twigs.push([h, g, r, y, dy]); if (i % 2) { const k = 0.55, s = (i % 4 > 1 ? 1 : -1) * 0.42; branch(Math.cos(g) * r * k, y + 0.02 + (dy - 0.02) * k, Math.sin(g) * r * k, Math.cos(g + s) * r * 0.95, y + dy + 0.03, Math.sin(g + s) * r * 0.95, 0.0024); } }
for (let i = 0; i < N; i++) {
  let x, y, z, size = 0.006 + 0.012 * rnd() ** 3; const kind = rnd();
  if (i < N * 0.62) { const [, g, r, y0, dy] = twigs[Math.floor(rnd() * twigs.length)], k = Math.pow(rnd(), 0.6) * 1.05, j = 0.012 + 0.03 * k; x = Math.cos(g) * r * k + gauss() * j; y = y0 + 0.02 + (dy - 0.02) * k + gauss() * j; z = Math.sin(g) * r * k + gauss() * j; } // bám theo cành
  else if (i < N * 0.84) { const h = 1 - Math.sqrt(rnd()) * 0.99, g = rnd() * TAU, r = R(h) * (0.5 + 0.6 * rnd()); x = Math.cos(g) * r; y = Y(h) + gauss() * 0.02; z = Math.sin(g) * r; size *= 0.8; }
  else { const g = rnd() * TAU, r = 0.5 + gauss() * 0.045; x = Math.cos(g) * r; y = -0.565 + Math.abs(gauss()) * 0.03; z = Math.sin(g) * r; size *= 0.75; } // vòng tròn dưới gốc
  if (rnd() < 0.012) size = 0.045; // vài đốm to như bóng đèn
  pos.set([x, y, z, size], i * 4); col.set(kind < 0.62 ? [0, 0, 0, 0] : kind < 0.84 ? [255, 246, 226, 255] : [150, 214, 255, 255], i * 4);
}
const to0 = Math.max(0.95, Math.min(1.6, Math.sqrt(0.42 / (hinh.phu || 0.42)))); // hình dẹt hoặc nhỏ thì treo to hơn cho rõ mặt
const RY0 = 0.4, front = Math.PI / 2 - 0.0 + RY0; // góc trên cây mà lúc đầu quay đúng về người xem
hang.push({ kind: 0, h: HOME.h, g: front, r: R(HOME.h) * 1.04, size: HOME.size, ph: 0 });
for (let i = 0; i < 40; i++) { const h = 0.085 + 0.8 * Math.pow((i + 0.5) / 40, 1.2), g = front + 1.1 + i * 2.39996; hang.push({ kind: 0, h, g, r: R(h) * (1 + 0.1 * rnd()), size: (0.042 + 0.02 * rnd()) * (1.2 - 0.6 * h) * (i % 3 ? 1 : 1.35) * to0, ph: rnd() * TAU }); }
for (let i = 0; i < 12; i++) { const h = 0.06 + 0.8 * (i + 0.5) / 12, g = front + 0.5 + i * 2.1; hang.push({ kind: 1, h, g, r: R(h) * 1.06, size: 0.026, ph: rnd() * TAU }); }
for (let i = 0; i < 18; i++) { const h = 0.03 + 0.88 * (i + 0.5) / 18, g = front + 2.4 + i * 1.7; hang.push({ kind: 2, h, g, r: R(h) * 1.08, size: 0.03, ph: rnd() * TAU }); }

// ---- Bộ đệm
const buf = (data, usage = gl.STATIC_DRAW) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, usage); return b; };
// list: [tên, bộ đệm, số phần tử, kiểu, bước nhảy, lệch, mỗi món một lần]
const vao = (P, list) => { const a = gl.createVertexArray(); gl.bindVertexArray(a); for (const [k, b, n, type = gl.FLOAT, stride = 0, off = 0, each = 0] of list) { const l = gl.getAttribLocation(P.p, k); if (l < 0) continue; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, type, type !== gl.FLOAT, stride, off); if (each) gl.vertexAttribDivisor(l, 1); } gl.bindVertexArray(null); return a; };
const BAND_N = 420, strip = new Float32Array((BAND_N + 1) * 4); for (let i = 0; i <= BAND_N; i++) strip.set([i / BAND_N, -1, i / BAND_N, 1], i * 4);
const quad = buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])), bSeed = buf(seed), bLine = buf(new Float32Array(lines)), nameTo = new Float32Array(NAME_N * 4), bName = buf(nameTo), items = new Float32Array(hang.length * 8), bItem = buf(items, gl.DYNAMIC_DRAW);
const V = { sky: vao(SKY, [['a', quad, 2]]), text: vao(TEXT, [['a', quad, 2]]), flare: vao(FLARE, [['a', quad, 2]]), snow: vao(SNOW, [['aSeed', bSeed, 4]]), band: vao(BAND, [['a', buf(strip), 2]]),
  line: vao(LINE, [['a', quad, 2], ['iA', bLine, 4, gl.FLOAT, 32, 0, 1], ['iB', bLine, 4, gl.FLOAT, 32, 16, 1]]), tree: vao(TREE, [['aPos', buf(pos), 4], ['aCol', buf(col), 4, gl.UNSIGNED_BYTE], ['aSeed', bSeed, 4]]),
  orn: vao(ORN, [['a', quad, 2], ['iAt', bItem, 4, gl.FLOAT, 32, 0, 1], ['iHow', bItem, 4, gl.FLOAT, 32, 16, 1]]), name: vao(NAME, [['aTo', bName, 4], ['aSeed', bSeed, 4]]) };
const ornLoc = [['iAt', 0], ['iHow', 16]].map(([k, off]) => [gl.getAttribLocation(ORN.p, k), off]);
const tex = mip => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
const upload = (t, c) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); };
const tOrn = tex(true), tSmall = tex(), tName = tex();
{ // một tấm chung: hình cắt bên trái, chuông và bông tuyết bên phải
  const c = el('canvas'), x = c.getContext('2d'); c.width = 2048; c.height = 1024; x.imageSmoothingQuality = 'high'; x.drawImage(hinh, 12, 4, 1000, 1000);
  x.translate(1280, 0); x.lineCap = 'round'; x.strokeStyle = '#ffd98a'; x.lineWidth = 9; x.beginPath(); x.moveTo(0, 6); x.lineTo(0, 120); x.stroke(); let g = x.createRadialGradient(-60, 230, 10, 0, 280, 210); g.addColorStop(0, '#fff6cf'); g.addColorStop(0.35, '#ffc94d'); g.addColorStop(1, '#8a4c08');
  x.fillStyle = g; x.beginPath(); x.moveTo(-26, 128); x.quadraticCurveTo(0, 104, 26, 128); x.quadraticCurveTo(120, 160, 128, 330); x.quadraticCurveTo(134, 390, 176, 420); x.lineTo(-176, 420); x.quadraticCurveTo(-134, 390, -128, 330); x.quadraticCurveTo(-120, 160, -26, 128); x.fill(); x.fillStyle = '#7a4206'; x.beginPath(); x.ellipse(0, 420, 176, 26, 0, 0, TAU); x.fill(); x.fillStyle = '#ffd98a'; x.beginPath(); x.arc(0, 446, 34, 0, TAU); x.fill();
  x.translate(512, 0); x.strokeStyle = '#dff3ff'; x.shadowColor = '#7cc8ff'; x.shadowBlur = 26; x.lineWidth = 5; x.beginPath(); x.moveTo(0, 6); x.lineTo(0, 90); x.stroke(); x.translate(0, 280); x.lineWidth = 15; for (let i = 0; i < 6; i++) { x.rotate(TAU / 6); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -176); for (const [p, q] of [[70, 44], [120, 40]]) for (const s of [-1, 1]) { x.moveTo(0, -p); x.lineTo(s * q, -p - q * 0.8); } x.stroke(); }
  upload(tOrn, c); gl.generateMipmap(gl.TEXTURE_2D);
}
let nameHalf = [0.4, 0.1];
function setName(s) {
  const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); let z = 150; const f = () => (x.font = `${z}px "Cherry Bomb One", sans-serif`); f(); while (x.measureText(s).width > 980 && z > 40) { z -= 4; f(); }
  const w = c.width = Math.max(60, Math.ceil(x.measureText(s).width) + 40), h = c.height = Math.ceil(z * 1.75); f(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff6f2'; x.fillText(s, w / 2, h / 2);
  const D = x.getImageData(0, 0, w, h).data, on = []; for (let y = 0; y < h; y += 2) for (let X = 0; X < w; X += 2) if (D[(y * w + X) * 4 + 3] > 120) on.push([X, y]);
  const half = Math.min(0.46, 0.115 * w / z * 0.5), k = half / (w / 2); nameHalf = [half, h / 2 * k];
  for (let i = 0; i < NAME_N; i++) { const p = on[Math.floor(rnd() * on.length)] || [w / 2, h / 2]; nameTo.set([(p[0] + rnd() * 2 - w / 2) / (w / 2), -(p[1] + rnd() * 2 - h / 2) / (w / 2), 0, 0], i * 4); }
  gl.bindBuffer(gl.ARRAY_BUFFER, bName); gl.bufferSubData(gl.ARRAY_BUFFER, 0, nameTo);
  x.clearRect(0, 0, w, h); x.shadowColor = 'rgba(255,190,90,.9)'; x.shadowBlur = 16; x.fillStyle = 'rgba(255,240,222,.9)'; x.fillText(s, w / 2, h / 2); upload(tName, c);
}
function setSmall() { const c = document.createElement('canvas'); c.width = 900; c.height = 110; const x = c.getContext('2d'); x.font = '700 60px "Baloo 2", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = 'rgba(27,15,51,.9)'; x.shadowBlur = 14; x.fillStyle = '#ffdf9e'; x.fillText(C.chuc, 450, 56); upload(tSmall, c); }

// ---- Khung hình. Máy vẽ không kịp thì giảm độ nét từng nấc
let T = calm ? AT.end : 0, last = 0, ry = RY0, vy = 0, W = 1, H = 1, recording = false, res = 1, slowN = 0, slowT = 0, rungAt = -9, mau = 0, bang = 1, bangTo = 1, chon = -1, to = 0, view = null;
const mauNow = MAU[0].map(c => [...c]);
function fit() { if (recording) { cv.width = 720; cv.height = 1280; } else { const d = Math.min(small ? 2 : 1.75, devicePixelRatio || 1) * res; cv.width = Math.round(innerWidth * d); cv.height = Math.round(innerHeight * d); } W = cv.width; H = cv.height; }
const nghieng = () => { const a = T - rungAt; return a < 0 || a > 2.6 ? 0 : Math.sin(a * 11) * 0.15 * Math.exp(-a * 1.7); };
// Chỗ của từng món sau khi xoay và nghiêng, xếp từ xa tới gần
function place(lean, near) {
  const c = Math.cos(ry), s = Math.sin(ry), L = hang.map((o, i) => { const x0 = Math.cos(o.g) * o.r, z0 = Math.sin(o.g) * o.r, y = Y(o.h), z = -x0 * s + z0 * c; return { o, i, x: x0 * c + z0 * s + lean * (y + 0.52), y, z, a: (calm ? 0 : Math.sin(T * 1.3 + o.ph) * 0.07 + (i ? 0 : Math.sin(T * 3.1) * 0.2 * Math.exp(-T * 1.1))) - lean * 3.2 * (0.7 + 0.5 * Math.sin(o.ph)), s: o.size, k: 0.42 + 0.58 * cl((z + 0.3) / 0.5), show: i ? cl((T - AT.gone - Math.hypot(x0 * c + z0 * s, y - Y(HOME.h)) * 1.9 - 0.25) / 0.6) : cl(T / 0.35) }; });
  L.sort((p, q) => p.z - q.z); if (near >= 0 && to > 0.001) { const k = L.findIndex(q => q.i === near), q = L.splice(k, 1)[0], e = to * to * (3 - 2 * to); q.x += (0 - q.x) * e; q.y += (0.36 - q.y) * e; q.z += (0.62 - q.z) * e; q.s += (0.31 - q.s) * e; q.a *= 1 - e * 0.6; q.k += (1.06 - q.k) * e; for (const p of L) p.k *= 1 - 0.45 * e; L.push(q); }
  return L;
}
function draw(dt = 0) {
  // màn dọc: nâng và thu cây vừa đủ để tên nằm trên hàng nút
  const aspect = W / H, foot = !recording && aspect < 1.1 ? 176 / innerHeight : 0, S = Math.min(1, aspect / 0.5, (1.95 - foot) / 1.74), up = recording ? 0.01 : Math.max(aspect < 0.62 ? 0 : 0.045, foot ? foot - 1 + (0.8 + nameHalf[1]) * S : 0), lit = cl((T - AT.star + 0.4) / 1.1);
  const z = cl((T - AT.gone) / (AT.star - AT.gone)), e = z * z * z * (z * (z * 6 - 15) + 10), zoom = Math.exp(Math.log(ZOOM) * (1 - e)), cam = [0, (Y(HOME.h) - HOME.size * 1.05) * (1 - e), zoom], lean = nghieng(); view = { aspect, S, up, zoom };
  bang += (bangTo - bang) * Math.min(1, dt * 4); to += ((chon >= 0 && !tha ? 1 : 0) - to) * Math.min(1, dt * 7); if (tha && to < 0.01) { chon = -1; tha = false; to = 0; } MAU[mau].forEach((c, i) => c.forEach((v, j) => { mauNow[i][j] += (v - mauNow[i][j]) * Math.min(1, dt * 3); }));
  const use = (P, a) => { gl.useProgram(P.p); gl.bindVertexArray(a); for (const [k, v] of [['T', T], ['aspect', aspect], ['S', S], ['px', H / 2], ['up', up], ['lit', lit], ['ry', ry], ['lean', lean]]) if (P.u[k]) gl.uniform1f(P.u[k], v); if (P.u.cam) gl.uniform3f(P.u.cam, ...cam); if (P.u.tint) gl.uniform3f(P.u.tint, ...mauNow[0]); if (P.u.glow) gl.uniform3f(P.u.glow, ...mauNow[1]); };
  const band = side => { if (bang < 0.02) return; use(BAND, V.band); gl.uniform1f(BAND.u.on, bang); gl.uniform1f(BAND.u.side, side); gl.drawArrays(gl.TRIANGLE_STRIP, 0, (BAND_N + 1) * 2); };
  gl.viewport(0, 0, W, H); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
  use(SKY, V.sky); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  use(SNOW, V.snow); gl.uniform1f(SNOW.u.more, 1); gl.drawArrays(gl.POINTS, 0, 150);
  band(-1); use(LINE, V.line); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, lines.length / 8); use(TREE, V.tree); gl.drawArrays(gl.POINTS, 0, N);
  const L = place(lean, chon); L.forEach((q, i) => items.set([q.x, q.y, q.z, q.s, q.a, q.o.kind, q.k, q.show], i * 8)); gl.bindBuffer(gl.ARRAY_BUFFER, bItem); gl.bufferSubData(gl.ARRAY_BUFFER, 0, items);
  const back = L.findIndex(q => q.z > 0.1), draws = (from, n) => { if (n < 1) return; use(ORN, V.orn); gl.bindTexture(gl.TEXTURE_2D, tOrn); gl.bindBuffer(gl.ARRAY_BUFFER, bItem); for (const [l, off] of ornLoc) { gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 32, off + from * 32); } gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); };
  const big = chon >= 0 && to > 0.001 ? 1 : 0; draws(0, back); band(1); draws(back, L.length - back - big);
  if (T > AT.star) { use(FLARE, V.flare); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  if (T > AT.name) {
    const at = [0, -0.80];
    use(TEXT, V.text); gl.uniform2f(TEXT.u.at, 0, at[1] + 0.118); gl.uniform2f(TEXT.u.half_, 0.33, 0.0403); gl.uniform1f(TEXT.u.from, AT.name + 0.1); gl.bindTexture(gl.TEXTURE_2D, tSmall); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.uniform2f(TEXT.u.at, ...at); gl.uniform2f(TEXT.u.half_, ...nameHalf); gl.uniform1f(TEXT.u.from, AT.name + 1.5); gl.bindTexture(gl.TEXTURE_2D, tName); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    use(NAME, V.name); gl.uniform2f(NAME.u.at, ...at); gl.uniform1f(NAME.u.scale, nameHalf[0]); gl.drawArrays(gl.POINTS, 0, NAME_N);
  }
  use(SNOW, V.snow); gl.uniform1f(SNOW.u.more, 1); gl.drawArrays(gl.POINTS, 150, 80); const roi = Math.max(0, 1 - (T - rungAt) / 4.5); if (roi && T > rungAt) { gl.uniform1f(SNOW.u.more, roi); gl.drawArrays(gl.POINTS, 230, 190); } // rung cây thì tuyết rơi dày một lúc
  if (big) draws(L.length - 1, 1);
}
function loop(now) {
  if (!box.isConnected) return don(); requestAnimationFrame(loop);
  const raw = (now - last) / 1000, dt = Math.min(0.05, raw); last = now; if (document.hidden) return;
  slowN++; slowT += raw; if (raw > 0.4) slowN = slowT = 0; else if (slowT > 0.8) { if (slowN / slowT < 32 && res > 0.5 && !recording && T > AT.gone) { res *= 0.75; fit(); } slowN = slowT = 0; }
  T += dt; if (!drag && T > AT.gone) { vy *= Math.exp(-dt * 1.6); ry += (vy + (calm || chon >= 0 ? 0 : 0.26 * cl((T - AT.gone) / 2))) * dt; }
  draw(dt); if (!recording) { box.classList.toggle('co', T > 2.4); box.classList.toggle('du', T > AT.name + 2); }
}

// ---- Kéo để xoay, chạm vào hình để xem to
let drag = null, tha = false;
// Món nào nằm dưới ngón tay, gần người xem nhất. Hình nhỏ được nới vùng chạm
function trung(px2, py) {
  const r = cv.getBoundingClientRect(), { aspect, S, up } = view, L = place(nghieng(), -1), X = ((px2 - r.left) / r.width * 2 - 1) * aspect, Yy = 1 - (py - r.top) / r.height * 2;
  for (let i = L.length - 1; i >= 0; i--) { const q = L[i]; if (q.o.kind || q.z < -0.05) continue; const k = 3.2 / (3.2 - q.z) * S, half = Math.max(q.s * k, 44 / r.height); if (Math.abs(X - q.x * k) < half && Math.abs(Yy - up - (q.y - q.s) * k) < half * 1.1) return q.i; } return -1;
}
cv.onpointerdown = e => { drag = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0, id: e.pointerId }; vy = 0; try { cv.setPointerCapture(e.pointerId); } catch {} };
cv.onpointermove = e => { if (!drag || drag.id !== e.pointerId) return; const dx = e.clientX - drag.x, now = performance.now(); if (chon < 0) { ry += dx * 0.008; vy = vy * 0.6 + dx * 0.008 / Math.max(0.008, (now - drag.t) / 1000) * 0.4; } drag.moved += Math.abs(dx); drag.x = e.clientX; drag.t = now; };
cv.onpointerup = cv.onpointercancel = e => {
  if (e.type === 'pointerup' && drag && drag.moved < 8 && T > AT.star + 0.6 && !recording) {
    if (box.classList.contains('tron')) thoat(); else if (chon >= 0) { tha = true; ting(79); } else { const i = trung(e.clientX, e.clientY); if (i >= 0) { chon = i; tha = false; ting(84); } }
  }
  vy = Math.max(-6, Math.min(6, vy)); drag = null;
};
// Bốn nút tròn như trong video mẫu
const nutTron = (k, f) => { const b = button('', () => f(b)); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`; b.setAttribute('aria-label', C[k]); b.title = C[k]; tools.append(b); return b; };
nutTron('mau', () => { mau = (mau + 1) % MAU.length; ting(76 + mau * 3); });
nutTron('rung', b => { rungAt = T; leng(); try { navigator.vibrate?.([30, 40, 30]); } catch {} b.setAttribute('aria-pressed', 'true'); setTimeout(() => b.removeAttribute('aria-pressed'), 1600); });
nutTron('bang', b => { bangTo = bangTo ? 0 : 1; b.setAttribute('aria-pressed', String(!bangTo)); ting(72); });
// iPhone không có toàn màn hình cho trang web, nên ít nhất cũng giấu hết nút để ngắm trọn cây
nutTron('tron', () => { box.classList.add('tron'); box.requestFullscreen?.().catch(() => {}); });
function thoat() { box.classList.remove('tron'); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }
const onFull = () => { if (!document.fullscreenElement) box.classList.remove('tron'); }; document.addEventListener('fullscreenchange', onFull);

// ---- Hộp nhạc tự chơi: câu đầu bài Đêm thánh vô cùng (nhạc cổ, hết bản quyền), tiếng lấp lánh lúc cây hiện ra, hợp âm lúc sao sáng.
// Đi qua âm lượng chung của trang nên nút tắt nhạc vẫn có tác dụng; nhánh tap để thu vào video
const ac = sound?.ctx; let bus, tap;
if (ac) { bus = ac.createGain(); bus.gain.value = 0.5; const d = ac.createDelay(1), f = ac.createGain(), l = ac.createBiquadFilter(); d.delayTime.value = 0.27; f.gain.value = 0.34; l.type = 'lowpass'; l.frequency.value = 2600; bus.connect(d); d.connect(l); l.connect(f); f.connect(d); tap = ac.createMediaStreamDestination?.(); for (const o of [bus, f]) { o.connect(sound.master); if (tap) o.connect(tap); } }
const hz = n => 440 * 2 ** ((n - 69) / 12);
let voices = [];
function bell(n, at, v = 0.2, len = 1.6) { for (const [m, k, d] of [[1, 1, len], [2.756, 0.32, len * 0.35], [5.4, 0.12, 0.12]]) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = hz(n) * m; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v * k, at + 0.004); g.gain.exponentialRampToValueAtTime(0.0004, at + d); o.connect(g).connect(bus); o.start(at); o.stop(at + d + 0.05); voices.push(o); } }
function hiss(at, len, from, to, v) { const n = ac.sampleRate * len, b = ac.createBuffer(1, n, ac.sampleRate), D = b.getChannelData(0); for (let i = 0; i < n; i++) D[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(from, at); f.frequency.exponentialRampToValueAtTime(to, at + len); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + len * 0.4); g.gain.linearRampToValueAtTime(0, at + len); s.connect(f).connect(g).connect(bus); s.start(at); voices.push(s); }
function score() {
  if (!ac) return;
  voices.forEach(o => { try { o.stop(); } catch {} }); voices = []; const t = ac.currentTime + 0.05, q = 0.42;
  let at = t + 0.2; for (const [n, d] of [[67, 1.5], [69, 0.5], [67, 1], [64, 3], [67, 1.5], [69, 0.5], [67, 1], [64, 3], [74, 2], [74, 1], [71, 3], [72, 2], [72, 1], [67, 3]]) { if (at - t < AT.end - 0.6) bell(n + 5, at, 0.17, 1.8); at += d * q; }
  for (const [n, k] of [[48, 0], [55, 3], [48, 6], [55, 9], [43, 12], [50, 15], [48, 18], [55, 21]]) bell(n + 5, t + 0.2 + k * q, 0.16, 2.4);
  hiss(t + AT.gone, 2.4, 900, 5200, 0.10); for (let i = 0; i < 26; i++) bell(84 + [0, 2, 4, 7, 9, 12][i % 6], t + AT.gone + 0.2 + i * 0.085 + Math.random() * 0.04, 0.025, 0.5);
  [60, 64, 67, 72, 76].forEach((n, i) => bell(n + 5, t + AT.star + i * 0.035, 0.16, 3)); hiss(t + AT.star - 0.25, 1.1, 400, 7000, 0.09);
}
function ting(n) { if (ac) { bell(n + 5, ac.currentTime, 0.12, 0.9); bell(n + 12, ac.currentTime + 0.05, 0.05, 0.6); } }
function leng() { if (ac) for (let i = 0; i < 16; i++) bell(88 + [0, 4, 7, 12][i % 4], ac.currentTime + i * 0.085 + Math.random() * 0.03, 0.06, 0.35); } // chuông leng keng khi rung cây

// ---- Quay thành video dọc 720x1280 ngay trên máy
let clip = null; const kieu = cv.captureStream && window.MediaRecorder && KIEU.find(m => MediaRecorder.isTypeSupported(m));
const quay = button(C.video, record, 'quay'), tiep = button(C.tiep, () => { if (recording) return; box.classList.add('tat'); im(0.5); setTimeout(() => { don(); xong(); }, calm ? 0 : 520); }, 'tiep');
if (kieu) row.append(quay); row.append(tiep);
const out = el('dialog', 'cay-video'), film = el('video'), info = el('p'), nut = el('div');
film.playsInline = film.loop = film.controls = true; nut.append(button(C.luu, luu), button(C.dong, () => out.close(), 'quiet')); out.append(film, info, nut); out.addEventListener('close', () => { film.pause(); URL.revokeObjectURL(film.src); film.removeAttribute('src'); im(0); });
async function record() {
  if (recording) return; recording = true; box.classList.add('dang-quay'); fit(); T = 0; ry = RY0; vy = 0; rungAt = -9; chon = -1; to = 0; tha = false; score();
  const st = cv.captureStream(30), parts = []; tap?.stream.getAudioTracks().forEach(a => st.addTrack(a.clone()));
  try {
    const r = new MediaRecorder(st, { mimeType: kieu, videoBitsPerSecond: 6e6 }), het = new Promise((ok, no) => { r.onstop = ok; r.onerror = e => no(e.error || Error('quay')); }); r.ondataavailable = e => e.data.size && parts.push(e.data); r.start(500);
    while (T < AT.end && box.isConnected) { tip.textContent = C.dangQuay.replace('{giây}', Math.ceil(AT.end - T)); await Promise.race([het, new Promise(ok => setTimeout(ok, 100))]); }
    if (r.state !== 'inactive') r.stop(); await het; if (!box.isConnected) return; clip = new Blob(parts, { type: kieu.split(';')[0] }); if (clip.size < 20000) throw Error('video rỗng');
    film.src = URL.createObjectURL(clip); info.textContent = C.xong.replace('{mb}', (clip.size / 1048576).toFixed(1)); im(0.3); out.showModal(); film.play().catch(() => {});
  } catch (e) { console.warn('Không quay được:', e); tip.textContent = C.loi; quay.remove(); }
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

setName(name); setSmall(); fit();
box.append(title, cv, tools, tip, row, out); if (calm) box.classList.add('co', 'du');
requestAnimationFrame(n => { last = n; draw(); gl.finish(); requestAnimationFrame(k => { last = k; if (!calm) score(); loop(k); }); }); // khung đầu nạp xong hình rồi mới bắt đầu tính giờ
box.tua = s => { T = s; }; // cho việc thử
return box;
}
