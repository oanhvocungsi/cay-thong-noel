// Trước cảnh kết: tấm ảnh cười tươi nhất tan thành hạt sáng, xoáy lên rồi xếp thành cây thông 3D có tên người chơi.
// Kéo để xoay, chạm để cây nổ pháo hoa, quay lại được thành video dọc. Mọi thứ chạy trên máy người xem, không gửi ảnh đi đâu
import { CAY_ANH as C } from '../noi-dung.js';
import { el, button } from './story.js';
import { quality } from './quality.js';
import { cl } from './shapes.js';
import { vungMat } from './photo.js';

const TAU = Math.PI * 2;
// Mốc thời gian (giây): ảnh tan ra, xếp thành cây từ gốc lên, sao sáng, tên hiện, hết đoạn phim
const AT = { gone: 1.5, join: 3.1, star: 6.35, name: 6.9, end: 11.5 };
const KIEU = ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'];

// shot: tấm ảnh trong hành trình { c, mat }. sound: bộ nhạc của trang. xong: gọi khi bấm Tiếp tục. Máy không vẽ được thì báo lỗi hoặc trả về null để đi thẳng tới cảnh kết
export function cayAnh({ shot, name, sound, calm = false, xong }) {
const box = el('section', 'cay-anh'), cv = el('canvas'), title = el('h2', 'sr', C.tieuDe), tip = el('p', 'goi-y', C.goiY), row = el('div', 'cay-nut');
const gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) return null;
title.tabIndex = -1; cv.setAttribute('aria-hidden', 'true');
const small = Math.min(screen.width, screen.height) < 600, SET = small ? 52000 : 80000, N = Math.round(SET * [0.6, 0.8, 1][quality.level]), TO = Math.sqrt(SET / N).toFixed(3), NAME_N = small ? 11000 : 16000;
const rnd = (seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647)(20261224), gauss = () => (rnd() + rnd() + rnd() - 1.5) * 0.82;

// ---- Shader dùng chung: nhiễu, và lúc từng điểm ảnh rời khỏi tấm ảnh
const COMMON = `#version 300 es
precision highp float;
uniform float T, aspect, S, px, up;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float leave(vec2 uv) { return ${AT.gone.toFixed(2)} + 1.7 * clamp((1. - uv.y) * .5 + (1. - uv.x) * .18 + .5 * (noise(uv * 4.) * .6 + noise(uv * 13.) * .4) - .12, 0., 1.1); }
const vec2 HALF = vec2(.37, .47); const vec2 MID = vec2(0., .07);
vec2 tilt(vec2 p, float a) { float c = cos(a), s = sin(a); return vec2(p.x * c - p.y * s, p.x * s + p.y * c); }
vec4 clip(vec3 p) { float k = 3.2 / (3.2 - p.z); return vec4(p.x * k * S / aspect, p.y * k * S + up, 0., 1.); }
`;
const FRAG_DOT = `#version 300 es
precision highp float; in vec4 v; in float solid; out vec4 o;
void main() { float d = length(gl_PointCoord - .5) * 2.; float a = (1. - smoothstep(.05, 1., d)) * .5 + (1. - smoothstep(.25, .62, d)) * .75; a = min(a, 1.) * v.a; if (a < .01) discard; vec3 c = mix(v.rgb, vec3(1.), (1. - smoothstep(0., .4, d)) * .28 * (1. - solid)); o = vec4(c * a, a * mix(.18, .92, solid)); }`;

const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); return s; };
const prog = (vs, fs) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const k = gl.getActiveUniform(p, i).name; u[k] = gl.getUniformLocation(p, k); } return { p, u }; };

// Trời đêm, cực quang, đồi tuyết và vũng sáng dưới gốc cây
const SKY = prog(`#version 300 es
in vec2 a; out vec2 q; void main() { q = a; gl_Position = vec4(a, 0., 1.); }`, COMMON + `in vec2 q; out vec4 o; uniform float lit, boom;
void main() {
  vec2 p = vec2(q.x * aspect, q.y - up) / S; float y = q.y * .5 + .5;
  vec3 c = mix(vec3(.40, .17, .38), vec3(.17, .08, .30), smoothstep(.18, .52, y)); c = mix(c, vec3(.045, .025, .12), smoothstep(.45, 1., y));
  float w = p.x * 1.3 + noise(vec2(p.x * 1.5 + q.y * .5, T * .09)) * 1.6, ray = .28 + .5 * noise(vec2(w * 2.6 + 9., T * .13)) + .3 * noise(vec2(w * 9., T * .3));
  float base = -.02 + .42 * noise(vec2(p.x * 1.5 + 3., T * .06)), band = smoothstep(base, base + .2, q.y) * exp(-max(0., q.y - base - .1) * 2.9);
  c += (mix(vec3(.10, .78, .62), vec3(.62, .26, .85), smoothstep(base, base + .55, q.y)) * band * ray * ray) * .8;
  vec2 g = q * vec2(aspect, 1.) * 34., id = floor(g); float s = hash(id + 7.); vec2 off = fract(g) - .5 - (vec2(hash(id), hash(id + 3.)) - .5) * .7;
  if (s > .86 && q.y > -.3) c += vec3(1., .94, .86) * smoothstep(.09, .0, length(off)) * (.35 + .65 * pow(.5 + .5 * sin(T * 1.7 + s * 90.), 2.)) * smoothstep(-.3, .3, q.y);
  float back = -.40 + .07 * sin(p.x * 3.1 + 1.) + .03 * sin(p.x * 8.3), front = -.555 + .035 * cos(p.x * 2.2) - p.x * p.x * .03;
  float e = 2.5 / px;
  c = mix(c, vec3(.30, .19, .44) + .05 * noise(p * 9.), smoothstep(back + e, back - e, p.y));
  vec3 snow = mix(vec3(.50, .39, .68), vec3(.17, .09, .31), smoothstep(front, -1.02, p.y));
  vec2 pool = (p - vec2(0., -.63)) / vec2(.72, .17); float l = exp(-dot(pool, pool) * 1.5);
  snow += (vec3(.72, .40, .12) * lit * .55 + vec3(.8, .55, .3) * boom * .15) * l; vec2 un = (p - vec2(0., -.575)) / vec2(.40, .055); snow *= 1. - .62 * exp(-dot(un, un) * 1.6) * smoothstep(4., 6., T);
  snow += .07 * step(.965, hash(floor(p * 210.))) * (.4 + .6 * sin(T * 2. + p.x * 60.));
  c = mix(c, snow, smoothstep(front + e, front - e, p.y));
  c += vec3(1., .62, .30) * (lit * .20 + boom * .10) * exp(-length((p - vec2(0., .05)) * vec2(1.5, .85)) * 2.6);
  o = vec4(c + (hash(gl_FragCoord.xy) - .5) / 160., 1.);
}`);

// Tấm ảnh nguyên vẹn, cháy dần theo cùng mốc với hạt nên nhìn như chính ảnh vỡ ra
const PIC = prog(COMMON + `in vec2 a; out vec2 uv; void main() { uv = a * .5 + .5; float k = clamp(T / .7, 0., 1.), e = 1. - pow(1. - k, 3.), z = mix(.86, 1., e) ; gl_Position = clip(vec3(MID + tilt(a * HALF, -.045 + (1. - e) * .1) * z, 0.)); }`,
COMMON + `in vec2 uv; out vec4 o; uniform sampler2D tex;
void main() { float r = leave(uv) - T; if (r < 0.) discard; vec4 c = texture(tex, vec2(uv.x, 1. - uv.y)); float k = clamp(T / .45, 0., 1.), edge = smoothstep(.16, 0., r); c.rgb += vec3(1., .62, .22) * edge * 1.3; o = vec4(c.rgb, 1.) * c.a * k; }`);

const TREE = prog(COMMON + `in vec2 aUv; in vec4 aCol, aPos, aTc, aSeed; out vec4 v; out float solid; uniform float ry, boom, bt, lit;
vec2 curl(vec2 p) { float e = .08; float n = noise(p); return vec2(noise(p + vec2(0, e)) - n, n - noise(p + vec2(e, 0))) / e; }
void main() {
  float t0 = leave(aUv), a = clamp((T - t0) / 1.7, 0., 1.), kind = aTc.a * 4., h = clamp((aPos.y + .52) / 1.24, 0., 1.);
  vec3 p0 = vec3(MID + tilt((aUv * 2. - 1.) * HALF, -.045), 0.);
  p0.xy += curl(p0.xy * 2.6 + T * .2 + aSeed.xy * .25) * a * .16 + vec2(.10, .34) * a * a; p0.z += (aSeed.z - .5) * a * .9;
  float lift = fract(aSeed.w + T * .13), arm = floor(aSeed.x * 3.), wide = pow(aSeed.z, 2.2) * (aSeed.y < .5 ? -1. : 1.);
  float g = arm * 2.0944 + lift * 7.5 - T * 2.3 + wide * .75, rad = .13 + .34 * (1. - lift) + .05 * sin(lift * 9. + T) + wide * .05;
  vec3 c0 = vec3(cos(g) * rad, mix(-.56, .78, lift) + (fract(aSeed.x * 91.) - .5) * .06, sin(g) * rad);
  vec3 p = mix(p0, c0, smoothstep(.25, 1., a));
  float b = clamp((T - (${AT.join.toFixed(2)} + h * 1.9 + aSeed.y * .6)) / 1.25, 0., 1.); b = b < .5 ? 4. * b * b * b : 1. - pow(-2. * b + 2., 3.) / 2.;
  float c = cos(ry), s = sin(ry); vec3 q = kind > 3.5 ? vec3(aPos.x * abs(cos(T * .9)) + 0., aPos.y, aPos.z) : vec3(aPos.x * c + aPos.z * s, aPos.y, -aPos.x * s + aPos.z * c);
  q.x += sin(T * .9 + aPos.y * 3.) * .004 * (1. + h);
  if (boom > 0.) { vec3 dir = normalize(vec3(q.x, (q.y - .02) * .75, q.z) + (aSeed.xyz - .5) * .5); float f = boom * (.07 + .36 * aSeed.w * aSeed.w + .14 * step(.9, aSeed.x)); q += dir * f; q.y -= bt * bt * .22 * boom; }
  p = mix(p, q, b);
  float front = mix(1., mix(.22, 1., smoothstep(-.22, .16, q.z)), b), lum = dot(aCol.rgb, vec3(.3, .59, .11));
  vec3 fly = mix(max(vec3(0.), mix(vec3(lum), aCol.rgb, 1. + .6 * a)) * (1. + .3 * a) + .04 * a, vec3(1., .74, .36), (.16 + .5 * step(.86, aSeed.y)) * a), tc = aTc.rgb; float size = mix(.0125, .0058, smoothstep(0., .4, a)), al = mix(.95, .8, a); solid = mix(.95, .12, smoothstep(0., .45, a));
  float bulb = smoothstep(${AT.star.toFixed(2)} + (1. - h) * 1., ${AT.star.toFixed(2)} + (1. - h) * 1. + .25, T), tw = .62 + .38 * sin(T * (2. + aSeed.y * 3.) + aSeed.x * 40.);
  if (kind < .5) { tc *= .55 + .85 * lum; tc += vec3(.34, .20, .07) * lit * (.25 + .5 * h) * aSeed.w; solid = mix(solid, .86, b); size = mix(size, aPos.w, b); }
  else if (kind < 1.5) { tc = mix(tc * .35, tc * 1.3, bulb * tw); solid = mix(solid, .05, b); size = mix(size, aPos.w * (1. + .5 * bulb * tw), b); al = mix(al, .35 + .65 * bulb, b); }
  else if (kind < 2.5) { tc *= .8 + .35 * lit; solid = mix(solid, .95, b); size = mix(size, aPos.w, b); }
  else if (kind < 3.5) { solid = mix(solid, .1, b); tc *= .3 + .9 * bulb; size = mix(size, aPos.w, b); }
  else { float on = smoothstep(${(AT.star - 0.25).toFixed(2)}, ${AT.star.toFixed(2)}, T); tc = mix(tc * .35, vec3(1., .86, .48), on); solid = mix(solid, .35, b); front = 1.; size = mix(size, aPos.w, b); }
  float bang = min(1., boom * 1.8); if (kind < 3.6) tc = mix(tc, max(vec3(0.), mix(vec3(lum), aCol.rgb, 1.5)) * (kind < .5 && aPos.w > .015 ? .5 : 1.), bang * .85); size = mix(size, min(size, .0085), bang * step(kind, 3.6)); solid = mix(solid, .55, bang * step(kind, 3.6));
  gl_Position = clip(p); gl_PointSize = max(1.6, size * ${TO} * px * S * 3.2 / (3.2 - p.z) * mix(1., 1.1, boom));
  v = vec4(mix(fly, tc, b) * front, step(t0, T) * al * mix(1., front, .4));
}`, FRAG_DOT);

const NAME = prog(COMMON + `in vec4 aTo, aSeed; out vec4 v; out float solid; uniform vec2 at; uniform float scale;
void main() {
  float b = clamp((T - (${AT.name.toFixed(2)} + (aTo.x * .5 + .5) * .9 + aSeed.y * .45)) / 1.15, 0., 1.), e = 1. - pow(1. - b, 3.);
  vec3 from = vec3((aSeed.xz - .5) * .07 + vec2(0., .768), 0.), to = vec3(at + aTo.xy * scale, 0.);
  float side = aTo.x < 0. ? -1. : 1.; vec3 m = vec3(side * (.36 + .22 * aSeed.w), mix(.3, -.3, aSeed.z), .25 * (aSeed.x - .5));
  vec3 p = mix(mix(from, m, e), mix(m, to, e), e); p.xy += (aSeed.xy - .5) * .05 * (1. - e) + vec2(sin(T * 2. + aSeed.x * 30.), cos(T * 1.7 + aSeed.y * 30.)) * .0012;
  gl_Position = clip(p); gl_PointSize = max(1.5, mix(.0075, .0052 + .003 * aSeed.w, e) * px * S);
  solid = mix(.05, .7, e); float tw = .85 + .15 * sin(T * 3. + aSeed.x * 60.);
  v = vec4(mix(vec3(1., .78, .4), mix(vec3(1., .97, .93), vec3(1., .80, .42), step(.8, aSeed.z)), e) * tw, step(.001, b));
}`, FRAG_DOT);

// Chữ nhỏ và nền chữ tên cho rõ nét
const TEXT = prog(COMMON + `in vec2 a; out vec2 uv; uniform vec2 at, half_; void main() { uv = a * .5 + .5; gl_Position = clip(vec3(at + a * half_, 0.)); }`,
COMMON + `in vec2 uv; out vec4 o; uniform sampler2D tex; uniform float from; void main() { float k = smoothstep(from + uv.x * .7, from + uv.x * .7 + .5, T); o = texture(tex, vec2(uv.x, 1. - uv.y)) * k; }`);

// Lóe sáng của ngôi sao và vòng sáng lan ra
const FLARE = prog(COMMON + `in vec2 a; out vec2 q; void main() { q = a; gl_Position = clip(vec3(vec2(0., .768) + a * .85, 0.)); }`,
COMMON + `in vec2 q; out vec4 o; uniform float lit;
void main() { float d = length(q), t = T - ${AT.star.toFixed(2)}; if (t < 0.) discard; float hit = exp(-t * 2.4), on = .55 + .12 * sin(T * 2.3);
  float cross_ = exp(-abs(q.x) * 9.) * exp(-abs(q.y) * 120.) + exp(-abs(q.y) * 9.) * exp(-abs(q.x) * 120.);
  float core = exp(-d * 17.) * .9 + exp(-d * 5.5) * .22, ring = exp(-pow((d - t * .75) * 20., 2.)) * exp(-t * 2.1) * .7;
  float fade = smoothstep(1., .7, d); o = vec4(vec3(1., .82, .46) * ((core + cross_ * .9) * (on + hit * 1.5) + ring) * fade, 0.); }`);

const SNOW = prog(COMMON + `in vec4 aSeed; out vec4 v; out float solid;
void main() { float z = aSeed.z, sp = .05 + .09 * z; vec2 p = vec2((aSeed.x * 2. - 1.) * aspect * 1.1 + sin(T * (.4 + aSeed.w) + aSeed.y * 40.) * .03, 1.1 - 2.2 * fract(aSeed.y + T * sp)); gl_Position = vec4(p.x / aspect, p.y, 0., 1.); gl_PointSize = (.004 + .011 * z * z) * px; solid = .4; v = vec4(vec3(1., .97, .98), .25 + .5 * z); }`, FRAG_DOT);

// ---- Hình cây: từng tầng cành xòe, dây kim tuyến, bóng đèn, quả châu, ngôi sao. y từ -0,52 (gốc) tới 0,72 (ngọn)
const R = h => 0.41 * Math.pow(1 - h, 0.92) + 0.012, Y = h => -0.52 + 1.24 * h;
const pos = new Float32Array(N * 4), tc = new Uint8Array(N * 4), uv = new Float32Array(N * 2), col = new Uint8Array(N * 4), seed = new Float32Array(N * 4), balls = [];
const put = (i, x, y, z, s, c, kind) => { pos.set([x, y, z, s], i * 4); tc.set([c[0], c[1], c[2], Math.round(kind / 4 * 255)], i * 4); };
const BULB = [[255, 206, 112], [255, 206, 112], [255, 240, 205], [255, 110, 122], [255, 150, 200], [130, 225, 255]];
function build() {
  const nStar = Math.round(N * 0.022), nBall = Math.round(N * 0.17), nBulb = Math.round(N * 0.05), nRib = Math.round(N * 0.055); let i = 0;
  const leaf = N - nStar - nBall - nBulb - nRib, TIER = 10;
  for (; i < leaf; i++) {
    const core = i < leaf * 0.2, h = core ? 1 - Math.pow(rnd(), 0.55) : 1 - Math.pow(rnd(), 0.56), t = h * TIER, tier = Math.floor(t), k = t - tier, out = R(h) * (1.16 - 0.5 * k), nb = Math.round(8 + 22 * R(h) / 0.41);
    const along = core ? 0.12 + 0.6 * rnd() : 0.16 + 0.84 * Math.pow(rnd(), 0.62), b = Math.floor(rnd() * nb), g = (b + (tier % 2) * 0.5 + Math.sin(b * 12.9 + tier * 7.1) * 0.22) / nb * TAU + gauss() * 0.17 * (1.15 - along), r = out * along * (0.93 + 0.1 * Math.sin(b * 5.3 + tier));
    const y = Y(h) - along * along * 0.05 * (0.4 + R(h) * 2) + (along > 0.85 ? 0.008 : 0) + gauss() * 0.011, snow = along > 0.62 && k < 0.42 && rnd() < 0.34, d = 0.3 + 0.7 * along, tone = rnd();
    if (core) put(i, Math.cos(g) * r, y, Math.sin(g) * r, 0.019, [8, 40 + 14 * tone, 36], 0); else put(i, Math.cos(g) * r, y, Math.sin(g) * r, snow ? 0.0082 : 0.0074 + 0.0036 * tone, snow ? [236, 240, 255] : [(24 + 70 * tone * along) * d, (100 + 86 * tone) * d, (72 + 34 * tone) * d], 0);
  }
  const TURN = 6.5, spiral = u => { const h = 0.03 + 0.9 * u, g = u * TAU * TURN + 0.6, r = R(h) * 1.08; return [Math.cos(g) * r, Y(h) - 0.018 + Math.sin(u * TAU * TURN * 4) * 0.007, Math.sin(g) * r]; };
  for (let j = 0; j < nRib; j++, i++) { const p = spiral(1 - Math.sqrt(rnd())); put(i, p[0] + gauss() * 0.007, p[1] + gauss() * 0.007, p[2] + gauss() * 0.007, 0.0042, [255, 214, 140], 3); }
  const nb = 150, each = Math.floor(nBulb / nb);
  for (let j = 0; j < nBulb; j++, i++) { const b = Math.floor(j / each) % nb, p = spiral(1 - Math.sqrt((b + 0.5) / nb)), q = j % each === 0; put(i, p[0] + gauss() * 0.004, p[1] + gauss() * 0.004, p[2] + gauss() * 0.004, q ? 0.034 : 0.008, BULB[b % BULB.length], 1); }
  const nq = 34, per = Math.floor(nBall / nq);
  for (let b = 0; b < nq; b++) { const h = 0.05 + 0.82 * Math.pow((b + 0.5) / nq, 1.25), g = b * 2.39996, r = R(h) * 1.02; balls.push({ at: i, n: per, x: Math.cos(g) * r, y: Y(h) - 0.045, z: Math.sin(g) * r, r: 0.017 + 0.013 * (1 - h) }); for (let j = 0; j < per; j++, i++) { const v = rnd() * 2 - 1, a = rnd() * TAU, s = Math.sqrt(1 - v * v), n = [Math.cos(a) * s, v, Math.sin(a) * s], B = balls[b]; put(i, B.x + n[0] * B.r, B.y + n[1] * B.r, B.z + n[2] * B.r, 0.0118, [n[1], 0, 0], 2); } B0 = i; }
  for (; i < N; i++) { const a = rnd() * TAU, m = ((a / TAU * 5) % 1 + 1) % 1, edge = 0.052 * (0.5 + 0.5 * Math.pow(Math.abs(m - 0.5) * 2, 1.35)) * 1.25, q = Math.sqrt(rnd()) * edge; put(i, Math.cos(a + Math.PI / 2) * q, 0.768 + Math.sin(a + Math.PI / 2) * q, gauss() * 0.01, 0.0075, [255, 214, 120], 4); }
  for (let k = 0; k < N * 4; k++) seed[k] = rnd();
}
let B0 = 0; build();

// ---- Bộ đệm
const buf = (data, usage = gl.STATIC_DRAW) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, usage); return b; };
const vao = (P, list) => { const a = gl.createVertexArray(); gl.bindVertexArray(a); for (const [k, b, n, type = gl.FLOAT] of list) { const l = gl.getAttribLocation(P.p, k); if (l < 0) continue; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, type, type !== gl.FLOAT, 0, 0); } gl.bindVertexArray(null); return a; };
const quad = buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])), bPos = buf(pos), bTc = buf(tc), bUv = buf(uv), bCol = buf(col), bSeed = buf(seed), nameTo = new Float32Array(NAME_N * 4), bName = buf(nameTo);
const V = { sky: vao(SKY, [['a', quad, 2]]), pic: vao(PIC, [['a', quad, 2]]), text: vao(TEXT, [['a', quad, 2]]), flare: vao(FLARE, [['a', quad, 2]]), tree: vao(TREE, [['aUv', bUv, 2], ['aCol', bCol, 4, gl.UNSIGNED_BYTE], ['aPos', bPos, 4], ['aTc', bTc, 4, gl.UNSIGNED_BYTE], ['aSeed', bSeed, 4]]), name: vao(NAME, [['aTo', bName, 4], ['aSeed', bSeed, 4]]), snow: vao(SNOW, [['aSeed', bSeed, 4]]) };
const tex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
const upload = (t, c) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); };
const tPic = tex(), tSmall = tex(), tName = tex();

const pol = document.createElement('canvas'); pol.width = 740; pol.height = 940; const px2 = pol.getContext('2d', { willReadFrequently: true });
function setPhoto() {
  const x = px2; x.clearRect(0, 0, 740, 940); x.fillStyle = '#fffaf4'; x.beginPath(); x.roundRect(2, 2, 736, 936, 14); x.fill();
  x.drawImage(shot.c, ...vungMat(shot, 660 / 726), 40, 40, 660, 726);
  x.fillStyle = '#5a2f55'; x.font = '58px "Cherry Bomb One"'; x.textAlign = 'center'; x.fillText(C.anh, 370, 868); upload(tPic, pol);
  const D = x.getImageData(0, 0, 740, 940).data; let i = 0;
  for (; i < N; i++) { const inner = rnd() < 0.84, u = inner ? 0.056 + rnd() * 0.888 : 0.01 + rnd() * 0.98, v = inner ? 0.188 + rnd() * 0.767 : 0.01 + rnd() * 0.98, o = (Math.floor((1 - v) * 939) * 740 + Math.floor(u * 739)) * 4; uv[i * 2] = u; uv[i * 2 + 1] = v; col[i * 4] = D[o]; col[i * 4 + 1] = D[o + 1]; col[i * 4 + 2] = D[o + 2]; col[i * 4 + 3] = 255; }
  // Quả châu lấy những màu rực nhất trong ảnh, đẩy tươi thêm; vài quả đỏ và vàng cho đúng không khí Noel
  const pick = []; for (let q = 0; q < 900; q++) { const o = (Math.floor(40 + rnd() * 725) * 740 + Math.floor(40 + rnd() * 659)) * 4, c = [D[o], D[o + 1], D[o + 2]], hi = Math.max(...c), lo = Math.min(...c); pick.push([(hi - lo) / (hi + 40) * (hi / 255), c]); }
  pick.sort((a, b) => b[0] - a[0]); const best = pick.slice(0, 260).map(p => p[1]);
  for (const B of balls) { let c = best[Math.floor(rnd() * best.length)]; const g = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11; c = (B.at - balls[0].at) / B.n % 3 ? c.map(v => Math.max(0, g + (v - g) * 1.9)) : rnd() < 0.5 ? [226, 40, 58] : [255, 196, 72]; const up = 235 / Math.max(...c, 1); c = c.map(v => Math.min(255, v * Math.min(up, 2.2))); for (let j = 0; j < B.n; j++) { const k = B.at + j, nx = (pos[k * 4] - B.x) / B.r, ny = (pos[k * 4 + 1] - B.y) / B.r, l = 0.42 + 0.5 * Math.max(0, ny * 0.75 + nx * -0.2 + 0.25), hot = ny > 0.72 && rnd() < 0.5 ? 130 : 0; tc.set(c.map(v => Math.min(255, v * l * 1.25 + hot)), k * 4); } }
  for (const [b, d] of [[bUv, uv], [bCol, col], [bTc, tc]]) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d); }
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

// ---- Khung hình. Máy vẽ không kịp thì giảm độ nét từng nấc, hạt giữ nguyên số lượng và cỡ
let T = calm ? AT.end : 0, last = 0, ry = 0.4, vy = 0, burstAt = -9, W = 1, H = 1, recording = false, res = 1, slowN = 0, slowT = 0;
function fit() { if (recording) { cv.width = 720; cv.height = 1280; } else { const d = Math.min(small ? 2 : 1.75, devicePixelRatio || 1) * res; cv.width = Math.round(innerWidth * d); cv.height = Math.round(innerHeight * d); } W = cv.width; H = cv.height; }
function draw() {
  // màn dọc: nâng và thu cây vừa đủ để tên nằm trên hàng nút
  const aspect = W / H, foot = !recording && aspect < 1.1 ? 176 / innerHeight : 0, S = Math.min(1, aspect / 0.5, (1.95 - foot) / 1.74), up = recording ? 0.01 : Math.max(aspect < 0.62 ? 0.1 : 0.045, foot ? foot - 1 + (0.8 + nameHalf[1]) * S : 0), lit = cl((T - AT.star) / 0.9), b = (T - burstAt) / 2.6, boom = b > 0 && b < 1 ? Math.pow(Math.sin(Math.PI * Math.pow(b, 0.42)), 1.4) : 0;
  const use = (P, a) => { gl.useProgram(P.p); gl.bindVertexArray(a); gl.uniform1f(P.u.T, T); gl.uniform1f(P.u.aspect, aspect); gl.uniform1f(P.u.S, S); gl.uniform1f(P.u.px, H / 2); if (P.u.up) gl.uniform1f(P.u.up, up); if (P.u.lit) gl.uniform1f(P.u.lit, lit); if (P.u.boom) gl.uniform1f(P.u.boom, boom); };
  gl.viewport(0, 0, W, H); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
  use(SKY, V.sky); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  use(SNOW, V.snow); gl.drawArrays(gl.POINTS, 0, 170);
  if (T < 3.9) { use(PIC, V.pic); gl.bindTexture(gl.TEXTURE_2D, tPic); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  if (T > AT.gone) { use(TREE, V.tree); gl.uniform1f(TREE.u.ry, ry); gl.uniform1f(TREE.u.bt, cl(b) * 1.6); gl.drawArrays(gl.POINTS, 0, N); }
  if (T > AT.star) { use(FLARE, V.flare); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  if (T > AT.name) {
    const at = [0, -0.80];
    use(TEXT, V.text); gl.uniform2f(TEXT.u.at, 0, at[1] + 0.118); gl.uniform2f(TEXT.u.half_, 0.33, 0.0403); gl.uniform1f(TEXT.u.from, AT.name + 0.1); gl.bindTexture(gl.TEXTURE_2D, tSmall); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.uniform2f(TEXT.u.at, ...at); gl.uniform2f(TEXT.u.half_, ...nameHalf); gl.uniform1f(TEXT.u.from, AT.name + 1.5); gl.bindTexture(gl.TEXTURE_2D, tName); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    use(NAME, V.name); gl.uniform2f(NAME.u.at, ...at); gl.uniform1f(NAME.u.scale, nameHalf[0]); gl.drawArrays(gl.POINTS, 0, NAME_N);
  }
  use(SNOW, V.snow); gl.drawArrays(gl.POINTS, 170, 90);
}
function loop(now) {
  if (!box.isConnected) return don(); requestAnimationFrame(loop);
  const raw = (now - last) / 1000, dt = Math.min(0.05, raw); last = now; if (document.hidden) return;
  slowN++; slowT += raw; if (raw > 0.4) slowN = slowT = 0; else if (slowT > 0.8) { if (slowN / slowT < 32 && res > 0.5 && !recording && T > AT.gone) { res *= 0.75; fit(); } slowN = slowT = 0; }
  T += dt; if (!drag) { vy *= Math.exp(-dt * 1.6); ry += (vy + (calm ? 0 : 0.32)) * dt; }
  draw(); if (!recording) { box.classList.toggle('co', T > 2.4); box.classList.toggle('du', T > AT.name + 2.2); }
}

// ---- Kéo để xoay, chạm để nổ
let drag = null;
cv.onpointerdown = e => { drag = { x: e.clientX, t: performance.now(), moved: 0, id: e.pointerId }; vy = 0; try { cv.setPointerCapture(e.pointerId); } catch {} };
cv.onpointermove = e => { if (!drag || drag.id !== e.pointerId) return; const dx = e.clientX - drag.x, now = performance.now(); ry += dx * 0.008; vy = vy * 0.6 + dx * 0.008 / Math.max(0.008, (now - drag.t) / 1000) * 0.4; drag.moved += Math.abs(dx); drag.x = e.clientX; drag.t = now; };
cv.onpointerup = cv.onpointercancel = e => { if (e.type === 'pointerup' && drag && drag.moved < 6 && T > AT.star + 1 && T - burstAt > 1.6 && !recording) { burstAt = T; pop(); } vy = Math.max(-6, Math.min(6, vy)); drag = null; };

// ---- Hộp nhạc tự chơi: câu đầu bài Đêm thánh vô cùng (nhạc cổ, hết bản quyền), tiếng lấp lánh lúc ảnh tan, hợp âm lúc sao sáng.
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
  hiss(t + AT.gone, 2.2, 900, 5200, 0.10); for (let i = 0; i < 26; i++) bell(84 + [0, 2, 4, 7, 9, 12][i % 6], t + AT.gone + 0.2 + i * 0.085 + Math.random() * 0.04, 0.025, 0.5);
  [60, 64, 67, 72, 76].forEach((n, i) => bell(n + 5, t + AT.star + i * 0.035, 0.16, 3)); hiss(t + AT.star - 0.25, 1.1, 400, 7000, 0.09);
}
function pop() { if (!ac) return; const t = ac.currentTime; hiss(t, 0.5, 2400, 200, 0.4); [72, 76, 79, 84, 88].forEach((n, i) => bell(n + 5, t + 0.05 + i * 0.05, 0.08, 1)); for (let i = 0; i < 14; i++) bell(86 + Math.floor(Math.random() * 14), t + 0.4 + Math.random() * 1.2, 0.02, 0.3); }

// ---- Quay thành video dọc 720x1280 ngay trên máy
let clip = null; const kieu = cv.captureStream && window.MediaRecorder && KIEU.find(m => MediaRecorder.isTypeSupported(m));
const quay = button(C.video, record, 'quay'), tiep = button(C.tiep, () => { if (recording) return; box.classList.add('tat'); im(0.5); setTimeout(() => { don(); xong(); }, calm ? 0 : 520); }, 'tiep');
if (kieu) row.append(quay); row.append(tiep);
const out = el('dialog', 'cay-video'), film = el('video'), info = el('p'), nut = el('div');
film.playsInline = film.loop = film.controls = true; nut.append(button(C.luu, luu), button(C.dong, () => out.close(), 'quiet')); out.append(film, info, nut); out.addEventListener('close', () => { film.pause(); URL.revokeObjectURL(film.src); film.removeAttribute('src'); im(0); });
async function record() {
  if (recording) return; recording = true; box.classList.add('dang-quay'); fit(); T = 0; ry = 0.4; vy = 0; burstAt = -9; score();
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
let dep = false; function don() { if (dep) return; dep = true; removeEventListener('resize', onResize); voices.forEach(o => { try { o.stop(); } catch {} }); bus?.disconnect(); if (out.open) out.close(); gl.getExtension('WEBGL_lose_context')?.loseContext(); }
const onResize = () => { if (!recording) fit(); }; addEventListener('resize', onResize);
cv.addEventListener('webglcontextlost', () => { if (!dep) { don(); xong(); } });

setPhoto(); setName(name); setSmall(); fit();
box.append(title, cv, tip, row, out); if (calm) box.classList.add('co', 'du');
requestAnimationFrame(n => { last = n; draw(); gl.finish(); requestAnimationFrame(k => { last = k; if (!calm) score(); loop(k); }); }); // khung đầu nạp xong hình rồi mới bắt đầu tính giờ
box.tua = s => { T = s; }; // cho việc thử
return box;
}
