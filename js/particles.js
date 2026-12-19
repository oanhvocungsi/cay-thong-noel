// Hệ hạt vẽ bằng Three.js. Mọi phép xoay, biến hình, mở nắp đều chạy trong card đồ họa.
import * as THREE from '../vendor/three/three.module.min.js';
import { make, rng } from './shapes.js';

const FRAG = /* glsl */ `
  varying vec4 vColor;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float a = smoothstep(1.0, 0.1, d) * 0.45 + smoothstep(0.5, 0.18, d);
    a = min(a, 1.0) * vColor.a;
    if (a < 0.01) discard;
    vec3 c = mix(vColor.rgb, vec3(1.0), smoothstep(0.35, 0.0, d) * 0.45);
    gl_FragColor = vec4(c * a, a * 0.78); // nửa cộng sáng, nửa phủ: rực trên nền tối mà vẫn rõ trên áo trắng
  }`;
const material = (uniforms, vertexShader) => new THREE.ShaderMaterial({
  uniforms, vertexShader, fragmentShader: FRAG, transparent: true, depthTest: false, depthWrite: false,
  blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation
});

const MORPH = /* glsl */ `
  attribute vec3 nA, cA, posB, nB, cB;
  attribute vec4 mA, mB, seed; // m: nắp, viền kính, bông tuyết, cỡ. seed: pha, trễ, hướng tỏa
  uniform mat3 rotA, rotB;
  uniform vec3 atA, atB; // x, y, cỡ, tính bằng điểm ảnh
  uniform vec2 res;
  uniform float t, m, open, spread, size, dpr, alpha, white, ft, stir;
  varying vec4 vColor;
  vec4 place(vec3 p, vec3 n, vec4 q, mat3 rot, vec3 at, float lidOpen) {
    if (q.z > 0.5) { // tuyết bay trong quả cầu
      p.y = mod(p.y + 1.1 + ft * (0.55 + 0.9 * fract(seed.y * 7.3)) + seed.y, 1.5) - 0.98;
      float lim = sqrt(max(0.0, 0.72 - (p.y + 0.14) * (p.y + 0.14)));
      p.x = clamp(p.x + sin(t * (1.0 + stir * 5.0) + seed.x) * (0.05 + stir * 0.3), -lim, lim); p.z += cos(t * (0.8 + stir * 4.0) + seed.x * 2.0) * (0.04 + stir * 0.2);
    }
    if (q.x > 0.5 && lidOpen > 0.0) { // nắp xoay quanh cạnh sau
      float c = cos(lidOpen * 1.95), s = sin(lidOpen * 1.95), dy = p.y + 0.3, dz = p.z + 0.8;
      p.y = -0.3 + dy * c - dz * s; p.z = -0.8 + dy * s + dz * c;
      n = vec3(n.x, n.y * c - n.z * s, n.y * s + n.z * c);
    }
    p = rot * p; n = rot * n;
    float k = 1.0 / (1.0 - p.z * 0.16);
    float a = q.y > 0.5 ? 0.1 + 0.95 * pow(1.0 - min(1.0, abs(n.z)), 1.7) : mix(0.1, 1.0, smoothstep(-0.14, 0.1, n.z));
    if (q.x > 0.5) a = max(a, 0.8 * lidOpen);
    if (q.z > 0.5) a = 0.4 + 0.6 * stir;
    return vec4(at.xy + p.xy * at.z * k, a, k * q.w);
  }
  void main() {
    float u = clamp((m - seed.y * 0.34) / 0.66, 0.0, 1.0);
    float e = u < 0.5 ? 4.0 * u * u * u : 1.0 - pow(-2.0 * u + 2.0, 3.0) / 2.0, mid = sin(3.14159 * u);
    vec4 A = place(position, nA, mA, rotA, atA, 0.0), B = place(posB, nB, mB, rotB, atB, open), P = mix(A, B, e);
    vec2 xy = P.xy + seed.zw * mid * spread;
    gl_Position = vec4(xy.x / res.x * 2.0 - 1.0, 1.0 - xy.y / res.y * 2.0, 0.0, 1.0);
    gl_PointSize = size * P.w * (1.0 + mid * 0.25) * dpr;
    float tw = 0.8 + 0.2 * sin(t * 3.0 + seed.x);
    vColor = vec4(mix(mix(cA, cB, e), vec3(1.0, 0.985, 0.94), max(mid * 0.7, white)), min(1.0, P.z * tw + mid * 0.1) * alpha);
  }`;

const IDENT = { ex: [1, 0, 0], ey: [0, 1, 0], ez: [0, 0, 1] };
// hướng khung (cột ex, ey, ez) nhân thêm xoay riêng của hình
function setRot(mat, { frame = IDENT, rx = 0, ry = 0 }) {
  const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), { ex, ey, ez } = frame;
  const r = [[cy, 0, sy], [sx * sy, cx, -sx * cy], [-cx * sy, sx, cx * cy]], row = i => [0, 1, 2].map(j => ex[i] * r[0][j] + ey[i] * r[1][j] + ez[i] * r[2][j]);
  mat.set(...row(0), ...row(1), ...row(2));
}

export class Cloud {
  constructor(n, seed, res, scene) {
    this.n = n; this.seed = seed; const g = (this.g = new THREE.BufferGeometry()), R = rng(seed * 31), sd = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) sd.set([R() * 6.283, R(), R() * 2 - 1, R() * 2 - 1], i * 4);
    for (const [k, w] of [['position', 3], ['nA', 3], ['cA', 3], ['mA', 4], ['posB', 3], ['nB', 3], ['cB', 3], ['mB', 4]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * w), w));
    g.setAttribute('seed', new THREE.BufferAttribute(sd, 4));
    this.u = Object.fromEntries(Object.entries({ rotA: new THREE.Matrix3(), rotB: new THREE.Matrix3(), atA: new THREE.Vector3(), atB: new THREE.Vector3(), t: 0, m: 0, open: 0, spread: 0, size: 6, alpha: 1, white: 0, ft: 0, stir: 0 }).map(([k, value]) => [k, { value }]));
    Object.assign(this.u, res); this.mesh = new THREE.Points(g, material(this.u, MORPH)); this.mesh.frustumCulled = false; scene.add(this.mesh);
  }
  shape(side, name) {
    const pts = make(name, this.n, this.seed), A = side === 'A', at = k => this.g.attributes[k], [P, N, C, M] = A ? ['position', 'nA', 'cA', 'mA'] : ['posB', 'nB', 'cB', 'mB'];
    pts.forEach((p, i) => { at(P).setXYZ(i, p.x, p.y, p.z); at(N).setXYZ(i, p.nx, p.ny, p.nz); at(C).setXYZ(i, p.c[0] / 255, p.c[1] / 255, p.c[2] / 255); at(M).setXYZW(i, p.lid || 0, p.fres || 0, p.flake || 0, p.s); });
    for (const k of [P, N, C, M]) at(k).needsUpdate = true;
  }
  put(side, v) { this.u['at' + side].value.set(v.x, v.y, v.scale); setRot(this.u['rot' + side].value, v); }
  set(o) { for (const k in o) this.u[k].value = o[k]; }
  twin(scene) { // dùng chung điểm hạt, chỉ khác chỗ đặt, để vẽ cho người thứ hai, thứ ba
    const c = Object.create(Cloud.prototype); c.g = this.g; c.u = Object.fromEntries(Object.entries(this.u).map(([k, { value: v }]) => [k, { value: v?.clone ? v.clone() : v }])); c.u.res = this.u.res; c.u.dpr = this.u.dpr; c.mesh = new THREE.Points(this.g, material(c.u, MORPH)); c.mesh.frustumCulled = false; c.mesh.visible = false; scene.add(c.mesh); return c;
  }
  follow(a) { for (const k of ['t', 'm', 'open', 'spread', 'size', 'alpha', 'white', 'ft', 'stir']) this.u[k].value = a.u[k].value; }
}

const SNOW = /* glsl */ `
  attribute vec4 seed; uniform vec2 res; uniform vec3 hub; uniform float t, dpr, amount, pull, size, wind; varying vec4 vColor;
  void main() { // position.xy: chỗ ban đầu, z: cỡ. Bông gần thì to, nhanh và mờ hơn bông xa
    float near = pow(fract(seed.y * 5.7), 4.0), z = position.z * (0.75 + 2.6 * near);
    vec2 p = vec2(mod(position.x + sin(t * (0.6 + wind * 2.0) + seed.x) * (0.03 + wind * 0.05) + t * wind * 0.02 * seed.z, 1.0), mod(position.y + t * 0.055 * z, 1.0)) * res;
    p = mix(p, hub.xy, pull); gl_Position = vec4(p.x / res.x * 2.0 - 1.0, 1.0 - p.y / res.y * 2.0, 0.0, 1.0);
    gl_PointSize = size * z * dpr; vColor = vec4(0.94, 0.96, 1.0, (0.92 - 0.45 * near) * smoothstep(0.0, 0.12, amount - seed.y * 0.88) * (1.0 - pull * pull)); // càng lắc càng nhiều bông
  }`;
const GOLD = /* glsl */ `
  attribute vec4 seed; uniform vec2 res; uniform vec3 hub; uniform float dpr, since, size, fade; varying vec4 vColor;
  void main() { // phun lên từ miệng hộp: hub.xy là miệng, z là cỡ
    float on = step(seed.y * 0.6, since), f = fract(since * 0.6 + seed.y);
    vec2 p = hub.xy + vec2(seed.z * (0.25 + 1.5 * f), -sin(f * 2.3) * (0.6 + 2.2 * fract(seed.y * 7.3))) * hub.z;
    gl_Position = vec4(p.x / res.x * 2.0 - 1.0, 1.0 - p.y / res.y * 2.0, 0.0, 1.0);
    gl_PointSize = size * (0.7 + seed.y * 0.8) * dpr; vColor = vec4(1.0, 0.83, 0.46, on * (1.0 - f) * min(1.0, since * 2.0) * fade);
  }`;

export class Stage {
  constructor(canvas) {
    this.r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance' }); this.r.setClearColor(0, 0);
    this.scene = new THREE.Scene(); this.cam = new THREE.Camera(); this.res = { res: { value: new THREE.Vector2(1, 1) }, dpr: { value: 1 } };
    const small = Math.min(screen.width, screen.height) < 600;
    this.gold = this.field(GOLD, 320, { since: { value: 0 }, fade: { value: 1 } }); this.main = new Cloud(small ? 6200 : 8400, 9, this.res, this.scene); this.beard = new Cloud(small ? 7600 : 9600, 5, this.res, this.scene); this.crown = new Cloud(small ? 4600 : 5600, 3, this.res, this.scene);
    this.snow = this.field(SNOW, small ? 900 : 1300, { t: { value: 0 }, amount: { value: 0 }, pull: { value: 0 }, wind: { value: 0 } });
    this.extra = [0, 1].map(() => ({ crown: this.crown.twin(this.scene), beard: this.beard.twin(this.scene), main: this.main.twin(this.scene) }));
    this.gold.visible = this.snow.visible = false; this.resize();
  }
  field(shader, n, u) {
    const R = rng(n), g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), s = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { p.set([R(), R(), 0.6 + R() * 1.2], i * 3); s.set([R() * 6.283, R(), R() * 2 - 1, R() * 2 - 1], i * 4); }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('seed', new THREE.BufferAttribute(s, 4));
    const mesh = new THREE.Points(g, material({ ...this.res, hub: { value: new THREE.Vector3() }, size: { value: 8 }, ...u }, shader)); mesh.frustumCulled = false; mesh.u = mesh.material.uniforms; this.scene.add(mesh); return mesh;
  }
  resize(cap = 2) {
    const c = this.r.domElement; this.w = c.clientWidth || innerWidth; this.h = c.clientHeight || innerHeight; const d = Math.min(cap, devicePixelRatio || 1);
    this.r.setPixelRatio(d); this.r.setSize(this.w, this.h, false); this.res.res.value.set(this.w, this.h); this.res.dpr.value = d;
  }
  render() { this.r.render(this.scene, this.cam); }
}
