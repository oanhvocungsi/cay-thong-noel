# Máy chủ cây thư (Supabase)

Project: `https://ritzrogufoztmfzwuybo.supabase.co`. Trong code web chỉ có **khóa công khai** (`sb_publishable_...`), dùng công khai vẫn an toàn vì:

- Mọi bảng đều bật Row Level Security và không cho đọc ghi thẳng.
- Trình duyệt chỉ gọi được các hàm `cay_tao`, `cay_viet`, `cay_ten`, `cay_doc`, `cay_chu`, `cay_an`, hàm nào cũng kiểm tra mã. Bảng xếp hạng kẹo dùng `keo_bang`, `keo_ghi` (tên bậy thì đặt `hidden = true` trong bảng `xep_hang_keo`).
- Link tặng (`#cay=`) chỉ đọc được, link viết chung (`#viet=`) chỉ viết được. Máy chủ chỉ lưu bản băm của mã.
- Giọng nói nằm trong kho `giong-noi`, tên file ngẫu nhiên, tối đa 500 KB, chỉ tải lên được đúng đường dẫn vừa cấp trong 15 phút.

**Không bao giờ** đưa khóa `service_role`, khóa `sb_secret_...` hay mật khẩu cơ sở dữ liệu vào repo này.

## Cài hoặc cập nhật (một trong hai cách)

1. **Dễ nhất:** mở trang Supabase của project, chọn **SQL Editor**, bấm **New query**. Dán toàn bộ file trong `supabase/migrations/`, bấm **Run**. Chạy lại nhiều lần cũng không sao.
2. **Dùng CLI:** chạy `supabase login`, rồi `supabase link --project-ref ritzrogufoztmfzwuybo`, rồi `supabase db push`.

AI hay máy khác muốn sửa máy chủ thì thêm file mới vào `supabase/migrations/`, không sửa file cũ, rồi làm theo một trong hai cách trên.
