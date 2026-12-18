// Danh hiệu cuối trang, suy ra từ cách người chơi bấm. Chỉ để vui, không phải bài kiểm tra tâm lý
export function profile(s) {
  const L = [], say = (ok, text) => { if (ok) L.push(text); }; const nut = typeof s.nut === 'number';
  say(s.chua > 0, `Từ chối "sẵn sàng" ${s.chua} lần`); const ai = s.ai?.ten || 'Lý Bạch'; say(s.lyBach === 'nguyen', `Tin chắc ${ai} họ ${s.ai?.gia || 'Nguyễn'}`); say(s.lyBach === 'ly', `Không bị ${ai} lừa`); say(s.lyBach === 'do', `Đứng hình trước câu ${ai} họ gì`); say(s.quy === false, 'Không thấy con quỷ đi ngang'); say(s.quy === true, 'Bắt quả tang con quỷ đi ngang');
  say(nut, `Bấm nút đỏ ở giây ${nut ? s.nut.toFixed(1) : ''}`); say(s.nut === null, 'Chịu được 15 giây không bấm'); say(s.tui?.mat !== undefined, `Tham tới túi thứ ${s.tui?.so}, mất ${s.tui?.mat} kẹo`); say(s.tui?.keo, `Ôm về ${s.tui?.keo} viên kẹo`); say(s.chung === true, 'Rủ được người chụp chung trong 10 giây'); say(s.chung === false, 'Tìm mãi không ra người chụp chung'); say(s.mau !== undefined, `Nhìn màu đúng ${s.mau}/10`); say(s.doc, 'Bị ông già Noel đọc suy nghĩ');
  const strong = [s.lyBach === 'ly', s.quy === true, s.nut === null, s.tui?.keo, s.chung === true, s.mau >= 9].filter(Boolean).length;
  const title = strong >= 4 ? 'Trùm tâm lý' : nut && s.nut < 4 ? 'Ngón tay nhanh hơn não' : s.chua >= 3 ? 'Cứng đầu nhất năm' : s.tui?.mat !== undefined ? 'Tham nhưng đáng yêu' : s.lyBach === 'nguyen' ? 'Dễ dụ nhất xóm' : s.chung === false ? 'Cô đơn nhưng đáng yêu' : nut ? 'Tò mò không chịu nổi' : strong >= 2 ? 'Tỉnh táo có tiếng' : 'Ngoan nhất xóm Noel';
  return { title, lines: L.slice(0, 5) };
}
