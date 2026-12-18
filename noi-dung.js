// Chỗ sửa nội dung. Sửa xong lưu lại là trang đổi theo.
export const LOI_CHUC = 'Giáng sinh an lành nhé!';

// Danh sách nhạc. Bài đầu phát trước, nút đổi bài chuyển lần lượt.
// Thêm bài: chép file vào thư mục media rồi thêm một dòng, ví dụ
//   { ten: 'Tên bài', tep: 'media/ten-bai.mp3' },
// Chỉ dùng file bạn được phép sử dụng, vì trang này công khai.
export const NHAC = [
  { ten: 'Jingle Bells', tep: 'tu-choi:jingle' }, // trang tự chơi bằng code
  { ten: 'Đêm thánh vô cùng', tep: 'tu-choi:silent' }
];

// Lời chúc hiện ra sau mỗi trò, thắng hay thua đều nhận
export const CHUC_TRO = {
  'ly-bach': 'Chúc bạn năm mới đầu óc tỉnh táo, ai lừa cũng không dính!',
  'dem-mu': 'Chúc bạn luôn nhìn thấy điều tốt đẹp đang ở ngay trước mắt.',
  'dung-bam': 'Chúc bạn đủ kiên nhẫn chờ đúng thứ mình xứng đáng.',
  'doc-nghi': 'Chúc bạn gặp được người hiểu mình mà chẳng cần nói ra.',
  'tui-mu': 'Chúc túi tiền của bạn năm mới chỉ có đầy lên thôi.',
  'cam-cuoi': 'Chúc bạn cười nhiều đến mức mỏi cả hàm.',
  'chu-mau': 'Chúc bạn năm mới rực rỡ đủ mọi sắc màu.'
};

// Câu chọc cười trong trò Cấm cười
export const CAU_DUA = [
  'Nhìn mặt bạn nghiêm túc buồn cười quá!',
  'Người tuyết sợ nhất cái gì? Máy sấy tóc.',
  'Đừng nghĩ tới lúc bạn cười phun nước nhé.',
  'Tuần lộc mũi đỏ vì đâu? Vì nó vừa khóc xem phim.',
  'Khóe miệng bạn vừa nhúc nhích kìa!',
  'Ông già Noel giảm cân được một ngày. Hôm qua.',
  'Cười đi, có ai thấy đâu. À, có camera.'
];

// Mười hai người tuyết trong túi mù kèm lời chúc 2027, đúng thứ tự hình. Con cuối là hàng hiếm
export const NGUOI_TUYET = [
  ['Bé Nón Đỏ', 'Năm mới có người nhớ tới bạn'], ['Quý Ông Mũ Cao', 'Công việc lên như diều'], ['Tím Mộng Mơ', 'Có chuyện tình cảm bất ngờ'], ['Hồng Chụp Tai', 'Nghe toàn tin vui'],
  ['Tuần Lộc Vàng', 'Đi chơi xa một chuyến nhớ đời'], ['Xanh Len Ấm', 'Cả nhà khỏe mạnh'], ['Đỏ Chụp Tai', 'Bài hát yêu thích cứu cả ngày'], ['Nón Ngọc', 'Được tặng món đang thích'],
  ['Tím Mũ Cao', 'Thi đâu đậu đó'], ['Hồng Sừng Nhỏ', 'Có thêm bạn thân mới'], ['Cam Nón Noel', 'Ăn bao nhiêu cũng không mập'], ['Xanh Huyền Thoại', 'Hàng hiếm! Cả năm may mắn']
];
