// Trò chơi mẫu: chép file này để làm trò mới. Hợp đồng đầy đủ nằm trong khung.js
export default {
  id: 'mau', ten: 'Trò mẫu', huongDan: 'Nghiêng đầu để hứng sao', giay: 20, canMat: true, canTay: false,
  create(g) {
    let sao = [], cho = 0;
    return {
      update(dt) {
        cho -= dt; if (cho < 0) { cho = 0.6; sao.push({ x: g.W * (0.1 + Math.random() * 0.8), y: -20, v: g.H * 0.35 }); }
        const d = g.dau(); for (const s of sao) { s.y += s.v * dt; if (!s.xong && Math.hypot(s.x - d.x, s.y - d.y) < d.co) { s.xong = true; g.diem(1); g.tieng.trung(); } }
        sao = sao.filter(s => !s.xong && s.y < g.H + 40);
      },
      draw(x) { for (const s of sao) g.hinh(x, 'star', s.x, s.y, g.U * 0.05); },
      cham() {}, keo() {}, dung() { sao = []; }
    };
  }
};
