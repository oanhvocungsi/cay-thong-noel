# Kết quả kiểm tra tại máy

## Độ mượt

Đo bản gốc `258d45a` và bản sửa bằng Chrome 159 chạy tự động trên Windows, GPU NVIDIA RTX 4050 Laptop, cửa sổ 1440 × 900, tỉ lệ điểm ảnh 2. Mỗi bản chạy một lượt khoảng 82 giây với camera giả lập. Kịch bản mở màn chào, bỏ qua câu đố, nhập tên Nguyên, chọn mũ, dùng nút chuyển cảnh, chụp bốn ảnh và ngắm cây. Camera và bộ nhận diện vẫn chạy trong các cảnh chơi.

| Chỉ số | Bản gốc | Bản sửa |
|---|---:|---:|
| FPS trung bình toàn lượt | 139,5 | 161,1 |
| Khoảng cách giữa hai khung hình ở phân vị 95 | 12,1 ms | 6,2 ms |
| Số khoảng cách trên 50 ms toàn lượt | 36 | 5 |
| Số khoảng cách trên 50 ms từ khi chọn mũ | 8 | 2 |
| FPS khi thắp đèn và treo sao | 84,0 | 160,0 |
| FPS khi người tuyết xuất hiện | 128,3 | 148,0 |
| FPS khi ngắm cây đã hiện đủ | 139,9 | 163,8 |
| Số điểm WebGL khi chỉ hiện một mũ | 21.800 | 5.600 |
| Thời gian nhận diện mặt trung vị khi thử mũ | 17 ms | 20 ms |
| Thời gian nhận diện tay trung vị khi thử mũ | 13 ms | 47 ms |

FPS tính từ khoảng thời gian giữa các lần gọi `requestAnimationFrame` sau khung đầu tiên. Con số này mô tả nhịp vẽ của trình duyệt. Độ trễ phản hồi cử chỉ còn phụ thuộc tốc độ camera, mô hình và chuyển động của tay. Trên máy thử, dùng CPU trong luồng phụ giúp giảm khựng khi khởi động, đổi lại mô hình nhận diện tay xử lý chậm hơn. Màn chào mới có hình khác bản gốc. Tốc độ tải và bộ nhớ đệm có thể ảnh hưởng đến kết quả. Các số đo trên không phải mức FPS cam kết cho mọi máy.

## Tương tác và hình ảnh

- 43 bài kiểm thử Node.js đạt, gồm kiểm tra cử chỉ, tên tiếng Việt, nhận diện khung hình trùng và thay đổi độ nét tự động.
- Đã xem giao diện ở các chiều rộng 320, 375, 390, 768, 844, 1024 và 1440 px, gồm màn hình ngang và dọc. Đã thử vào phần đố vui, phát video và bỏ qua phần mở đầu.
- Đã kiểm tra chọn mũ bằng nút, phím mũi tên và vuốt, kéo lắc quả cầu, di chuyển tim, mở quà, vào ngôi nhà sáu trò chơi và chơi lại. Đã xác nhận kích thước 1080 × 1920 của cả PNG tải về trên máy tính và ảnh xem trước trên điện thoại giả lập.
- Khi từ chối quyền camera hoặc tắt WebGL 2, vẫn hoàn thành được bảy cảnh chính. Thử thu hồi WebGL giữa lúc chơi và ngắt camera cũng chuyển được sang điều khiển chạm.
- Trên Chrome mô phỏng 390 × 844, DPR 3, 4 luồng và CPU chậm 4 lần, lắc quả cầu bằng cảm ứng thành công. Cảnh cây đã hiện đủ đo được khoảng 62 FPS. Chế độ chạm không tải MediaPipe trong hành trình đến ngôi nhà.
- axe-core không phát hiện vi phạm trong nhóm WCAG 2.0/2.1 A và AA được kiểm tra ở màn chào, nhập tên, chọn mũ và cây thông trên hai kích thước. Chưa kiểm tra bằng trình đọc màn hình, camera thật, điện thoại thật hoặc Safari. Chưa chơi hết mọi nhánh của sáu trò phụ.
- Đã đổi kích thước liên tục từ màn hình ngang sang dọc và thu từ 1440 px về 320 px, có và không bật tùy chọn giảm chuyển động. Cả hai nút màn chào nằm trong khung hình sau khi sửa CSS.
- Đã giả lập lỗi khởi tạo mô hình trên máy 4 và 8 luồng. Bộ nhận diện thử lại bằng CPU nếu GPU lỗi và ngược lại. Nếu cả hai cùng lỗi, ứng dụng nhận được thông báo lỗi.

## Kiểm tra bố cục bằng design-taste-frontend

`GATE: OPEN 9 (rounds used up)`

Còn 9 mục ở chiều rộng 1440 px sau ba lượt kiểm tra. Không miễn trừ mục nào. Công cụ áp dụng quy tắc bố cục trang quảng bá. Bản này giữ màn chơi toàn màn hình và chia đôi cảnh trên máy tính để chữ không che cây thông.

| Quy tắc | Số mục | Vị trí và lựa chọn bố cục |
|---|---:|---|
| centre-axis | 2 | Dòng “Hành trình 7 bất ngờ” và tiêu đề căn giữa nửa bên trái, cây thông chiếm bên phải. |
| moment-none | 1 | Màn mở đầu dùng hoạt cảnh tự vẽ, không dùng khối tương tác có sẵn của bộ giao diện. |
| container-edges | 4 | Màn mở đầu phủ sát mép, hai lớp nền village và night cố định theo cửa sổ, tiêu đề căn giữa vùng chữ. |
| edge-left | 2 | Dòng giới thiệu và tiêu đề có độ dài khác nhau, cùng căn giữa nên có mép trái khác nhau. |

Bốn cảnh báo khác liên quan đến nhãn nút bắt đầu, lớp hiệu ứng rừng, liên kết bỏ qua nội dung và siêu dữ liệu chia sẻ.
