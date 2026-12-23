// Chỗ sửa nội dung. Sửa xong lưu lại là trang đổi theo.
export const LOI_CHUC = 'Giáng sinh an lành nhé!';

// Câu nhắc trước bốn lần chụp: lúc đội mũ, người tuyết, trái tim, ông già Noel
export const LOI_CHUP = ['Tạo dáng dễ thương nha!', 'Tạo dáng nào!', 'Iuu nè!', 'Hiii cái nào!'];

// Chọn số người chơi ngay sau video mở đầu, rồi điểm danh trước camera
export const NHOM = {
  hoi: 'Bạn tham gia hành trình mấy người?', chon: ['Cá nhân', '2 người', '3 người'], doi: 'Đổi số người',
  ten: ['Bạn tên gì?', 'Hai bạn tên gì?', 'Ba bạn tên gì?'], o: ['Nhập tên của bạn', 'Người 1', 'Người 2', 'Người 3'],
  ma: 'Mã cây thư chung của nhóm', maGoi: '<b>Cả nhóm hãy nhớ mã này nha!</b> Bạn bè dùng mã này để gửi thư cho nhóm 💌',
  vao: 'Cả nhóm đứng vào khung hình nhé', du: 'Đủ người rồi!', dangTai: 'Đang tải nhận diện, chờ xíu nha…',
  xung: 'mấy bạn' // thư trong nhà lò sưởi gọi cả nhóm thế nào
};

// Danh sách nhạc. Bài đầu phát trước, nút đổi bài chuyển lần lượt.
// Thêm bài: chép file vào thư mục media rồi thêm một dòng, ví dụ
//   { ten: 'Tên bài', tep: 'media/ten-bai.mp3' },
// Chỉ dùng file bạn được phép sử dụng, vì trang này công khai.
// Chọn ở màn nhập tên. ngan là chữ trên nút chọn. tu-choi: trang tự chơi bằng code, còn lại là file mp3
export const NHAC = [
  { ten: 'Jingle Bells', tep: 'media/nhac/jingle-bells.mp3' },
  { ten: 'Giáng sinh rộn ràng', ngan: 'Rộn ràng', tep: 'media/nhac/giang-sinh.mp3' },
  { ten: 'Jingle Bells (hộp nhạc)', ngan: 'Hộp nhạc', tep: 'tu-choi:jingle' },
  { ten: 'Đêm thánh vô cùng', ngan: 'Đêm thánh', tep: 'tu-choi:silent' },
  { ten: 'Chỉ có thể là giai điệu này', ngan: 'Giai điệu này', tep: 'media/nhac/giai-dieu-nay.mp3' }
];
export const CHON_NHAC = { nhan: '🎵 Nhạc nền', tat: 'Tắt nhạc' };

// Lời chúc sau mỗi trò: dung là khi thắng, sai là khi thua
export const CHUC_TRO = {
  'ly-bach': { dung: 'Bạn thông minh quá, hãy luôn giỏi như thế nha. Tình yêu cũng phải tỉnh như này nha!', sai: 'Vội vàng quá đấy, kiểu này dễ bị lừa tình cảm lắm nè!' },
  'dem-mu': { dung: 'Chúc bạn luôn nhìn thấy những điều yêu thương, may mắn, tuyệt vời nha!', sai: 'Uii tiếc thế, mắt này nhìn người khó chuẩn lắm nè. Cẩn thận hơn nhaa!' },
  'dung-bam': { dung: 'Chúc bạn đủ kiên nhẫn chờ đúng thứ mình xứng đáng.', sai: 'Tò mò cũng dễ thương mà. Chúc bạn bấm đâu trúng đó!' },
  'doc-nghi': { dung: 'Chúc bạn gặp được người hiểu mình mà chẳng cần nói ra.', sai: 'Không sao, có người hiểu bạn mà đâu cần tính toán.' },
  'tui-mu': { dung: 'Chúc bạn túi tiền luôn đầy ụ và có thể khao chủ web đi ăn chè nhaa!', sai: 'Ui tiếc thế, chẳng còn gì à! Lêu lêu, không có kẹo!' },
  'chup-chung': { dung: 'Chúc bạn lúc nào cũng có người bên cạnh để cười cùng.', sai: 'Chúc bạn Noel năm sau khỏi phải chạy đi tìm người chụp chung nha!' }
};

// Trò túi mù: nút bấm và bảng xếp hạng ai ôm được nhiều kẹo nhất trong một lượt
export const TUI_MU = { xe: 'Xé túi', bo: 'Bỏ qua (còn {số})', dung: 'Dừng, lấy {số} kẹo' };
export const XEP_HANG = {
  ban: 'Bạn', // tên hiện trên dòng của người đang chơi khi mở trò từ link lẻ
  tieuDe: '🏆 Ai may mắn nhất?', tai: 'Đang tải bảng xếp hạng…', trong: 'Chưa có ai lên bảng. Bạn mở hàng nha!', loi: 'Mạng yếu, chưa tải được bảng xếp hạng.',
  hang: 'Lượt này đứng hạng {hạng}! Ghi tên lên bảng nha.', o: 'Tên hiện trên bảng', nut: 'Ghi tên lên bảng', dangGhi: 'Đang ghi…', loiGhi: 'Chưa ghi được vì mạng yếu, bạn bấm lại nhé.',
  xong: 'Bạn đang đứng hạng {hạng}!', moi: 'Kỷ lục mới! Bạn lên hạng {hạng}.', cu: 'Kỷ lục của bạn vẫn là {số} kẹo.', keo: '{số} kẹo'
};

// Trò "Đừng bấm nút đỏ": ba thông báo người khác trúng quà rơi xuống phía trên nút, từng cái một. Tên và quà đều bịa, thêm bớt thoải mái
export const TRUNG_QUA = {
  chuc: 'Chúc mừng {tên}', trung: 'TRÚNG', bia: 'Mấy người trúng quà nãy giờ là tụi mình bịa đó 😝',
  ten: ['Minh Thư', 'Gia Bảo', 'Ngọc Hân', 'Tuấn Kiệt', 'Khánh Linh', 'Đức Anh', 'Phương Thảo', 'Hoàng Long', 'Bảo Trâm', 'Quốc Huy', 'Thanh Trúc', 'Nhật Minh', 'Mỹ Duyên', 'Anh Khoa', 'Thùy Dương', 'Hải Đăng', 'Yến Nhi', 'Trung Hiếu', 'Kim Ngân', 'Thành Đạt'],
  // [hình, quà, màu]. Quà đầu danh sách luôn hiện trước tiên, hai cái sau lấy ngẫu nhiên. Tên quà ngắn thì đọc mới kịp
  qua: [
    ['📱', 'iPhone 18', '#e2343f'], ['🍬', '1 bịch kẹo', '#f0588f'], ['🧧', '500.000đ', '#d3202f'], ['🎁', 'Quà bí mật', '#9a4fe0'],
    ['🧋', 'Trà sữa cả năm', '#b5692f'], ['🎧', 'Tai nghe xịn', '#1f8f80'], ['🧸', 'Gấu bông 1m8', '#d9730d'], ['✈️', 'Vé đi Đà Lạt', '#1b7fd0'],
    ['🛵', 'Xe máy điện', '#1f9a5c'], ['💻', 'Laptop mới', '#4356c0'], ['🎟️', '2 vé xem phim', '#c2185b']
  ]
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
  dai: '🎞️ In dải ảnh', luuDai: 'Lưu dải ảnh', dongDai: 'Đóng',
  nhan: 'Bấm vào để nhận yêu thương', cuon: 'Cuộn xuống', cay: 'Cây thông tên bạn'
};

export const LO_SUOI = {
  hoi: 'Năm nay của bạn thế nào?',
  ky: 'Hai người thương bạn',
  goiY: 'Một người thì trọn vẹn, không sứt mẻ miếng nào. Một người thì chẳng bao giờ đi về hướng Bắc. Đoán xem là ai?',
  kiDanh: 'Kí danh người chúc', trang: 'Trăng Tròn', laBan: 'La Bàn',
  xem: 'Chạm để hiện hết', tiep: 'Tiếp tục'
};

export const THU = [
  {
    "mood": "Vui lắm",
    "text": "{tên} ơi, nhìn mặt là biết năm nay có chuyện vui rồi. Khai mau, ai làm bạn cười hoài vậy?\nGiữ niềm vui này kỹ nha. Mai mốt có ngày trời âm u thì lấy ra sưởi lại. Nhớ chia cho người bên cạnh một ít, vì niềm vui càng chia càng nhiều.",
    "poem": "Nụ cười ai đẹp như hoa,\nLàm cho tuyết trắng hoá ra nắng hồng.\nCó người đứng ngẩn giữa đông,\nChỉ vì một nụ cười trong mắt người."
  },
  {
    "mood": "Hơi mệt",
    "text": "{tên} ơi, cảm ơn bạn vì đã đi được tới tận hôm nay. Có những ngày chẳng ai biết bạn đã cố nhiều thế nào.\nTối nay không cần giỏi giang gì cả. Ngồi đây một chút thôi, chuyện ngày mai để mai tính.",
    "poem": "Hôm nay bạn đã giỏi rồi,\nGác bao mỏi mệt, ngồi chơi cạnh mình.\nLửa hồng sưởi ấm lung linh,\nMình thương cả những lặng thinh của người."
  },
  {
    "mood": "Cô đơn chút",
    "text": "{tên} ơi, Noel mà ngồi một mình hả? Crush chưa nhắn thì để tụi mình nhắn trước nè.\nMột mình không có nghĩa là không ai thương. Có khi người thương bạn đang ngại, chưa biết mở lời sao thôi. Tối nay ghế bên cạnh có tụi mình ngồi rồi, không còn trống nữa đâu.",
    "poem": "Đêm nay ai bảo một mình?\nGhế bên còn ấm, có tình ngồi đây.\nNếu buồn, cứ nắm bàn tay,\nAi mà nỡ để người hay thế buồn?"
  },
  {
    "mood": "Crush lơ mình",
    "text": "{tên} ơi, crush xem tin nhắn rồi không trả lời hả? Đau nhẹ ha. Thôi, không ghẹo nữa.\nThương một người mà không được thương lại, không phải vì bạn chưa đủ tốt. Chỉ là chuyến xe đó không đi về nhà bạn thôi. Bạn đã dám thương thật lòng, mà người dám như vậy không nhiều đâu. Cứ buồn hết tối nay đi, mai tụi mình vẫn ở phe bạn.",
    "poem": "Người kia chưa nhắn đêm nay,\nĐâu hay đã lỡ một tay ấm nồng.\nBạn là nắng giữa mùa đông,\nNgười không biết giữ, thiệt không phải mình."
  },
  {
    "mood": "Đang yêu",
    "text": "{tên} ơi, đang yêu hả? Hèn gì nãy giờ cười miết, tụi mình ghen tị ghê.\nNói nhỏ nè: tối nay bỏ điện thoại xuống mười phút, nhìn người ta cho kỹ, rồi nói câu bạn hay định nói mà ngại. Hạnh phúc không cần lớn. Có người hỏi \"ăn cơm chưa\" mỗi ngày là giàu lắm rồi.",
    "poem": "Có người được bạn thương yêu,\nChắc là kiếp trước đã nhiều ước mong.\nTuyết rơi trắng cả mùa đông,\nHai người hai má ửng hồng bên nhau."
  },
  {
    "mood": "Đang cố gắng",
    "text": "{tên} ơi, đường còn dài mà bạn vẫn đang đi, vậy là giỏi rồi.\nĐừng so mình với người ta trên mạng. Họ đăng lúc tới nơi, đâu ai đăng lúc ngồi khóc giữa đường. Nghỉ một chút rồi đi tiếp nha. Chậm cũng được, miễn là đừng bỏ rơi chính mình.",
    "poem": "Đường xa bạn vẫn bước đều,\nMỗi bước chân ấy, bao nhiêu kiên cường.\nMai này hoa nở bên đường,\nLà hoa của một người thương chính mình."
  }
];

export const HEN = {
  hoiUoc: 'Bạn muốn ước điều gì?', uoc: 'Điều ước', gap: 'Gấp điều ước', xem: 'Đọc lại điều ước',
  hoiOm: 'Bạn muốn ôm ai một cái?', nhan: 'Tên người nhận', gui: 'Tên người gửi', thu: 'Lời nhắn',
  rieng: 'Ai có link cũng đọc được nhé', tao: 'Tạo link riêng', chep: 'Sao chép link',
  chia: 'Chia sẻ', daChep: 'Đã sao chép link', thuChep: 'Chọn và sao chép đường dẫn bên dưới nhé.',
  thieu: 'Bạn điền đủ các ô nhé.', sua: 'Sửa lời nhắn', mo: 'Mở thư', vao: 'Vào chơi thử',
  hen: 'Hẹn bạn ngày 24/12 nha', hu: 'Hũ yêu thương', lai: 'Mở lại chiếc hũ', ngay: 'Chọn một ngôi sao để mở nhé.',
  sau: 'Để sau', tiep: 'Tiếp tục', xong: 'Về dây ảnh', batDau: 'Về màn đầu',
  anh: 'Ảnh', cay: 'Cây thông', laThu: 'Lá thư', dong: 'Đóng', duongDan: 'Link lời nhắn',
  tam: 'Trình duyệt chặn lưu dữ liệu. Điều ước chỉ còn trong lần chơi này.'
};

export const SAO_GIAY = [
  "Đêm nay ai cũng xứng đáng được ôm một cái. Phần của bạn đây! 🤗",
  "Giáng sinh an lành. Bạn là món quà của ai đó, có khi họ ngại chưa nói thôi.",
  "Hôm nay thử nhắn cho một người lâu rồi chưa nói chuyện nha.",
  "Ăn cơm chưa? Ăn rồi thì giỏi, chưa thì đi ăn liền nha.",
  "Nếu crush không nhắn, nhớ là vẫn có người mong tin bạn.",
  "Chuyện chưa xong năm nay thì sang năm làm tiếp. Không ai phạt đâu.",
  "Cảm ơn bạn vì những lần muốn bỏ cuộc mà vẫn ở lại.",
  "Bỏ xuống một chuyện buồn trước 0 giờ nha. Năm mới không cần mang theo nó.",
  "Chúc mừng năm mới 2027! Năm nay nhớ thương mình nhiều hơn năm ngoái một chút."
];

// ---- Cây thư (máy chủ Supabase). {tên}, {số} được thay khi hiện
export const CAY_THU = {
  co: 'Có {số} lá thư gửi bạn nè! Chạm để đọc.', moi: 'Có {số} thư mới!', khong: 'Cây thư của {tên}',
  batDau: 'Bắt đầu hành trình', choiLai: 'Chơi lại từ đầu', vietLai: 'Viết lại cho {tên}', nghe: 'Nghe giọng', dong: 'Đóng', tiep: 'Thư tiếp',
  khoa: 'Lá này mở vào ngày {ngày} nha!', mang: 'Chưa tải được thư mới, bạn kiểm tra mạng nhé.', dangMo: 'Đang mở hộp thư...'
};
export const GUI_THU = {
  tieuDe: 'Bạn muốn ôm ai một cái?', nhan: 'Tên người nhận', thu: 'Lời nhắn', gui: 'Tên người gửi', gui1: 'Gửi thư',
  luuY: 'Thư và giọng nói được lưu trên máy chủ của trang. Ai có link tặng đều đọc được.',
  thuAm: 'Thu giọng (tối đa 20 giây)', dungThu: 'Dừng thu', thuLai: 'Thu lại', xoaAm: 'Bỏ giọng', dangGui: 'Đang gửi...',
  tang: 'Gửi cho {tên} nè', ru: 'Rủ bạn bè cùng viết cho {tên}', chia: 'Chia sẻ', chep: 'Sao chép', daChep: 'Đã sao chép link',
  xongGiong: 'Giọng nói chưa gửi được, thư chữ vẫn gửi rồi nha.', cu: 'Máy chủ đang bận, mình tạo link kiểu cũ (chỉ có chữ) nhé.',
  day: 'Cây này đủ 30 lá thư rồi.', viet: 'Viết thư cho {tên}', vietXong: 'Thư của bạn đã treo lên cây của {tên} rồi!', choiThu: 'Chơi thử hành trình', saiMa: 'Link này không còn dùng được.'
};

// Thư người tuyết mỗi ngày từ 24/12 tới 01/01, dùng lại câu trong SAO_GIAY. Tên người ký đúng tên trong NGUOI_TUYET
export const KY_NGUOI_TUYET = ['Bé Nón Đỏ', 'Tuần Lộc Vàng', 'Hồng Chụp Tai', 'Xanh Len Ấm', 'Tím Mộng Mơ', 'Quý Ông Mũ Cao', 'Cam Nón Noel', 'Nón Ngọc', 'Xanh Huyền Thoại'];

// Tái bút cuối lá thư bên lò sưởi, lấy dòng đầu tiên khớp với lượt chơi
export const TAI_BUT = {
  keo: 'Tái bút: Kẹo bạn làm rơi, người tuyết nhặt lại đủ rồi nè.',
  nut: 'Tái bút: Tò mò cũng được, nhờ vậy bạn mới đi tới tận đây.',
  chung: 'Tái bút: Hôm nay chụp một mình, nhưng tụi mình đứng ngay sau ống kính đó.',
  ho: 'Tái bút: Dễ tin người không phải ngốc đâu, là hiền đó.'
};

// Cảnh kết theo giờ trên máy người xem: [từ giờ, cảnh, câu chào]
export const CHAO_GIO = [
  [5, 'sang', 'Chúc bạn {tên} có một buổi sáng tốt lành nha! Bạn ăn sáng chưa thế? Nhớ ăn cho khỏe mạnh nha, đừng bỏ bữa sáng nhớ. Hôm nay thật hạnh phúc, vui vẻ nha.'],
  [10, 'trua', 'Chúc bạn {tên} có một ngày mới thật tươi vui nha! Trưa rùi, bạn nhớ ăn uống đầy đủ nha, chớ đừng bỏ bữa nghen. Ngủ nghỉ nạp lại năng lượng tích cực, vui vẻ nha.'],
  [13, 'chieu', 'Chúc bạn {tên} có một buổi chiều đầy năng lượng tươi vui nha! Nghỉ tay xíu, uống ly nước ấm, ăn miếng bánh cho có sức nghen. Mệt thì cứ nghỉ, tụi mình đứng đây cổ vũ bạn nè.'],
  [17, 'toi', 'Tối rồi nè {tên}, về nhà ăn cơm ấm bụng với cả nhà nha! Hôm nay bạn vất vả rồi, giờ thả lỏng, cười thật nhiều vào nghen. Giáng sinh an lành, thương bạn nhiều lắm á!'],
  [22, 'khuya', 'Khuya rồi nè, ngủ ngon nha {tên}. Cùng vào thế giới mộng mơ chơi tiếp nha, cho dev tụi mình vào với nhaa =] hehe']
];
// Riêng ngày 25/12: câu này thay cho lời chào theo giờ, và 'dau' thay cho dòng "Đến đây là phải kết thúc rồi!"
export const CHUC_NOEL = {
  ngay: 25, thang: 12, dau: 'Giáng sinh vui vẻ nha {tên}!',
  loi: 'Hôm nay là ngày của những cái ôm. Nhớ ăn món thật ngon, nhắn cho người mình thương một câu, rồi cười thật nhiều nghen!'
};
export const GUI_MA = {
  maNhan: 'Mã cây của người nhận', guiCho: 'Gửi cho: {tên}', khongCo: 'Chưa có cây nào mang mã này.', daGui: 'Thư đã treo lên cây của {tên} rồi!',
  luuY: 'Chỉ chủ cây đọc được thư này.', guiTiep: 'Viết thư khác'
};
export const CAY_TOI = {
  tieuDe: 'Cây thư của tôi', dat: 'Đặt mã cho cây thư của bạn', goiY: 'Bạn bè gõ mã này hoặc mở link để viết thư cho bạn.',
  maTrung: 'Mã này có người dùng rồi, thử "{gợi ý}" nha.', maSai: 'Mã dài 3–16 ký tự, chỉ chữ không dấu, số và dấu gạch.', tao: 'Tạo cây thư',
  link: 'Link để bạn bè viết thư cho bạn', dang: 'Viết cho mình một lá thư Giáng sinh nè 🎄', khoa: 'Link mở cây trên máy khác (giữ riêng, đừng gửi ai)',
  soThu: 'Đang có {số} lá thư trên cây của bạn.', ve: 'Quay lại', loi: 'Chưa tạo được cây, bạn kiểm tra mạng rồi thử lại nhé.'
};
// Mã cây thư ngay ở màn nhập tên
export const MA_TEN = {
  dangTao: 'Đang tạo cây thư…',
  nhan: 'Mã cây thư của bạn', goi: '<b>Bạn hãy nhớ mã này nha!</b> Bạn bè dùng mã này để gửi thư cho bạn 💌', trong: '✓ Mã này còn trống, dùng được nè!',
  cuaBan: 'Cây thư của bạn: {mã}', loi: 'Chưa tạo được cây thư vì mạng yếu. Cuối hành trình bạn tạo lại nhé.'
};
// Cảnh kết: các nút quay về từng phần. tab là chữ ngắn trên thanh ở góc trên khi đang xem lại
export const VE_LAI = { anh: '🎞️ Dây ảnh', ten: '🎄 Cây thông tên', treo: '📸 Cây thông ảnh', thu: '💌 Lá thư', tabTreo: 'Cây ảnh', tabKet: 'Trang kết' };
// Rủ bạn bè vào chơi: ô ở màn nhập tên và nút ở cảnh kết
export const CHIA_WEB = {
  o: '💖 Hãy chia sẻ niềm vui nha', nut: 'Chia sẻ', ket: '💖 Rủ bạn bè chơi',
  loi: 'Bạn đang tham gia một hành trình đặc biệt. Mở thử nhé!'
};
// Hộp thư dưới lời chúc ở cảnh kết
export const HOP_THU = {
  goi: 'Có những lời yêu thương gửi tới bạn nè', nut: '📬 Thư gửi bạn', moi: '{số} thư mới', quay: 'Quay lại',
  chuaCo: 'Chưa có thư từ bạn bè. Gửi mã "{mã}" cho mọi người nhé!', chiaSe: 'Gửi mã cho bạn bè'
};
// Mở web lần sau: hỏi muốn đi đâu
export const LAN_SAU = {
  hoi: 'Chào {tên}! Bạn muốn đi đâu nè?', choiLai: 'Chơi lại từ đầu', cayThu: 'Cây thư', cayThong: 'Cây thông tên bạn',
  dayAnh: 'Dây ảnh', viet: 'Viết lời chúc', chuaLuu: 'Ảnh lần trước không còn trên máy này. Chơi lại để chụp mới nhé!'
};
// Mở link trong Zalo, Messenger, TikTok: camera thường bị chặn, mời mở bằng trình duyệt ngay từ màn đầu
export const TRINH_DUYET = {
  tieuDe: 'Mở bằng trình duyệt để chơi nhé',
  vi: 'Bạn đang xem trong {app}. Hành trình cần bật camera, mà {app} thường chặn camera.',
  android: 'Bấm nút bên dưới để mở bằng Chrome. Hoặc bấm ⋮ ở góc trên, chọn "Mở bằng trình duyệt".',
  ios: 'Bấm ••• ở góc trên, chọn "Mở bằng Safari" hoặc "Mở trong trình duyệt". Hoặc sao chép link rồi dán vào Safari.',
  chrome: 'Mở bằng Chrome', chep: 'Sao chép link', daChep: 'Đã sao chép link, bạn dán vào Safari hoặc Chrome nhé', tiep: 'Vẫn xem ở đây'
};
// Mưa ảnh ở cảnh kết: người chơi chia sẻ một tấm ảnh trong hành trình, rơi xuống cho người chơi sau
export const MUA_ANH = {
  nut: '📸 Chia sẻ ảnh', deSau: 'Để sau',
  tieuDe: 'Chọn tấm ảnh bạn thích nhất', loi: 'Viết vài lời dễ thương…', ten: 'Tên hiện dưới ảnh',
  luuY: 'Ảnh hiện công khai cho người chơi sau. Bạn xóa được bất cứ lúc nào.',
  gui: 'Gửi ảnh', dangGui: 'Đang gửi…', xong: 'Ảnh của bạn đã bay vào mưa ảnh! Người chơi sau sẽ thấy nè 💖',
  loiMang: 'Chưa gửi được vì mạng yếu, bạn thử lại nhé.', nhieu: 'Mưa ảnh đang đông quá, bạn thử lại sau ít phút nhé.',
  team: 'Từ team làm web 🎄', cuaBan: 'Ảnh của bạn', dong: 'Đóng', xoa: 'Xóa ảnh của tôi', daXoa: 'Đã xóa ảnh của bạn.',
  daXem: '📸 Ảnh của bạn đã rơi xuống cho {xem} người, nhận {tim} tim 💖'
};
// Trò rủ người chụp chung: tìm đủ người thì vào phòng chụp, chọn đồ và nền rồi chụp
export const CHUP_CHUNG = {
  moi: 'Chọn phụ kiện với nền rồi chụp chung nha', them: 'Ảnh đã vào túi rồi! Đổi đồ chụp thêm không?',
  chup: '📸 Chụp chung', chupMot: '📸 Chụp', chupThem: '📸 Chụp thêm', xong: 'Xong rồi'
};
// Hóa trang rồi lên sóng (livestream giả), nằm giữa ngôi nhà và dây ảnh. Thêm bớt câu thoải mái, {tên} là tên người chơi
export const LEN_SONG = {
  ten: 'Lên sóng', chonDo: 'Hóa trang thật xinh rồi lên sóng nha', the: ['Mũ', 'Phụ kiện', 'Nền'], boMu: 'Không mũ', de: 'Để sau', len: 'Lên sóng',
  nen: { khong: 'Không nền', sao: 'Sao rơi', tim: 'Tim rơi', tuyet: 'Tuyết lớn', men: 'Người tuyết', keo: 'Kẹo ngọt', kim: 'Kim tuyến', cuc: 'Cực quang', den: 'Đèn ấm' },
  bao: 'Live này để xem web đánh giá độ hot của bạn, không phải livestream thật đâu nha!', batDau: 'Lên sóng!', go: 'Cả xóm Noel đang gõ…', doHot: 'Độ hot', nguoiXem: 'người xem',
  moi: 'Bạn muốn lưu lại kỉ niệm bằng một tấm ảnh không?', chup: 'Chụp ảnh', tim: 'Thả tim', nhanAnh: 'Lên sóng xóm Noel', lai: 'Chụp lại', doiDo: 'Đổi đồ', tiep: 'Tiếp',
  moc: [[1000, '1.000 người xem!'], [5000, '5.000 rồi, tăng vọt luôn!'], [10000, '10.000 người xem!!'], [20000, 'Top 1 xóm Noel!!!']],
  // Mười hai tên đầu khớp với mười hai người tuyết
  nguoi: ['Bé Nón Đỏ', 'Quý Ông Mũ Cao', 'Tím Mộng Mơ', 'Hồng Chụp Tai', 'Tuần Lộc Vàng', 'Xanh Len Ấm', 'Đỏ Chụp Tai', 'Nón Ngọc', 'Tím Mũ Cao', 'Hồng Sừng Nhỏ', 'Cam Nón Noel', 'Xanh Huyền Thoại', 'Ông Già Noel', 'Bà Già Noel', 'Cô Tiên Tuyết', 'Hoàng Tử Băng', 'Công Chúa Kẹo', 'Bông Tuyết Nhỏ', 'Yêu Tinh Gói Quà', 'Thiên Thần Ngủ Quên', 'Chú Lùn Thứ Tám', 'Cây Thông Già'],
  khen: ['siêu dễ thương', 'đẹp quáaa', 'đỉnh của chóp', 'nhan sắc tuyệt trần', 'xinh xỉu', 'cute hết nấc', 'mê chữ ê kéo dài', 'visual gì đây trời', 'cười là tan tuyết', '10 điểm không có nhưng', 'sáng nhất đêm nay', 'yêu luôn á'],
  binhLuan: ['iu quáaa', 'Trời ơi ai mà xinh dữ vậy', 'Bạn có người yêu chưa dạ?', '{tên} ơi nhìn qua đây nè', 'Cho xin info đi mà', 'Đẹp vậy ai chịu nổi', 'Thả tim mỏi tay rồi nè', 'Đang ăn cơm phải bỏ đũa vô coi', 'Mẹ ơi con tìm thấy dâu rể rồi', 'Hát một bài đi {tên}', 'Góc nào cũng đẹp, tức ghê', 'Bạn xài filter gì dạ? À không xài hả', 'Chụp màn hình làm hình nền rồi', 'Tui đứng ngoài tuyết coi mà thấy ấm', 'Giáng sinh an lành nha {tên}', 'Chúc năm mới có người nắm tay', 'Năm sau nhớ live nữa nghen', 'Xinh như quà chưa mở', 'Ai cho dễ thương vậy, xin phép chưa', 'Quà năm nay của tui là được coi live này', 'Follow liền, khỏi suy nghĩ', 'Ủa sao tim tui đập lẹ vậy ta', 'Nhớ mặc ấm nha, bệnh là tụi tui buồn', 'Chưa ngủ là vì {tên} đó', 'Người gì đâu mà sáng hơn đèn cây thông', 'Cười thêm cái nữa đi, năn nỉ', 'Chúc {tên} ăn hoài không mập', 'Có ny chưa để tui báo ông già Noel', 'Mới vô, ai vậy? Mê luôn', 'Coi từ Bắc Cực, sóng hơi yếu mà vẫn thấy đẹp', 'Ước gì được đứng kế bên', 'Bớt đẹp lại cho người khác sống với', 'Tặng {tên} một xe kẹo', 'Hai mươi bốn giờ đẹp luôn hả', 'Tuyết tan là tại {tên} đó'],
  phanUng: { cuoi: 'Trời ơi cười vậy ai chịu nổi!!', rau: 'Ủa ông già Noel, quà con đâu?', nhom: 'Nhóm này nhìn là biết quậy', dung: 'Đứng hình rồi hả? Nhúc nhích coi', mui: 'Mũi đỏ kìa, họ hàng tui đó', kinh: 'Đeo kính vô ngầu xỉu luôn', canh: 'Thiên thần đi lạc xuống đây hả' }
};

// Sau dây ảnh: mọi tấm ảnh bay lên treo thành cây thông
export const CAY_ANH = {
  tieuDe: 'Cây thông treo ảnh của bạn', chuc: 'Giáng sinh an lành', dongAnh: 'Đóng ảnh',
  goiY: 'Chạm vào ảnh để xem to, kéo để xoay cây', video: '🎬 Quay thành video', tiep: 'Tiếp tục',
  mau: 'Đổi màu cây', rung: 'Rung cây', bang: 'Bật hoặc tắt ruy băng', tron: 'Xem trọn màn hình, chạm để quay lại',
  dangQuay: 'Đang quay, còn {giây} giây…', xong: 'Video dọc {mb} MB, chỉ nằm trên máy bạn. Lưu lại để đăng story nha!',
  luu: 'Lưu video', dong: 'Đóng', loi: 'Máy này chưa quay được video. Bạn quay màn hình giúp mình nhé.'
};
