// Lý Bạch họ gì? Ba lượt, mỗi lượt đọc hai lần theo nhịp, rồi hỏi bất ngờ. Nhân vật đổi ngẫu nhiên
import { TEN_HO } from '../../noi-dung.js';
const CELL = 0.328, REST = 4, ROUND = [0, 1, 2].map(i => CELL * (8 + i * (8 + REST))), END = ROUND[2] + CELL * 8; // lượt đầu nghe 8 phách lấy đà, các lượt sau chỉ nghỉ 4 phách
const MINE = 'media/ly-bach.mp3'; // chủ dự án xác nhận có quyền dùng (19/12/2026)
const ROBOT = '<svg class="art" viewBox="0 0 120 120"><path d="M60 8v16" stroke="#9fd0ff" stroke-width="5"/><circle cx="60" cy="9" r="7" fill="#ff5b63"/><rect x="18" y="24" width="84" height="66" rx="20" fill="#dfeaff"/><rect x="28" y="36" width="64" height="38" rx="14" fill="#23204a"/><path d="M40 55q6-10 12 0M68 55q6-10 12 0" stroke="#7df0d0" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M50 64q10 7 20 0" stroke="#7df0d0" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="34" y="94" width="52" height="18" rx="9" fill="#b7c8ee"/></svg>';
function drums(m, out, t0) { // nhịp tự làm cùng tốc độ: giai điệu lúc lấy đà, dồn trống lúc đọc
  const line = [0, 1, 2, 3, 4, 5, 6, 7, ...Array(8).fill(0).map((_, i) => 8 + i), 4, 5, 6, 7, ...Array(8).fill(0).map((_, i) => 8 + i), 4, 5, 6, 7, ...Array(8).fill(0).map((_, i) => 8 + i)];
  for (let i = 0; i < line.length; i++) {
    const t = t0 + i * CELL, bar = line[i], talk = bar >= 8; m.kick(t, out); m.noise(t + CELL / 2, 0.04, 8200, 0.16, out); if (i % 2) m.noise(t, 0.13, 1800, talk ? 0.55 : 0.3, out); m.tone([36, 36, 39, 41][Math.floor(i / 4) % 4], t, CELL * 0.8, 0.22, 'triangle', 0, out);
    if (talk) m.tone([60, 60, 63, 67][bar % 4], t, 0.16, 0.1, 'square', 1400, out); else m.bell([72, 75, 79, 75, 77, 75, 72, 70][bar], t, 0.35, 0.13, out);
  }
}
let mine = null, bytes = null, before = null;
// Tải sẵn từ lúc còn đọc luật. Mạng quá chậm hoặc lỗi thì dùng nhịp tự làm
const fetchMine = () => (bytes ||= fetch(MINE).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).catch(() => (bytes = null)));
async function own(ctx) {
  const late = new Promise(ok => setTimeout(ok, 2500, null)), load = async () => { const b = await fetchMine(); return b && (mine ||= await ctx.decodeAudioData(b.slice(0))); };
  try { return mine || await Promise.race([load(), late]); } catch { return null; }
}
export default {
  id: 'ly-bach', ten: 'Bạn có thông minh hơn AI?', moi: 'Câu này dễ lắm mà nhiều người trả lời sai. Bạn thử xem:',
  async run(g) {
    fetchMine(); let who; do who = TEN_HO[Math.floor(Math.random() * TEN_HO.length)]; while (who === before); before = who; const [ho, ten, gia] = who, WORDS = [ho, ten, 'Họ', gia, ho, ten, 'Họ', gia];
    await g.intro('Bạn có thông minh hơn AI?', 'Đọc to theo ô sáng, ba lượt. Sau đó trả lời một câu siêu dễ trong 1,5 giây.<br><em>"Tôi chỉ cần 0,3 giây thôi nhé."</em>', 'Thách luôn', ROBOT);
    g.sound.unlock(); const ctx = g.sound.ctx, file = ctx ? await own(ctx) : null; if (!g.alive) return; g.sound.quiet(true);
    const top = g.el('<b>1/3</b><span>Nghe nhịp...</span>', 'beat-top'), grid = g.el(WORDS.map(w => `<i>${w}</i>`).join(''), 'beat'), cells = [...grid.children]; g.box.append(top, grid);
    let out = null, src = [], now; const t0 = (ctx ? ctx.currentTime : performance.now() / 1000) + 0.25; now = () => (ctx && ctx.state === 'running' ? ctx.currentTime : performance.now() / 1000 - gap) - t0; const gap = ctx ? performance.now() / 1000 - ctx.currentTime : 0;
    if (ctx) { out = ctx.createGain(); out.connect(g.sound.master); if (file) { out.gain.value = 0.9; src = [[0, 2.7, 16], [16, 9.248, 12], [28, 14.488, 12]].map(([at, from, n]) => { const b = ctx.createBufferSource(); b.buffer = file; b.connect(out); b.start(t0 + at * CELL, from, n * CELL); return b; }); } else { out.gain.value = 0.75; drums(g.sound, out, t0); } }
    const hush = () => { if (!out) return; const o = out; out = null; o.gain.cancelScheduledValues(0); o.gain.value = 0; for (const b of src) try { b.stop(); } catch {} setTimeout(() => o.disconnect(), 80); }; g.stop.push(hush);
    let lit = -1, round = -1;
    await g.till(ok => { const off = g.frame(() => {
      const t = now(), r = t < ROUND[0] + CELL * 8 ? 0 : t < ROUND[1] + CELL * 8 ? 1 : 2, k = Math.floor((t - ROUND[r]) / CELL), on = k >= 0 && k < 8 ? k : -1; if (r !== round) { round = r; top.firstChild.textContent = `${r + 1}/3`; }
      cells.forEach((c, i) => c.classList.toggle('born', r > 0 || t > i * CELL)); if (on !== lit) { if (lit >= 0) cells[lit].classList.remove('lit'); if (on >= 0) cells[on].classList.add('lit'); lit = on; top.lastChild.textContent = on >= 0 ? 'Đọc to lên!' : r ? 'Chuẩn bị...' : 'Nghe nhịp...'; }
      if (t >= END) { off(); ok(); }
    }); });
    hush(); grid.remove(); top.remove(); g.sound.thud(); const ask = g.el(`<h2>${ho} ${ten} họ gì?</h2>`, 'bang'); g.box.append(ask); const a = await g.choose([ho, gia], { time: 1.5, cls: 'two' }); ask.remove(); // họ giả nằm bên phải, đúng phía ô vừa đọc cuối
    g.stats.lyBach = ['ly', 'nguyen'][a] || 'do'; g.stats.ai = { ten: `${ho} ${ten}`, gia }; if (a === 0) return { thang: true, tieu: 'Tỉnh táo hơn cả AI!', giai: `Đúng rồi, ${ho} ${ten} họ ${ho}. Con robot đang xấu hổ lắm.` };
    g.sound.boing(1); const o = g.el(`<h2>${a < 0 ? 'Đơ luôn!' : 'SAI RỒI!'}</h2>`, 'bang bad'); g.box.append(o); await g.wait(0.45); const anh = g.snap('Lúc biết mình bị lừa'); await g.wait(0.7);
    return { thang: false, anh, tieu: a < 0 ? 'Não bạn vừa treo máy' : 'Bạn vừa bị lừa!', giai: a < 0 ? `${ho} ${ten} họ ${ho} mà! Đọc "họ ${gia}" 6 lần xong là đứng hình.` : `${ho} ${ten} thì họ ${ho} chứ họ gì! Não bạn vừa đọc "họ ${gia}" 6 lần nên cứ thế mà buột ra.` };
  }
};
