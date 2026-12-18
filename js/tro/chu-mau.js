// Chữ một đằng màu một nẻo: bấm màu của chữ chứ không phải nghĩa của chữ. Thay cho Cấm cười khi không có camera
const C = [['ĐỎ', '#ff5560'], ['XANH', '#4db2ff'], ['VÀNG', '#ffd24a'], ['TÍM', '#b98aff']], N = 10, TIME = 2;
export default {
  id: 'chu-mau', ten: 'Chữ lừa mắt', moi: 'Chữ ĐỎ mà tô màu xanh thì bấm gì? Nghe dễ lắm, thử đi:',
  async run(g) {
    await g.intro('Chữ lừa mắt', 'Bấm theo <b>màu</b> của chữ, đừng bấm theo nghĩa. Mỗi chữ có 2 giây.<br><b class="sum">Ví dụ: <span style="color:#4db2ff">ĐỎ</span> thì bấm XANH</b>', 'Dễ ợt'); let right = 0, last = -1; const top = g.el('', 'score'); g.box.append(top);
    for (let i = 0; i < N; i++) {
      let ink = Math.floor(Math.random() * 4); if (ink === last) ink = (ink + 1) % 4; last = ink; const word = i % 5 === 4 ? ink : (ink + 1 + Math.floor(Math.random() * 3)) % 4, w = g.el(`<h2 style="color:${C[ink][1]}">${C[word][0]}</h2>`, 'bang huge');
      top.innerHTML = `${i + 1}/${N} &nbsp; Đúng: <b>${right}</b>`; g.box.append(w); const a = await g.choose(C.map(c => c[0]), { time: TIME, cls: 'four' }); w.remove(); if (a === ink) { right++; g.sound.tick(); } else g.sound.boing(0);
    }
    g.stats.mau = right; return right >= 9 ? { thang: true, tieu: `${right}/${N}, não nhanh thật!`, giai: 'Bạn thắng được thói quen đọc chữ của chính mình.' } : { thang: false, tieu: `Đúng ${right}/${N}`, giai: 'Não đọc chữ nhanh hơn nhìn màu, nên nó cứ giành trả lời trước bạn.' };
  }
};
