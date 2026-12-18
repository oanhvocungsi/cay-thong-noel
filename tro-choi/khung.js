// Khung chạy trò chơi. Trò chỉ được dùng những gì có trong g, không đụng tới DOM, camera hay mạng.
// Một trò: { id, ten, huongDan, giay, canMat, canTay, create(g) } và create trả về { update(dt), draw(x), cham(x, y), keo(x, y), dung() }
import { make, cloudStill, dot } from '../js/shapes.js';
const SO_HAT = { heart: 320, star: 400, gift: 700, snowman: 900 };
// nguon: { dau(), tay(), tieng: { trung(), hut(), xong() }, nhe, it, ten, mu }
export class Khung {
  constructor(canvas, tro, nguon, xong) {
    const d = Math.min(nguon.nhe ? 1 : 2, devicePixelRatio || 1); Object.assign(this, { canvas, tro, xong, x: canvas.getContext('2d'), conLai: tro.giay, tong: 0, t: 0, chay: true });
    const W = canvas.clientWidth, H = canvas.clientHeight; canvas.width = W * d; canvas.height = H * d; this.x.setTransform(d, 0, 0, d, 0, 0);
    this.g = { W, H, U: Math.min(W, H * 0.56), nhe: !!nguon.nhe, it: !!nguon.it, ten: nguon.ten || '', mu: nguon.mu || 'crown', dau: nguon.dau, tay: nguon.tay, tieng: nguon.tieng, diem: n => { this.tong = Math.max(0, this.tong + n); },
      // vẽ một hình hạt có sẵn: star, starS, moon, ball, heart, gift, snowman, crown, wreath, santa, bow, deer1, deer2, sled
      hinh: (x, ten, cx, cy, co, { xoay = 0, nghieng = 0, mo = 1 } = {}) => cloudStill(x, make(ten, SO_HAT[ten] || 800, 4), { x: cx, y: cy, scale: co, ry: nghieng, rz: xoay, rx: 0, t: this.t, steps: 6, plain: co < 30 }, co * 0.085, mo),
      cham: (x, cx, cy, co, mau, mo = 1) => dot(x, cx, cy, co, mau, mo) }; // một hạt sáng, mau là [r, g, b]
    this.v = tro.create(this.g);
  }
  buoc(dt) { // gọi mỗi khung hình
    if (!this.chay) return; dt = Math.min(0.05, dt); this.t += dt; this.conLai -= dt; this.v.update(dt); this.x.clearRect(0, 0, this.g.W, this.g.H); this.v.draw(this.x); if (this.conLai <= 0) this.ketThuc();
  }
  cham(x, y) { if (this.chay) this.v.cham(x, y); } keo(x, y) { if (this.chay) this.v.keo(x, y); }
  ketThuc() { if (!this.chay) return; this.chay = false; this.v.dung(); this.xong({ id: this.tro.id, diem: this.tong }); }
}
