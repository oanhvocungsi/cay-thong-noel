// Chỗ sửa nội dung. Sửa xong lưu lại là trang đổi theo.
export const LOI_CHUC = 'Giáng sinh an lành nhé!';

// Câu nhắc trước bốn lần chụp: lúc đội mũ, người tuyết, trái tim, ông già Noel
export const LOI_CHUP = ['Tạo dáng dễ thương nha!', 'Tạo dáng nào!', 'Iuu nè!', 'Hiii cái nào!'];

// Danh sách nhạc. Bài đầu phát trước, nút đổi bài chuyển lần lượt.
// Thêm bài: chép file vào thư mục media rồi thêm một dòng, ví dụ
//   { ten: 'Tên bài', tep: 'media/ten-bai.mp3' },
// Chỉ dùng file bạn được phép sử dụng, vì trang này công khai.
export const NHAC = [
  { ten: 'Jingle Bells', tep: 'tu-choi:jingle' }, // trang tự chơi bằng code
  { ten: 'Đêm thánh vô cùng', tep: 'tu-choi:silent' }
];

// Lời chúc sau mỗi trò: dung là khi thắng, sai là khi thua
export const CHUC_TRO = {
  'ly-bach': { dung: 'Bạn thông minh quá, hãy luôn giỏi như thế nha. Tình yêu cũng phải tỉnh như này nha!', sai: 'Vội vàng quá đấy, kiểu này dễ bị lừa tình cảm lắm nè!' },
  'dem-mu': { dung: 'Chúc bạn luôn nhìn thấy những điều yêu thương, may mắn, tuyệt vời nha!', sai: 'Uii tiếc thế, mắt này nhìn người khó chuẩn lắm nè. Cẩn thận hơn nhaa!' },
  'dung-bam': { dung: 'Chúc bạn đủ kiên nhẫn chờ đúng thứ mình xứng đáng.', sai: 'Tò mò cũng dễ thương mà. Chúc bạn bấm đâu trúng đó!' },
  'doc-nghi': { dung: 'Chúc bạn gặp được người hiểu mình mà chẳng cần nói ra.', sai: 'Không sao, có người hiểu bạn mà đâu cần tính toán.' },
  'tui-mu': { dung: 'Chúc bạn túi tiền luôn đầy ụ và có thể khao chủ web đi ăn chè nhaa!', sai: 'Ui tiếc thế, chẳng còn gì à! Lêu lêu, không có kẹo!' },
  'chup-chung': { dung: 'Chúc bạn lúc nào cũng có người bên cạnh để cười cùng.', sai: 'Chúc bạn Noel năm sau khỏi phải chạy đi tìm người chụp chung nha!' }
};

// Trò "Bạn có thông minh hơn AI?": mỗi người gặp một cặp ngẫu nhiên. [họ thật, tên, họ giả đọc kèm]
export const TEN_HO = [
  ['Lý', 'Bạch', 'Nguyễn'], ['Tào', 'Tháo', 'Đào'], ['Đỗ', 'Phủ', 'Vũ'], ['Trương', 'Phi', 'Vi'], ['Lưu', 'Bị', 'Lý'], ['Triệu', 'Vân', 'Trần'], ['Mã', 'Siêu', 'Kiều'], ['Lê', 'Lai', 'Mai'], ['Lữ', 'Bố', 'Đỗ']
];

// Mười hai người tuyết trong túi mù kèm lời chúc 2027, đúng thứ tự hình. Con cuối là hàng hiếm
export const NGUOI_TUYET = [
  ['Bé Nón Đỏ', 'Năm mới có người nhớ tới bạn'], ['Quý Ông Mũ Cao', 'Công việc lên như diều'], ['Tím Mộng Mơ', 'Có chuyện tình cảm bất ngờ'], ['Hồng Chụp Tai', 'Nghe toàn tin vui'],
  ['Tuần Lộc Vàng', 'Đi chơi xa một chuyến nhớ đời'], ['Xanh Len Ấm', 'Cả nhà khỏe mạnh'], ['Đỏ Chụp Tai', 'Bài hát yêu thích cứu cả ngày'], ['Nón Ngọc', 'Được tặng món đang thích'],
  ['Tím Mũ Cao', 'Thi đâu đậu đó'], ['Hồng Sừng Nhỏ', 'Có thêm bạn thân mới'], ['Cam Nón Noel', 'Ăn bao nhiêu cũng không mập'], ['Xanh Huyền Thoại', 'Hàng hiếm! Cả năm may mắn']
];

// Mở camera và khôi phục quyền truy cập
export const ASK = 'Mình sẽ xin bật camera để bạn đội mũ Noel. Sẽ có vài tấm ảnh chụp bất ngờ, ảnh chỉ nằm trên máy bạn.';
export const WHY = { NotAllowedError: 'Trang này cần camera mới chơi được. Bạn bấm biểu tượng cạnh địa chỉ web, cho phép camera, rồi bấm Thử lại.', NotReadableError: 'Camera đang được ứng dụng khác dùng. Bạn tắt ứng dụng đó rồi bấm Thử lại.', NotFoundError: 'Máy này không có camera. Bạn sao chép link rồi mở trên điện thoại nhé.' };

// Từ ưu tiên cao đến thấp, dòng cuối dùng khi không có tình huống nào khớp.
export const GHI_CHU = [
  "👿 Lêu lêu, không có kẹo kìaaa!",
  "🤖 chít chình chình nhaa!! cùiii bắp nè",
  "🐌 bất ngờ chưa nào!",
  "🔴 cái tay cái tay, bấm bậy bạ he",
  "👻 Quỷ đi ngang còn không thấy, hèn gì crush nhìn cũng không hay",
  "⛄ Không ai chụp chung hả? Liên hệ chủ web để được tấm ảnh đôi nhaa!!",
  "😏 \"Chưa\" tận 3 lần, rồi cũng vào chơi thôi hà",
  "🍬 Ôm {số kẹo} viên kẹo mà không chia ai. Ghi sổ rồi nha!",
  "😎 Không dính bẫy nào luôn? Nghi là có người nhắc bài!"
];
export const DAY_ANH = {
  nhan: 'Bấm vào để nhận yêu thương', cuon: 'Cuộn xuống', cay: 'Cây thông tên bạn'
};
