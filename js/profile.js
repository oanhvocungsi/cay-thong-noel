// Danh hiệu cuối trang, suy ra từ cách người chơi bấm. Chỉ để vui, không phải bài kiểm tra tâm lý
export function profile(s) {
  const L = [], say = (ok, text) => { if (ok) L.push(text); }; const nut = typeof s.nut === 'number';
  say(s.chua > 0, `Từ chối "sẵn sàng" ${s.chua} lần`); say(s.lyBach === 'nguyen', 'Tin chắc Lý Bạch họ Nguyễn'); say(s.lyBach === 'ly', 'Không bị Lý Bạch lừa'); say(s.lyBach === 'do', 'Đứng hình trước câu Lý Bạch'); say(s.quy === false, 'Không thấy con quỷ đi ngang'); say(s.quy === true, 'Bắt quả tang con quỷ cầm kẹo');
  say(nut, `Bấm nút đỏ ở giây ${nut ? s.nut.toFixed(1) : ''}`); say(s.nut === null, 'Chịu được 15 giây không bấm'); say(s.tui?.mat !== undefined, `Tham tới túi thứ ${s.tui?.so}, mất ${s.tui?.mat} kẹo`); say(s.tui?.keo, `Ôm về ${s.tui?.keo} viên kẹo`); say(typeof s.cuoi === 'number', `Nhịn cười được ${Number(s.cuoi || 0).toFixed(1)} giây`); say(s.cuoi === null, 'Mặt lạnh suốt 18 giây'); say(s.mau !== undefined, `Nhìn màu đúng ${s.mau}/10`); say(s.doc, 'Bị ông già Noel đọc suy nghĩ');
  const strong = [s.lyBach === 'ly', s.quy === true, s.nut === null, s.tui?.keo, s.cuoi === null, s.mau >= 9].filter(Boolean).length;
  const title = strong >= 4 ? 'Trùm tâm lý' : nut && s.nut < 4 ? 'Ngón tay nhanh hơn não' : s.chua >= 3 ? 'Cứng đầu nhất năm' : s.tui?.mat !== undefined ? 'Tham nhưng đáng yêu' : typeof s.cuoi === 'number' && s.cuoi < 6 ? 'Dễ dụ nhất xóm' : s.lyBach === 'nguyen' ? 'Hậu duệ họ Nguyễn' : nut ? 'Tò mò không chịu nổi' : strong >= 2 ? 'Tỉnh táo có tiếng' : 'Ngoan nhất xóm Noel';
  return { title, lines: L.slice(0, 5) };
}
