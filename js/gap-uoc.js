// Gấp điều ước: tờ giấy có lời ước gập lại hai lần, vo thành ngôi sao giấy rồi bay đi, kéo theo vệt sáng. Chơi nhóm thì mỗi người một ngôi sao một màu,
// sao của người trước treo lơ lửng phía trên trong lúc người sau viết, đủ người thì cả bầy xoáy vào nhau, lóe sáng rồi bay lên cây
import { cl, eio, TAU } from './shapes.js';
export const MAU_SAO = [['#fff4b8', '#ffc52e', '#d9820c'], ['#ffe0ec', '#ff7fae', '#c2316e'], ['#dcf6ff', '#63c3f5', '#1f73b8']]; // sáng, giữa, tối
const GAP = 1.95, BAY = 0.95; // giây: gấp xong thành sao, bay tới chỗ treo
const back1 = v => 1 + 2.4 * (v - 1) ** 3 + 1.4 * (v - 1) ** 2, em = v => (v = cl(v)) * v * (3 - 2 * v), tron = (a, b, k) => a + (b - a) * k;
const GOC = Array.from({ length: 10 }, (_, i) => -Math.PI / 2 + i * TAU / 10);
// Mười đỉnh sao, và mười điểm tương ứng trên mép tờ giấy đã gập (nửa rộng a, nửa cao b), để biến hình dần từ giấy sang sao
const saoDinh = r => GOC.map((g, i) => [Math.cos(g) * r * (i % 2 ? 0.47 : 1), Math.sin(g) * r * (i % 2 ? 0.47 : 1)]);
const giayDinh = (a, b) => GOC.map(g => { const c = Math.cos(g), s = Math.sin(g), k = Math.min(a / Math.max(1e-6, Math.abs(c)), b / Math.max(1e-6, Math.abs(s))); return [c * k, s * k]; });

function veSao(x, D, [sang, giua, toi], nep = 1) { // D: mười đỉnh. nep: độ rõ của các nếp gấp sáng tối
  x.beginPath(); D.forEach(([a, b]) => x.lineTo(a, b)); x.closePath(); x.fillStyle = giua; x.fill(); if (nep <= 0) return;
  const g = x.globalAlpha; for (let i = 0; i < 10; i++) { const [a, b] = D[i], [c, d] = D[(i + 1) % 10]; x.globalAlpha = g * nep * (i % 2 ? 0.85 : 0.62); x.fillStyle = i % 2 ? sang : toi; x.beginPath(); x.moveTo(0, 0); x.lineTo(a, b); x.lineTo(c, d); x.fill(); } x.globalAlpha = g;
}
// Tờ giấy có lời ước viết tay, vẽ sẵn một lần
function toGiay(loi, w, h, d) {
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = w * d; c.height = h * d; x.scale(d, d); const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#fffaf0'); g.addColorStop(1, '#ffeccb'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.strokeStyle = 'rgba(226, 169, 106, .7)'; x.lineWidth = 1.5; x.setLineDash([2, 5]); x.strokeRect(8, 8, w - 16, h - 16); x.setLineDash([]); x.fillStyle = '#6b2622'; x.textAlign = 'center'; x.textBaseline = 'middle';
  for (let z = 25; z > 11; z -= 2) { x.font = `${z}px "Patrick Hand", cursive`; const rows = []; for (const doan of loi.split('\n')) { let cur = ''; for (const t of doan.split(' ')) { const q = cur ? cur + ' ' + t : t; if (cur && x.measureText(q).width > w - 40) { rows.push(cur); cur = t; } else cur = q; } rows.push(cur); } if (rows.length * z * 1.25 > h - 34 && z > 13) continue; rows.forEach((r, i) => x.fillText(r, w / 2, h / 2 + (i - (rows.length - 1) / 2) * z * 1.25)); break; }
  return c;
}

export class SanUoc {
  constructor(box, so, { calm, sound }) {
    const cv = document.createElement('canvas'); cv.className = 'san-uoc'; cv.setAttribute('aria-hidden', 'true'); box.append(cv); Object.assign(this, { cv, so, calm, sound, x: cv.getContext('2d'), sao: [], hat: [], t: 0, gap: null, doan: null, vong: null });
    let truoc = performance.now(); const khung = n => { if (!cv.isConnected) return; requestAnimationFrame(khung); const dt = Math.min(0.05, Math.max(0, n - truoc) / 1000); truoc = n; if (!cv.hidden) this.ve(dt); }; this.co(); requestAnimationFrame(khung);
  }
  co() { const d = (this.d = Math.min(2, devicePixelRatio || 1)); this.W = innerWidth; this.H = innerHeight; this.cv.width = this.W * d; this.cv.height = this.H * d; this.cho = i => [this.W / 2 + (i - (this.so - 1) / 2) * Math.min(120, this.W / 3.6), 98]; } // cho: chỗ treo sao thứ i trong lúc chờ người sau
  dung() { this.cv.remove(); }
  tia(x, y, n, v, mau) { if (this.calm) return; for (let i = 0; i < n && this.hat.length < 420; i++) { const g = Math.random() * TAU, q = v * (0.25 + Math.random()); this.hat.push({ x, y, vx: Math.cos(g) * q, vy: Math.sin(g) * q, a: 0, T: 0.5 + Math.random() * 0.8, s: 1.2 + Math.random() * 2.8, mau: Math.random() < 0.35 ? '#fff' : mau, g: 90 }); } }
  vet(x, y, mau, n = 2) { for (let i = 0; i < n && this.hat.length < 420; i++) this.hat.push({ x: x + (Math.random() - 0.5) * 14, y: y + (Math.random() - 0.5) * 14, vx: (Math.random() - 0.5) * 26, vy: (Math.random() - 0.5) * 26 + 10, a: 0, T: 0.45 + Math.random() * 0.7, s: 1 + Math.random() * 2.4, mau: Math.random() < 0.4 ? '#fff' : mau, g: 24 }); }
  // Gấp tờ giấy của người thứ i. khung: chỗ tấm bảng đang đứng. treo: xong thì treo lên trên chờ người sau, không thì đứng yên chờ bay lên cây
  gapGiay(i, { ten, loi, khung, treo }) {
    const w = Math.min(300, this.W * 0.76), h = w * 0.7; this.co(); this.gap = { i, ten, treo, t: 0, w, h, giay: toGiay(loi, w, h, this.d), X: khung.left + khung.width / 2, Y: Math.max(h, Math.min(this.H - h, khung.top + khung.height / 2)), moc: 0 };
    return new Promise(ok => { this.gap.xong = ok; });
  }
  // Cả bầy sao xoáy vào giữa, lóe sáng (gọi giua để đổi cảnh phía dưới), rồi mỗi ngôi bay tới đích của mình. dich(): các điểm [x, y], hỏi lại mỗi khung vì cảnh mới đang hiện
  bayLen(giua, dich) { this.vong = { t: 0, giua, dich, tu: this.sao.map(s => [s.x, s.y]), noi: this.sao.length > 1 ? 1.25 : 0.55 }; this.sound.whoosh(); return new Promise(ok => { this.vong.xong = ok; }); }

  ve(dt) {
    const { x, W, H, d } = this; if (W !== innerWidth || H !== innerHeight) this.co(); this.t += dt; x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, this.W, this.H);
    if (this.gap) this.veGap(dt); if (this.vong) this.veVong(dt); else for (const s of this.sao) if (s.treo) { [s.x, s.y] = this.cho(s.i); s.y += Math.sin(this.t * 1.7 + s.i * 2) * 4; if (Math.random() < dt * 5) this.vet(s.x, s.y, MAU_SAO[s.i % 3][1], 1); }
    for (const s of this.sao) this.motSao(s); x.globalCompositeOperation = 'lighter';
    this.hat = this.hat.filter(p => (p.a += dt) < p.T); for (const p of this.hat) { p.vx *= 1 - dt * 1.6; p.vy += (p.g - p.vy * 1.6) * dt; p.x += p.vx * dt; p.y += p.vy * dt; const k = 1 - p.a / p.T; x.globalAlpha = k; x.fillStyle = p.mau; const r = p.s * (0.4 + 0.6 * k), n = r * 0.28; x.beginPath(); x.moveTo(p.x, p.y - r * 2); x.lineTo(p.x + n, p.y - n); x.lineTo(p.x + r * 2, p.y); x.lineTo(p.x + n, p.y + n); x.lineTo(p.x, p.y + r * 2); x.lineTo(p.x - n, p.y + n); x.lineTo(p.x - r * 2, p.y); x.lineTo(p.x - n, p.y - n); x.fill(); }
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  }
  quang(X, Y, r, mau, a) { const { x } = this, g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, mau); g.addColorStop(1, 'rgba(0, 0, 0, 0)'); x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = a; x.fillStyle = g; x.fillRect(X - r, Y - r, r * 2, r * 2); x.restore(); }
  motSao({ x: X, y: Y, r, i, ten, chu = 0, lat = 0, an }) {
    if (an) return; const { x } = this, mau = MAU_SAO[i % 3]; this.quang(X, Y, r * 2.7, mau[1], 0.42 + 0.12 * Math.sin(this.t * 3 + i)); x.save(); x.translate(X, Y); x.rotate(Math.sin(this.t * 1.3 + i) * 0.12); const c = Math.cos(lat); x.scale(Math.sign(c || 1) * Math.max(0.16, Math.abs(c)), 1); veSao(x, saoDinh(r), mau); x.restore();
    if (chu > 0.01 && ten) { x.globalAlpha = chu; x.font = '700 15px "Baloo 2", system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 4; x.lineJoin = 'round'; x.strokeStyle = 'rgba(30, 10, 34, .85)'; x.strokeText(ten, X, Y + r + 13); x.fillStyle = mau[0]; x.fillText(ten, X, Y + r + 13); x.globalAlpha = 1; }
  }
  tieng(G, moc, f) { if (G.t >= moc && G.moc < moc) { G.moc = moc; f(); } }
  veGap(dt) {
    const G = this.gap, { x } = this, { w, h, i } = G, mau = MAU_SAO[i % 3]; G.t += dt; const t = G.t, to = back1(cl(t / 0.4)), a1 = Math.PI * em((t - 0.42) / 0.46), a2 = Math.PI * em((t - 0.86) / 0.44), bien = cl((t - 1.3) / (GAP - 1.3)), h2 = h / 2, nang = -34 * em(t / 1.4);
    this.tieng(G, 0.45, () => this.sound.tap()); this.tieng(G, 0.9, () => this.sound.tap()); this.tieng(G, 1.62, () => { this.sound.chime(i + 1); this.tia(G.X, G.Y - 34, 70, 230, mau[1]); });
    if (bien < 1) {
      x.save(); x.globalAlpha = cl(t / 0.22); x.translate(G.X, G.Y + nang); x.scale(0.72 + 0.28 * to, 0.72 + 0.28 * to); this.quang(0, 0, w * 0.75, mau[1], 0.16 + 0.3 * bien);
      const lung = (g0, g1) => { const g = x.createLinearGradient(-w / 2, -h2, w / 2, h2); g.addColorStop(0, g0); g.addColorStop(1, g1); return g; };
      if (a1 < Math.PI) { // gập nửa dưới lên trên
        x.translate(0, h / 4 * (1 - Math.cos(a1)) / 2); const c = Math.cos(a1), s = Math.sin(a1), iw = G.giay.width, ih = G.giay.height; x.drawImage(G.giay, 0, 0, iw, ih / 2, -w / 2, -h2, w, h2);
        if (c > 0) for (let j = 0, N = 18; j < N; j++) { const v = j / N, k = w * (1 + s * v * 0.2); x.drawImage(G.giay, 0, ih / 2 * (1 + v), iw, ih / 2 / N, -k / 2, v * h2 * c, k, h2 / N * c + 0.7); }
        const k = w * (1 + s * 0.2) / 2; x.beginPath(); x.moveTo(-w / 2, 0); x.lineTo(w / 2, 0); x.lineTo(k, h2 * c); x.lineTo(-k, h2 * c); x.closePath(); x.fillStyle = c > 0 ? `rgba(90, 40, 20, ${0.26 * s})` : lung('#fff1d4', '#f6d9a8'); x.fill();
      } else if (a2 < Math.PI) { // gập nửa phải sang trái
        x.translate(w / 4 * (1 - Math.cos(a2)) / 2, h / 4); const c = Math.cos(a2), s = Math.sin(a2), k = h2 * (1 + s * 0.24); x.fillStyle = lung('#fff1d4', '#f6d9a8'); x.fillRect(-w / 2, -h2, w / 2, h2);
        x.beginPath(); x.moveTo(0, -h2); x.lineTo(w / 2 * c, -h2 / 2 - k / 2); x.lineTo(w / 2 * c, -h2 / 2 + k / 2); x.lineTo(0, 0); x.closePath(); x.fillStyle = lung('#fff1d4', '#f6d9a8'); x.fill(); x.fillStyle = `rgba(90, 40, 20, ${0.08 + 0.2 * s})`; x.fill(); x.strokeStyle = 'rgba(170, 110, 60, .35)'; x.lineWidth = 1; x.beginPath(); x.moveTo(0, -h2); x.lineTo(0, 0); x.stroke();
      } else { // biến thành ngôi sao: mép giấy co về mười đỉnh, vừa xoay vừa phồng
        const k = back1(em(bien)), A = giayDinh(w / 4, h / 4), B = saoDinh(44), phong = 1 + 0.35 * Math.sin(Math.PI * bien); x.rotate(TAU * em(bien)); x.scale(phong, phong); const D = A.map(([p, q], j) => [tron(p, B[j][0], k), tron(q, B[j][1], k)]), m = em(bien * 1.5);
        veSao(x, D, m > 0.5 ? mau : ['#fffaf0', '#fbe6c0', '#e8c48c'], em((bien - 0.15) / 0.5)); if (m > 0 && m < 1) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.sin(Math.PI * m) * 0.8; veSao(x, D, ['#fff', '#fff', '#fff'], 0); }
      }
      x.restore(); return;
    }
    let s = G.sao; if (!s) { this.sao.push(s = G.sao = { i, ten: G.ten, r: 44, x: G.X, y: G.Y + nang, chu: 0 }); G.tu = [s.x, s.y]; }
    const e = t - GAP; if (e < 0.6) { s.y = G.tu[1] + Math.sin(e * 5) * 5; s.lat = TAU * em(e / 0.6); s.chu = em(e / 0.3); return; }
    if (!G.treo) { s.lat = 0; this.gap = null; return G.xong(); }
    const u = cl((e - 0.6) / BAY), k = eio(u), [bx, by] = this.cho(i), cong = (i % 2 ? -1 : 1) * Math.min(130, this.W * 0.3); this.tieng(G, GAP + 0.61, () => this.sound.whoosh());
    s.x = tron(G.tu[0], bx, k) + Math.sin(Math.PI * k) * cong; s.y = tron(G.tu[1], by, k); s.r = tron(44, 21, k); s.lat = TAU * 2 * k; this.vet(s.x, s.y, mau[1], this.calm ? 0 : 3);
    if (u >= 1) { s.lat = 0; s.treo = true; this.tia(bx, by, 26, 120, mau[1]); this.sound.lamp(i, 9); this.gap = null; G.xong(); }
  }
  veVong(dt) {
    const V = this.vong, n = this.sao.length, cx = this.W / 2, cy = this.H * 0.42; V.t += dt; const t = V.t, noi = V.noi;
    if (t < noi) { const u = t / noi, k = em(u / 0.55), thu = 1 - em((u - 0.5) / 0.5) ** 1.5; this.sao.forEach((s, j) => { const g = j / n * TAU + u * u * 13, q = n > 1 ? Math.min(118, this.W * 0.28) * thu : 0; s.x = tron(V.tu[j][0], cx + Math.cos(g) * q, k); s.y = tron(V.tu[j][1], cy + Math.sin(g) * q * 0.8, k); s.r = tron(s.r, 34, dt * 4); s.chu = Math.max(0, (s.chu || 0) - dt * 4); s.lat = u * u * 12; this.vet(s.x, s.y, MAU_SAO[s.i % 3][1], 3); }); return; }
    if (!V.no) { V.no = true; this.sao.forEach(s => this.tia(cx, cy, 90 / n, 420, MAU_SAO[s.i % 3][1])); this.sound.chime(4); if (this.sound.ctx) this.sound.kick(this.sound.ctx.currentTime, this.sound.master); V.giua(); }
    const e = t - noi, { x } = this, loe = Math.exp(-e * 4.5); if (loe > 0.02) this.quang(cx, cy, Math.max(this.W, this.H) * (0.25 + e), '#fff0c4', loe); const vong = e * 620; if (e < 0.9) { x.globalAlpha = (1 - e / 0.9) * 0.7; x.strokeStyle = '#ffe6a6'; x.lineWidth = 10 * (1 - e / 0.9) + 1; x.beginPath(); x.arc(cx, cy, vong, 0, TAU); x.stroke(); x.globalAlpha = 1; }
    const D = V.dich(); let het = true; this.sao.forEach((s, j) => { const u = cl((e - 0.18 - j * 0.16) / 1.15), k = eio(u), [bx, by, br = 28] = D[j] || [cx, cy]; if (u < 1) het = false; s.x = tron(cx, bx, k) + Math.sin(Math.PI * k) * (j % 2 ? -90 : 90) * (this.W < 600 ? 0.8 : 1.4); s.y = tron(cy, by, k) - Math.sin(Math.PI * k) * 40; s.r = tron(34, br, k); s.lat = TAU * 2 * k; if (u > 0 && u < 1) this.vet(s.x, s.y, MAU_SAO[s.i % 3][1], 4); else if (u >= 1 && !s.den) { s.den = true; this.tia(bx, by, 34, 150, MAU_SAO[s.i % 3][1]); this.sound.lamp(j + 2, 12); } });
    if (het && !V.het) { V.het = true; V.xong(); this.sao.forEach(s => { s.an = true; }); setTimeout(() => this.dung(), 1400); } // sao thật trong trang đã hiện, để bụi sáng tan nốt
  }
}
