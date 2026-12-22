// Dùng bộ điểm của cùng hình 3D trên trình duyệt không hỗ trợ WebGL 2.
import { cloud, dot, make, eio, rng, TAU } from './shapes.js';

const uniforms = keys => Object.fromEntries(keys.map(k => [k, { value: 0 }]));

class Cloud {
  constructor(n, seed, source) {
    this.n = n;
    this.seed = seed;
    this.points = source?.points || {};
    this.u = uniforms(['size', 'alpha', 'm', 'open', 't']);
  }
  set(values) {
    for (const key in values) if (this.u[key]) this.u[key].value = values[key];
  }
  shape(side, id) { this.points[side] = make(id, this.n, this.seed); }
  put(side, pose) { this[side] = pose; }
  follow(source) {
    for (const key in this.u) this.u[key].value = source.u[key].value;
  }
  draw(x) {
    const { alpha, size, t, m, open } = this.u;
    if (alpha.value <= 0.01) return;
    const mix = eio(m.value);
    for (const side of ['A', 'B']) {
      const pose = this[side], opacity = alpha.value * (side === 'B' ? mix : 1 - mix);
      if (!pose || opacity <= 0.01 || !this.points[side]) continue;
      const axis = pose.frame?.ex;
      const rz = axis ? Math.atan2(axis[1], axis[0]) : 0;
      cloud(x, this.points[side], { ...pose, rz, t: t.value, open: open.value }, size.value * 0.84, opacity);
    }
  }
}

export class CanvasStage {
  constructor(canvas) {
    this.ctx = canvas.getContext('2d');
    this.main = new Cloud(1150, 9);
    this.crown = new Cloud(1050, 3);
    this.beard = new Cloud(1400, 5);
    this.extra = [0, 1].map(() => Object.fromEntries(['main', 'crown', 'beard'].map(k => [
      k, new Cloud(this[k].n, this[k].seed, k === 'crown' ? null : this[k]) // mũ thì mỗi người một kiểu, râu và khăn dùng chung hình
    ])));
    this.clouds = [this.main, this.beard, this.crown, ...this.extra.flatMap(Object.values)];
    this.snow = { u: uniforms(['t', 'amount', 'pull', 'size']) };
    this.gold = { u: uniforms(['since', 'fade', 'size']) };
    this.gold.u.hub = { value: { set(x, y, radius) { Object.assign(this, { x, y, radius }); } } };
    const R = rng(22);
    this.sparks = Array.from({ length: 115 }, () => [R(), R(), R()]);
  }
  resize(ratio) {
    const d = this.d = Math.min(1.5, ratio), c = this.ctx.canvas;
    c.width = innerWidth * d; c.height = innerHeight * d;
    this.ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  render() {
    const x = this.ctx;
    x.clearRect(0, 0, innerWidth, innerHeight);
    for (const layer of this.clouds) layer.draw(x);
    if (this.gold.visible) {
      const { hub, since, fade, size } = this.gold.u, center = hub.value;
      for (const [a, b, c] of this.sparks) {
        const u = (since.value * 0.65 + b) % 1;
        if (since.value < b * 0.5) continue;
        dot(x, center.x + (a - 0.5) * center.radius * u * 3, center.y - Math.sin(u * 2.5) * center.radius * (1 + c * 2), size.value * 0.55, [255, 209, 105], fade.value * (1 - u));
      }
    }
    if (this.snow.visible) {
      const { amount, t, size } = this.snow.u;
      for (const [a, b, c] of this.sparks) {
        if (c < amount.value) dot(x, (a + Math.sin(t.value + b * TAU) * 0.03) * innerWidth, (b + t.value * 0.08) % 1 * innerHeight, size.value * 0.5, [245, 249, 255], 0.86);
      }
    }
    x.globalAlpha = 1;
  }
}
