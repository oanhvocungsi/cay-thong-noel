// Noel đọc suy nghĩ: số hai chữ số trừ đi từng chữ số của nó luôn ra bội của 9, và mọi bội của 9 trong bảng có cùng một hình
const ICON = ['🎄', '⭐', '🔔', '🎁', '🦌', '🍪', '🧦', '⛄', '🍬', '🧣', '🍎', '🌙'];
const SANTA = '<svg class="art" viewBox="0 0 124 130"><path d="M22 58C22 22 92 0 104 46c4 14 8 18 8 26l-14-4z" fill="#e23245"/><circle cx="110" cy="76" r="10" fill="#fff"/><circle cx="60" cy="72" r="36" fill="#ffdcc4"/><path d="M22 74q4 52 38 52t38-52q-12 14-22 8-16-8-32 0-10 6-22-8z" fill="#fff"/><path d="M18 52q42-18 84 0v14q-42-16-84 0z" fill="#fff"/><circle cx="46" cy="70" r="4.500" fill="#3a1d2c"/><circle cx="74" cy="70" r="4.500" fill="#3a1d2c"/><circle cx="60" cy="80" r="7" fill="#f49a86"/><path d="M50 94q10 8 20 0" stroke="#c2455a" stroke-width="4" fill="none" stroke-linecap="round"/></svg>';
export default {
  id: 'doc-nghi', ten: 'Ông già Noel đọc suy nghĩ', moi: 'Ông già Noel đoán trúng thứ bạn đang nghĩ. Không tin thì thử:',
  async run(g) {
    await g.intro('Ông già Noel đọc suy nghĩ', 'Nghĩ thầm một số từ <b>10 tới 99</b>. Đừng nói ra nhé.', 'Nghĩ xong rồi', SANTA);
    await g.intro('Giờ tính nhẩm', 'Lấy số đó trừ đi từng chữ số của nó.<br><b class="sum">Ví dụ 47: 47 − 4 − 7 = 36</b>', 'Tính xong rồi', SANTA);
    const key = ICON[Math.floor(Math.random() * ICON.length)], rest = ICON.filter(q => q !== key), cell = n => n % 9 === 0 || Math.random() < 0.06 ? key : rest[Math.floor(Math.random() * rest.length)]; // rải thêm vài ô giả cho khó lộ
    const card = g.el(`<p>Tìm kết quả của bạn, nhìn <b>hình bên cạnh</b> và nhớ lấy.</p><div class="table">${Array.from({ length: 81 }, (_, k) => `<i><b>${k + 1}</b>${cell(k + 1)}</i>`).join('')}</div>`, 'sheet'); g.box.append(card); await g.choose(['Nhớ rồi'], { cls: 'low' }); card.remove();
    const look = g.el(`${SANTA}<h2>Nhìn vào mắt ông nào...</h2><div class="sack"><span>${key}</span></div>`, 'bang mind'); g.box.append(look); g.sound.tense(true); g.stop.push(() => g.sound.tense(false)); await g.wait(2.6);
    g.sound.tense(false); look.querySelector('h2').textContent = 'Là cái này chứ gì!'; look.classList.add('out'); g.sound.lamp(1, 2); await g.wait(1.1); const ok = await g.choose(['Trời ơi đúng!', 'Sai rồi'], { cls: 'two low' }) === 0; g.stats.doc = ok;
    return ok ? { thang: true, tieu: 'Ông già Noel biết tuốt', giai: 'Bí mật nè: số nào trừ kiểu đó cũng ra 9, 18, 27... và các ô đó đều có cùng một hình. Đem đi lừa bạn bè thôi.' } : { thang: false, tieu: 'Ơ, tính lại xem nào', giai: 'Trừ đúng thì kết quả luôn là 9, 18, 27, 36... và các ô đó đều có cùng một hình. Chơi lại thử nhé!' };
  }
};
