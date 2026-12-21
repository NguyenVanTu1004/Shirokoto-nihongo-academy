# ShiroKoto — Nihongo Academy

Nền tảng tự học tiếng Nhật toàn diện chuẩn JLPT **N5 – N1** xây dựng bằng **React 19, Vite, Tailwind CSS v4, TypeScript, Express, MySQL và Google Gemini AI**.

## Tính năng nổi bật

- **Bảng Điều Khiển & Theo dõi Tiến trình thật:** Xem trực tiếp % hoàn thành từng cấp độ N5–N1, danh sách Từ vựng đã thuộc, Chữ Hán đã học, Ngữ pháp đã nắm và các thẻ cần ôn hôm nay.
- **Kho Từ Vựng & Flashcard 3D Swipe:** Chọn giáo trình (*Minna no Nihongo*, *Mimikara Oboeru*, *Akira*...), lật thẻ 3D bằng phím `Space`, kéo phải = Đã thuộc, kéo trái = Chưa thuộc (tự động đưa vào hàng đợi ôn tập SM-2), nhập nhanh từ Excel/CSV/JSON không cần AI.
- **Thư Viện Kanji & Tập Viết Nét:** Tra cứu Kanji N5–N1, bộ thủ, âm On/Kun và bảng luyện viết Genkouyoushi trực quan.
- **Học Ngữ Pháp & Ôn Từ Toàn Diện:** Học mẫu câu kèm ví dụ song ngữ, ôn tập 5 hộp nhớ kết hợp Trắc nghiệm, Nghe & Gõ (Dictation) và Nhìn nghĩa & Gõ.
- **Trung Tâm Luyện Thi JLPT:** Đầy đủ 5 kỹ năng (Từ vựng, Kanji, Ngữ pháp ghép sao ★, Đọc hiểu song ngữ, Nghe hiểu) và thi thử bấm giờ.
- **Góc Học Tập & Lịch Học:** Lịch Time-Grid (`Ngày | Tuần | Tháng`), ghi chép học tập hàng ngày và sổ Note cá nhân.
- **Kho Tài Liệu & Trình Đọc PDF Trực Tuyến:** Đọc trực tiếp PDF/Excel ngay trên trình duyệt và tải tệp gốc.
- **AI Sensei & Luyện Kaiwa:** Gia sư AI hỗ trợ chuỗi model dự phòng đa tầng và luyện phản xạ hội thoại tiếng Nhật.

## Cài đặt & Chạy cục bộ

### Yêu cầu
- **Node.js** >= 20 LTS
- **MySQL** 8.0+ (tùy chọn — hệ thống có cấu trúc khởi tạo sẵn trong `database-mysql/schema.sql`)

### Các bước chạy
1. Cài đặt thư viện:
   ```bash
   npm install
   ```
2. Tạo file biến môi trường từ mẫu (tuyệt đối không đẩy file `.env` thật lên Git):
   ```bash
   cp .env.example .env
   ```
   Sau đó điền thông tin kết nối `DB_*`, `GEMINI_API_KEY`, và `SMTP_*` (nếu dùng gửi OTP qua email thật) vào `.env`.
3. Khởi tạo cơ sở dữ liệu MySQL bằng `database-mysql/schema.sql`.
4. Chạy môi trường phát triển:
   ```bash
   npm run dev
   ```
5. Kiểm tra TypeScript & build production:
   ```bash
   npm run lint
   npm run build
   ```

## Tài liệu Kiến trúc & Đặc tả
Xem thư mục `docs/architecture/` gồm đầy đủ SRS, Use Case / Product Backlog, Kiến trúc đa góc nhìn Fullstack MVC và Thiết kế CSDL.
