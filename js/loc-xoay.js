import { NHE } from './nhe.js';
// Chạm hộp quà ở cuối dây ảnh: giữa màn hình mở ra một lỗ đen, mọi tấm ảnh bung khỏi dây, bay theo vòng xoáy, bị kéo dài như sợi mì rồi rơi vào trong.
// Nuốt xong thì lỗ sập lại, chớp sáng, còn màn tối để cây ảnh hiện ra. Vẽ bằng WebGL2, hình ảnh chia lưới nên uốn cong được
const TAU = Math.PI * 2, cl = v => Math.max(0, Math.min(1, v)), em = v => (v = cl(v)) * v * (3 - 2 * v);
export const SAP = 3.4, HET = 4.3; // giây: lúc lỗ sập, lúc xong
const LUOI = 18; // số ô lưới mỗi chiều của một tấm ảnh
const NGHIENG = -0.3, DET = 0.6; // đĩa sáng nghiêng và dẹt lại vì nhìn chếch từ trên xuống

const FULL = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0., 1.); }`;
// Không gian, sao bị bẻ cong quanh lỗ, đĩa khí nóng, vành sáng, chớp và sóng xung kích. Đơn vị: cạnh ngắn màn hình
const HOLE = `#version 300 es
precision highp float; uniform vec2 S; uniform float T, R, M, D, F, W, E; out vec4 o;
float h(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p, float n) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); float a = mod(i.y, n), b = mod(i.y + 1., n); return mix(mix(h(vec2(i.x, a)), h(vec2(i.x + 1., a)), f.x), mix(h(vec2(i.x, b)), h(vec2(i.x + 1., b)), f.x), f.y); }
float vet(float r, float g, float quay) { // vệt khí kéo dài theo vòng quay, vòng trong chạy nhanh hơn
  g = (g + 2.6 * log(r) - quay * T / pow(r, .9)) / 6.28318; float v = 0., a = .56, n = 5.; for (int k = 0; k < 4; k++) { v += a * vn(vec2(r * (2.2 + float(k) * 2.7) + float(k) * 7.3, g * n), n); a *= .56; n *= 2.; } return v; }
vec3 nong(float k) { return mix(mix(vec3(.26, .10, .66), vec3(.98, .27, .52), smoothstep(0., .42, k)), mix(vec3(1., .64, .25), vec3(1., .96, .88), smoothstep(.66, 1., k)), smoothstep(.36, .74, k)); }
vec3 dia(float r, float g) { // r tính theo bán kính lỗ
  float k = 1. - (r - 1.3) / 3.7; if (k < 0. || k > 1.06) return vec3(0.); float v = vet(r, g, 5.5), d = pow(v, 2.3) * 3.6 * smoothstep(0., .34, k) * smoothstep(1.06, .9, k);
  return nong(k * (.72 + .5 * v)) * d * (.45 + 1.5 * k * k) * (1. + .62 * cos(g - 2.7)); } // phía quay về mình sáng hơn
float sao(vec2 q, float n, float t) { vec2 c = floor(q * n), f = fract(q * n) - .5; float s = h(c + n), k = step(.88, s); f += (vec2(h(c + 3.1), h(c + 8.7)) - .5) * .6; return k * exp(-dot(f, f) * 90.) * (.55 + .45 * sin(t * 4. + s * 90.)) * (s - .86) * 9.; }
void main() {
  vec2 p = (gl_FragCoord.xy - S * .5) / min(S.x, S.y); float r = length(p), R1 = max(R, 1e-4), x = r / R1, c = cos(${NGHIENG}), s = sin(${NGHIENG}); vec2 q = mat2(c, s, -s, c) * p;
  float toi = smoothstep(0., .5, M * 2.4 - r); vec3 col = vec3(.022, .010, .045) * toi;
  float be = R1 * R1 * 1.7 / max(r * r, 1e-5), vong = 1.5 * R1 / max(r, .02); vec2 l = p * (1. - be); float cv = cos(vong), sv = sin(vong); l = mat2(cv, sv, -sv, cv) * l; // ánh sao bị bẻ cong và xoắn quanh lỗ
  vec3 nen = vec3(.9, .93, 1.) * (sao(l, 15., T) + .8 * sao(l + 4., 27., T)) + vec3(.34, .10, .40) * pow(vn(l * 3.2 + 9., 64.), 3.) * .55 + vec3(.10, .12, .42) * pow(vn(l * 2.3 + 30., 64.), 3.) * .5; col += nen * toi * (1. - E);
  vec2 d = vec2(q.x, q.y / .30); float rd = length(d) / R1; vec3 mat = dia(rd, atan(d.y, d.x)), quang = vec3(0.);
  float kv = (x - 1.0) / 1.15; if (kv > 0. && kv < 1.) quang = nong(1. - kv * .8) * pow(vet(1. + kv * 3., atan(q.y, q.x), 4.), 1.8) * 2.7 * smoothstep(0., .16, kv) * pow(1. - kv, 1.5) * mix(.5, 1.15, smoothstep(-.5, .8, q.y / r)) * (1. - .4 * q.x / r); // mặt sau của đĩa bị bẻ cong thành quầng ôm quanh lỗ
  vec3 sang = quang + nong(.5) * .30 * exp(-max(0., x - 1.) * .95); if (q.y > 0.) sang += mat; col += sang * D; col *= smoothstep(.96, 1.03, x);
  col += vec3(1., .86, .66) * D * (1.5 * exp(-pow((x - 1.045) / .032, 2.)) + .3 * exp(-pow((x - 1.05) / .13, 2.))); if (q.y <= 0.) col += mat * D * 1.15; // vành sáng mảnh, rồi nửa trước của đĩa vắt ngang mặt lỗ
  float tia = pow(vn(vec2(3., (atan(p.y, p.x) / 6.28318 + .5) * 46.), 46.), 3.); col += F * (vec3(1., .93, .8) * (exp(-r * 5.5) * 3. + exp(-r * 1.4) * .5) + vec3(1., .62, .46) * tia * exp(-r * 2.) * 2.4);
  float o1 = exp(-pow((r - W) / (.012 + W * .05), 2.)) * smoothstep(1.35, .1, W) * step(.001, W); col += vec3(1., .72, .58) * o1 * 1.3 + vec3(.55, .32, 1.) * exp(-pow((r - W * .86) / (.02 + W * .07), 2.)) * smoothstep(1.2, .1, W) * step(.001, W) * .6;
  col = 1. - exp(-col * 1.35); float a = max(toi, max(col.r, max(col.g, col.b))); col = mix(col, vec3(.0784, .0235, .0588), E * (1. - smoothstep(.1, .8, max(col.r, col.g)))); o = vec4(col, a); }`;
// Tấm ảnh: mỗi đỉnh lưới được kéo về tâm mạnh yếu tùy khoảng cách, nên nửa gần lỗ dài ra và quay trước, nửa xa lết theo sau
const CARD_V = `#version 300 es
precision highp float; in vec2 g; uniform vec2 S, half_, C; uniform float phi, k, w, e; out vec2 uv; out float gan;
void main() {
  uv = vec2(g.x * .5 + .5, .5 - g.y * .5); float c = cos(phi), s = sin(phi), rc = max(length(C), 1e-3); vec2 P = C + mat2(c, s, -s, c) * (g * half_ * k);
  float r = max(length(P), 1e-3), da = atan(P.y, P.x) - atan(C.y, C.x); da = da > 3.14159 ? da - 6.28318 : da < -3.14159 ? da + 6.28318 : da;
  float lech = log(r / rc), rr = rc * exp(lech * (1. + 1.7 * w)); float th = atan(C.y, C.x) + da * (1. - .45 * w) - lech * 1.5 * w; vec2 V = mix(P, rr * vec2(cos(th), sin(th)), min(1., w * 4.));
  float a = ${NGHIENG} * e; V.y *= mix(1., ${DET}, e); V = mat2(cos(a), sin(a), -sin(a), cos(a)) * V; gan = length(V); gl_Position = vec4(V * 2. / S, 0., 1.); }`;
const CARD_F = `#version 300 es
precision highp float; in vec2 uv; in float gan; uniform sampler2D anh; uniform float R, w, mo; out vec4 o;
void main() { float x = gan / max(R, 1e-3); if (x < 1.02) discard; vec4 c = texture(anh, uv); float n = w * smoothstep(3.4, 1.05, x); vec3 v = mix(c.rgb, c.rgb * vec3(1.35, .72, .55) + vec3(.55, .20, .10) * n, n * .85); v += vec3(1., .74, .45) * pow(smoothstep(1.7, 1.02, x), 2.) * 1.2 * w; o = mo < 1. ? vec4(mix(vec3(1., .42, .62), vec3(1., .72, .36), n) * dot(c.rgb, vec3(.33)) * mo, 0.) : vec4(v * c.a, c.a); }`; // mo < 1 là vệt sáng phía sau
// Bụi sáng bị hút vào theo đường xoắn
const DUST_V = `#version 300 es
precision highp float; in vec4 a; uniform vec2 S; uniform float T, R, L, D; out vec3 v;
void main() { float u = fract(a.x + T * (.22 + .5 * a.y) * (.5 + .9 * smoothstep(.4, 3.4, T))), q = 1. - u, r = R * .9 + (L - R) * q * q * (.55 + .75 * a.z), g = a.w * 6.28318 - 7. * pow(u, 1.7) - T * .5; vec2 p = vec2(cos(g), sin(g) * ${DET}) * r; float c = cos(${NGHIENG}), s = sin(${NGHIENG}); p = mat2(c, s, -s, c) * p;
  float vao = smoothstep(0., .15, u) * smoothstep(1., .93, u); v = mix(vec3(1., .82, .52), mix(vec3(1., .5, .72), vec3(.75, .82, 1.), step(.66, a.z)), step(.36, a.z)) * vao * D * (.35 + a.y) * smoothstep(1., 1.12, length(p) / max(R, 1e-3)); /* không bay vào giữa lỗ */ gl_PointSize = (1.4 + 3.4 * a.y) * min(S.x, S.y) / 520. * (1. + 1.2 * u); gl_Position = vec4(p * 2. / S, 0., 1.); }`;
const DUST_F = `#version 300 es
precision highp float; in vec3 v; out vec4 o; void main() { float d = length(gl_PointCoord - .5) * 2.; o = vec4(v * pow(max(0., 1. - d), 1.8) * 1.5, 0.); }`;

// Chụp một tấm trên dây (ảnh hoặc giấy ghi chú) thành một hình
function chupThe(card, d) {
  const w = card.offsetWidth, h = card.offsetHeight, c = document.createElement('canvas'), x = c.getContext('2d'), cs = getComputedStyle(card); c.width = Math.max(2, w * d); c.height = Math.max(2, h * d); x.scale(c.width / w, c.height / h);
  x.fillStyle = cs.backgroundColor; x.fillRect(0, 0, w, h);
  for (const n of card.children) {
    if (n.tagName === 'CANVAS') x.drawImage(n, n.offsetLeft, n.offsetTop, n.offsetWidth, n.offsetHeight);
    else if (n.tagName === 'FIGCAPTION' || n.tagName === 'SPAN') {
      const f = getComputedStyle(n), z = parseFloat(f.fontSize); x.font = `${f.fontWeight} ${z}px ${f.fontFamily}`; x.fillStyle = f.color; x.textAlign = 'center'; x.textBaseline = 'middle'; const rows = []; let cur = '';
      for (const q of n.textContent.split(' ')) { const t = cur ? cur + ' ' + q : q; if (cur && x.measureText(t).width > n.offsetWidth) { rows.push(cur); cur = q; } else cur = t; } rows.push(cur);
      rows.forEach((s, i) => x.fillText(s, n.offsetLeft + n.offsetWidth / 2, n.offsetTop + n.offsetHeight / 2 + (i - (rows.length - 1) / 2) * z * 1.2));
    }
  }
  return c;
}

// Mở sẵn bộ vẽ và dịch shader lúc người chơi còn xem dây ảnh, để lúc chạm hộp quà không khựng. Chưa hỏi kết quả nên trình duyệt dịch ngầm được
let san = null;
export function moSan() {
  if (san || NHE) return; const cv = document.createElement('canvas'), gl = cv.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) return;
  const dich = (v, f, ten) => { const p = gl.createProgram(); for (const [type, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); } gl.bindAttribLocation(p, 0, ten); gl.linkProgram(p); return p; };
  san = { cv, gl, P: [dich(FULL, HOLE, 'g'), dich(CARD_V, CARD_F, 'g'), dich(DUST_V, DUST_F, 'a')] }; gl.flush();
}

export function locXoay(cards, box, { calm, sound }) {
  const den = document.createElement('div'), toi = () => { den.replaceChildren(); den.classList.add('toi'); return den; }; den.className = 'loc-xoay'; box.append(den); if (calm || NHE) return Promise.resolve(toi()); /* máy yếu không mở thêm WebGL thứ hai */
  try { return chay(cards, box, den, sound).then(toi, toi); } catch (e) { console.warn('Bỏ qua lỗ đen:', e); return Promise.resolve(toi()); }
}

function chay(cards, box, den, sound) {
  moSan(); if (!san) throw Error('không có WebGL2'); const { cv, gl, P } = san; san = null; if (gl.isContextLost()) throw Error('mất bộ vẽ');
  const [lo, the, bui] = P.map(p => { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p) || gl.getAttachedShaders(p).map(s => gl.getShaderInfoLog(s)).join()); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const k = gl.getActiveUniform(p, i).name; u[k] = gl.getUniformLocation(p, k); } return { p, u }; });
  const W = innerWidth, H = innerHeight, to = Math.min(W, H), vao = data => { const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); return v; };
  const luoi = [], chi = []; for (let j = 0; j <= LUOI; j++) for (let i = 0; i <= LUOI; i++) luoi.push(i / LUOI * 2 - 1, j / LUOI * 2 - 1); for (let j = 0; j < LUOI; j++) for (let i = 0; i < LUOI; i++) { const a = j * (LUOI + 1) + i, b = a + LUOI + 1; chi.push(a, a + 1, b, a + 1, b + 1, b); }
  const vLuoi = vao(luoi); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(chi), gl.STATIC_DRAW);
  const SO_BUI = to < 600 ? 260 : 460, vBui = vao(Array.from({ length: SO_BUI * 4 }, Math.random)); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); const vTrong = gl.createVertexArray();
  gl.enable(gl.BLEND); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); const mip = Math.min(1.5, devicePixelRatio || 1);
  const L = cards.map((card, i) => { // toạ độ tính từ giữa màn hình, y hướng lên, đơn vị là điểm ảnh
    const r = card.getBoundingClientRect(), tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, chupThe(card, mip)); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const x = r.left + r.width / 2 - W / 2, y = Math.max(-H * 0.85, Math.min(H * 0.85, H / 2 - r.top - r.height / 2)), g0 = Math.atan2(y, x), want = i / cards.length * TAU; // tấm ở xa ngoài màn hình được kéo lại gần cho kịp bay vào
    return { tex, half: [card.offsetWidth / 2, card.offsetHeight / 2], phi: -(parseFloat(getComputedStyle(card).rotate) || 0) * Math.PI / 180, d0: Math.hypot(x, y), g0, dg: ((want - g0) % TAU + TAU * 1.5) % TAU - Math.PI, vong: to * (0.40 + 0.05 * (i % 3)), tre: 0.30 + i * Math.min(0.11, 0.9 / cards.length), co: Math.min(1, to * 0.30 / card.offsetWidth) };
  });
  // Đường bay của tấm c ở giây t: gom vào vòng, quay nhanh dần, rồi rơi. w là mức bị kéo dài
  const bay = (c, t) => { const u = cl((t - c.tre) / 2.15), e = em(u / 0.42), roi = cl((u - 0.36) / 0.64), q = (c.d0 + (c.vong - c.d0) * e) * (1 - roi ** 2.1) + to * 0.02, g = c.g0 + c.dg * e - TAU * 1.75 * u ** 2.3; return { u, e, q, C: [Math.cos(g) * q, Math.sin(g) * q], phi: c.phi - (TAU * 0.9) * u ** 1.8 * (c.dg > 0 ? 1 : 0.7), k: (1 + (c.co * 0.92 - 1) * e) * (1 - 0.55 * roi ** 1.4), w: em(roi * 1.15) }; };
  let ti = Math.min(1.5, devicePixelRatio || 1), t0 = 0, truoc = 0, cham = 0, xong; const cua = box.querySelector('.scroll');
  const co = () => { cv.width = Math.round(W * ti); cv.height = Math.round(H * ti); gl.viewport(0, 0, cv.width, cv.height); };
  const ve = t => {
    const k = em((t - 0.1) / 1.0), nay = 1 + 0.10 * Math.sin(cl((t - 0.2) / 0.9) * Math.PI) + 0.035 * Math.sin(t * 9) * em((t - 1.4) / 1.5), sap = cl((t - SAP + 0.32) / 0.32), R = 0.128 * k * nay * (1 + 0.14 * em((t - 1.6) / 1.4)) * (1 - sap ** 2.2), D = em((t - 0.15) / 0.9) * (1 + 1.3 * sap ** 2) * (t < SAP ? 1 : 0), no = t - SAP, F = no > 0 ? Math.exp(-no * 5.2) * 1.5 : 0;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(lo.p); gl.bindVertexArray(vTrong); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniform2f(lo.u.S, cv.width, cv.height);
    for (const [n, v] of Object.entries({ T: t, R, M: em(t / 1.15), D, F, W: no > 0 ? no * 1.75 : 0, E: em(no / 0.7) })) gl.uniform1f(lo.u[n], v); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (t >= SAP) return;
    gl.useProgram(bui.p); gl.bindVertexArray(vBui); gl.blendFunc(gl.ONE, gl.ONE); gl.uniform2f(bui.u.S, W, H); gl.uniform1f(bui.u.T, t); gl.uniform1f(bui.u.R, R * to); gl.uniform1f(bui.u.L, Math.hypot(W, H) * 0.5); gl.uniform1f(bui.u.D, em((t - 0.4) / 0.8) * (1 - sap)); gl.drawArrays(gl.POINTS, 0, SO_BUI);
    gl.useProgram(the.p); gl.bindVertexArray(vLuoi); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniform2f(the.u.S, W, H); gl.uniform1f(the.u.R, R * to);
    const xep = L.map(c => [c, bay(c, t)]).filter(([, b]) => b.u < 1).sort((a, b) => b[1].q - a[1].q); // tấm gần lỗ vẽ sau cùng
    for (const [c, b] of xep) { gl.bindTexture(gl.TEXTURE_2D, c.tex); gl.uniform2f(the.u.half_, ...c.half); for (let n = b.w > 0.08 ? 3 : 0; n >= 0; n--) { const v = n ? bay(c, t - n * 0.028) : b; gl.uniform2f(the.u.C, ...v.C); for (const m of ['phi', 'k', 'w', 'e']) gl.uniform1f(the.u[m], v[m]); gl.uniform1f(the.u.mo, n ? 0.24 / n * b.w : 1); gl.drawElements(gl.TRIANGLES, chi.length, gl.UNSIGNED_SHORT, 0); } } // vài bóng mờ phía sau cho ra vệt chuyển động
  };
  co(); ve(0); gl.finish(); den.append(cv); cards.forEach(c => { c.style.visibility = 'hidden'; }); sound.hole(SAP);
  const hut = cua?.animate([{ transform: 'none', opacity: 1 }, { transform: 'rotate(-14deg) scale(.55)', opacity: 0 }], { duration: 1250, easing: 'cubic-bezier(.5, 0, .9, .5)', fill: 'forwards' }); // dây đèn phía sau cũng bị hút vào
  den.tua = s => { t0 = performance.now() - s * 1000; den.dung = true; ve(s); }; // cho việc thử: dừng ở giây s
  return new Promise(ok => { xong = ok; requestAnimationFrame(function khung(n) {
    if (!den.isConnected) return xong(); if (den.dung) return requestAnimationFrame(khung); t0 ||= performance.now(); const t = Math.max(0, n - t0) / 1000; if (truoc) cham = cham * 0.85 + Math.min(80, n - truoc) * 0.15; truoc = n;
    if (cham > 27 && ti > 0.6 && t > 0.5) { ti = Math.max(0.6, ti * 0.7); cham = 16; co(); } // máy đuối thì vẽ thưa điểm ảnh hơn, hình vẫn đủ nhịp
    ve(Math.min(t, HET)); if (t < HET) requestAnimationFrame(khung); else xong();
  }); }).finally(() => { hut?.cancel(); gl.getExtension('WEBGL_lose_context')?.loseContext(); });
}
