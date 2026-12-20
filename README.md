# Giáng sinh diệu kỳ

**[Mở trang Giáng sinh diệu kỳ](https://ledainam1010208-jpg.github.io/cay-thong-noel/)** · [Xem FPS khi chơi](https://ledainam1010208-jpg.github.io/cay-thong-noel/?thongso)

Bản tối ưu của [oanhvocungsi/cay-thong-noel](https://github.com/oanhvocungsi/cay-thong-noel) từ commit `258d45a`. Nội dung câu đố, video, cây thông ghép tên và sáu trò chơi nằm trong bản sao này.

## Mở trên máy

Cài Node.js 22 trở lên để dùng máy chủ đi kèm. Trên Windows, nhấp đúp **Mo Noel.cmd**. Hoặc mở terminal ở thư mục có tệp này và chạy `node server.mjs`. Truy cập [127.0.0.1:4187](http://127.0.0.1:4187/) hoặc cổng khác được in nếu cổng mặc định đã bận. Nhấn Ctrl+C để dừng.

Trang dùng HTML, CSS và mô-đun JavaScript. Không cần cài gói npm hoặc bước build. Mở trực tiếp tệp HTML có thể bị trình duyệt chặn. Địa chỉ 127.0.0.1 chỉ dùng trên máy đang chạy. Khi đưa trang lên máy chủ khác, dùng HTTPS để bật được camera.

## Chơi

- Chọn **Chạm để bắt đầu** rồi trả lời câu hỏi mở màn. Sau video, nhập tên tối đa 12 chữ cái, không tính dấu cách.
- **Chơi với camera** nhận diện khuôn mặt và cử chỉ. Mô hình được nạp khi camera đã mở. Ảnh chụp trong lúc chơi nằm trong bộ nhớ của trang. Nếu camera bị ngắt, bật lại để tiếp tục. Khi máy khó nhận diện cử chỉ, dùng nút **Chạm để tiếp tục**.
- **Lưu ảnh** tạo thiệp PNG 1080 × 1920. Trên điện thoại có thể dùng bảng chia sẻ hoặc nhấn giữ ảnh xem trước. Ảnh thiệp không có hình camera.
- Chạm hộp quà để vào sáu trò chơi. Thắng ba trò hoặc chơi đủ sáu để mở cửa xem dây ảnh. Chạm tấm người tuyết tặng kẹo để đọc thư rồi gấp điều ước. Dùng các nút góc trái để xem lại ảnh, cây thông và thư.
- Mở [hũ yêu thương](http://127.0.0.1:4187/?hu) trực tiếp trên máy. Mỗi ngày theo lịch máy, từ 24/12/2026 đến hết 01/01/2027, mở thêm một ngôi sao. Sau đó vẫn đọc được cả chín.
- Điều ước lưu trong trình duyệt theo tên người chơi. Người dùng chung trình duyệt với cùng tên có thể đọc lại. Trình duyệt bị chặn lưu trữ chỉ giữ điều ước trong lượt chơi. Ảnh chụp ở trong bộ nhớ của trang tới khi chơi lại hoặc tải lại.
- Link lời nhắn chứa dữ liệu sau dấu #. Bất kỳ ai có link đều đọc được. Link tạo trên localhost chỉ dùng trên chính máy thử. Khi đổi tên miền, cập nhật đường dẫn ảnh xem trước trong index.html.
- Đổi lời chúc, lá thư, note và nhạc ở [noi-dung.js](noi-dung.js).

## Hiệu năng và kiểm thử

Vào [trang kèm thông số](http://127.0.0.1:4187/?thongso) để xem FPS khi chơi, tỉ lệ điểm ảnh của lớp hạt và thời gian nhận diện. Dùng trang thường khi chia sẻ.

- [quality.js](js/quality.js) đo theo cửa sổ một giây. Giảm một mức sau hai cửa sổ dưới 48 FPS hoặc một cửa sổ dưới 30 FPS. Tăng lại một mức sau tám cửa sổ trên 56 FPS. Đây là ngưỡng điều chỉnh, tốc độ thực tế còn phụ thuộc thiết bị, pin và trình duyệt.
- Các mức vẽ hạt giới hạn khoảng 1,2 / 2 / 3,2 triệu điểm ảnh. Chữ giao diện và thiệp tải về giữ độ nét riêng. [canvas-stage.js](js/canvas-stage.js) vẽ ít hạt hơn trên máy thiếu WebGL 2.
- Để kiểm tra lại, chạy `node --test`. Thử cả hai câu trả lời mở đầu, xoay ngang khi đang chọn mũ, đổi tab rồi quay lại, tải ảnh, mở quà và chơi lại. Khi so sánh FPS, giữ nguyên kích thước cửa sổ, tỉ lệ điểm ảnh, thiết bị và trạng thái camera.
- Phông chữ chính, mô hình, Three.js và media đi kèm mã nguồn. Phông Anton và Chakra Petch lấy từ google/fonts, kèm giấy phép OFL trong thư mục fonts. Âm thanh mở đầu được tổng hợp bằng Web Audio.

Xem [kết quả đo và giới hạn thử nghiệm](KIEM-TRA.md).

Chữ viết tay dùng [Patrick Hand](https://github.com/google/fonts/tree/main/ofl/patrickhand), lưu tại máy cùng [giấy phép OFL](fonts/PatrickHand-Regular-OFL.txt).
