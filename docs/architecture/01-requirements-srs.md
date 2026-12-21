# ĐẶC TẢ YÊU CẦU PHẦN MỀM (SRS)
## Hệ thống: ShiroKoto — Nihongo Academy

| Thuộc tính tài liệu | Thông tin chi tiết |
| :--- | :--- |
| **Tên dự án** | **ShiroKoto — Nihongo Academy** (Nền tảng tự học tiếng Nhật trực tuyến chuẩn JLPT N5 – N1) |
| **Mã tài liệu** | `SK-ARCH-01-SRS` |
| **Phiên bản** | `2.0` (Chuẩn hóa nâng cấp Fullstack MVC & Tái thiết kế CSDL) |
| **Ngày lập** | `2026-12-18` |
| **Vai trò biên soạn** | Senior Business Analyst & Requirements Engineer (`ba-srs`) |
| **Chuẩn tham chiếu** | IEEE 830 / ISO/IEC/IEEE 29148:2018 & ISO/IEC 25010 |
| **Phạm vi kho mã nguồn** | `<project-root>` |
| **Tài liệu liên kết** | [02-use-cases-user-stories-backlog.md](./02-use-cases-user-stories-backlog.md) · [03-architecture-views.md](./03-architecture-views.md) · [04-database-design-and-dbms.md](./04-database-design-and-dbms.md) |

---

## MỤC LỤC

1. [Giới thiệu & Phạm vi hệ thống](#1-giới-thiệu--phạm-vi-hệ-thống)
2. [Phân tích yêu cầu chi tiết & Mô tả nghiệp vụ cốt lõi](#2-phân-tích-yêu-cầu-chi-tiết--mô-tả-nghiệp-vụ-cốt-lõi)
3. [Đặc tả yêu cầu chức năng (Functional Requirements)](#3-đặc-tả-yêu-cầu-chức-năng-functional-requirements)
4. [Đặc tả yêu cầu phi chức năng (Non-Functional Requirements)](#4-đặc-tả-yêu-cầu-phi-chức-năng-non-functional-requirements)
5. [Ràng buộc hệ thống, Giả định, Phụ thuộc bên ngoài & Quản trị rủi ro](#5-ràng-buộc-hệ-thống-giả-định-phụ-thuộc-bên-ngoài--quản-trị-rủi-ro)
6. [Bảng thuật ngữ (Glossary) & Bảng ánh xạ truy vết yêu cầu (RTM)](#6-bảng-thuật-ngữ-glossary--bảng-ánh-xạ-truy-vết-yêu-cầu-rtm)

---

## 1. Giới thiệu & Phạm vi hệ thống

### 1.1. Mục đích tài liệu & Định vị sản phẩm

Tài liệu Đặc tả Yêu cầu Phần mềm (Software Requirements Specification — SRS) này xác định toàn bộ yêu cầu nghiệp vụ, yêu cầu chức năng (`FR`), yêu cầu phi chức năng (`NFR`), ràng buộc kỹ thuật và tiêu chí kiểm chứng cho nền tảng **ShiroKoto — Nihongo Academy**. Đây là căn cứ chuẩn hóa duy nhất phục vụ thiết kế Use Case/Backlog (`02`), kiến trúc Fullstack MVC (`03`), tái thiết kế Cơ sở dữ liệu & lựa chọn DBMS (`04`), cũng như quá trình phát triển và kiểm thử ở giai đoạn tiếp theo.

**Định vị sản phẩm:**
- **ShiroKoto — Nihongo Academy** là nền tảng tự học tiếng Nhật trực tuyến toàn diện dành cho người học Việt Nam, bao phủ trọn vẹn 5 cấp độ kỳ thi năng lực Nhật ngữ **JLPT (N5, N4, N3, N2, N1)**.
- **Trải nghiệm giao diện hai tầng thống nhất:**
  1. **Guest Landing Page (Trước đăng nhập):** Thiết kế phong cách *Midnight Navy & Chartreuse Lime* (`#0A2948` / `#B4E33D`), kết hợp hình ảnh Nhật Bản sắc nét và lớp kính mờ chọn lọc, giới thiệu lộ trình N5–N1, 4 trụ cột học tập, kho tài liệu, cộng đồng và cho phép vào xem thử (Guest Preview) hoặc đăng ký/đăng nhập.
  2. **Oasis Light Learning Workspace (Sau đăng nhập / Xem thử):** Không gian tập trung nền sáng dịu mắt (*Sky Periwinkle `#8DB9F0` / Lavender Mist `#E9E8F8` / Warm Peach `#F5B69E` / Dusk Indigo `#362C68`*), tích hợp thanh chuyển cấp độ JLPT toàn cục đồng bộ mọi phân hệ.

### 1.2. Phạm vi hệ thống (System Scope)

```mermaid
flowchart LR
  subgraph IN["Phạm vi trong hệ thống ShiroKoto"]
    direction TB
    M1["Trang đích & Xác thực RBAC"]
    M2["Đồng bộ lộ trình JLPT N5-N1"]
    M3["Từ vựng Swipe & Nhập liệu nhanh"]
    M4["Kanji, Bộ thủ & Bảng tập viết"]
    M5["Ngữ pháp & SM-2 SRS Engine"]
    M6["Trung tâm Luyện & Thi thử JLPT"]
    M7["AI Sensei, OCR, Parser & Kaiwa"]
    M8["Kho Tài liệu, Cộng đồng, Gói cước & Admin"]
  end

  U["Học viên / Khách / Quản trị viên"] --> IN
  IN --> EXT1["Google Gemini API"]
  IN --> EXT2["SMTP Mail Server"]
  IN --> EXT3["Web Speech API / Audio"]
  IN --> EXT4["DBMS & Lưu trữ tệp"]
```

**Trong phạm vi (In-Scope):**
- Toàn bộ chu trình học tập cá nhân hóa từ N5 đến N1: Từ vựng (kèm thao tác kéo thả Swipe & nhập liệu hàng loạt), Thư viện Kanji (âm On/Kun, bộ thủ, thứ tự nét, bảng tập viết Canvas), Ngữ pháp (cấu trúc, sắc thái, so sánh mẫu dễ nhầm), Ôn tập lặp lại ngắt quãng **SM-2 SRS**, Ôn nhanh (*Quick Review*).
- Trung tâm Ôn luyện & Thi thử JLPT chuẩn cấu trúc đề thật: Luyện tập tách riêng 5 dạng bài (*Từ vựng Goi*, *Kanji*, *Ngữ pháp gồm sắp xếp câu dấu sao `★`*, *Đọc hiểu song ngữ Dokkai*, *Nghe hiểu Choukai*), Thi thử tổng hợp tính giờ (N5–N1), Lịch sử thi và Ôn lại câu sai.
- Hệ sinh thái hỗ trợ thông minh: Trợ lý **AI Sensei Tutor**, **OCR nhận diện từ vựng từ ảnh**, **Phân tích trích xuất tài liệu** (PDF/DOCX/XLSX/CSV/TXT), Luyện phản xạ hội thoại **Kaiwa**, Thú cưng đồng hành (*Companion Pet*).
- Kho **Tài liệu Học tập** upload/download nhị phân thật phía server & trích xuất từ vựng trực tiếp, **Diễn đàn Cộng đồng**, **Gói thành viên Premium** (`Standard`, `Plus`, `Pro`), và **Bảng quản trị Admin** (quản lý người dùng, học liệu, phản hồi, nhật ký bảo mật & bảo trì).
- Chuẩn hóa kiến trúc **Fullstack MVC** tách lớp sạch sẽ và tái thiết kế **Cơ sở dữ liệu** bền vững thay thế cơ chế lưu trữ tạm `localStorage` và `sync-all`.

**Ngoài phạm vi giai đoạn này (Out-of-Scope):**
- Ứng dụng di động native (iOS Swift / Android Kotlin); giai đoạn này cung cấp Web Responsive (PWA-ready).
- Lớp học trực tuyến video call 1-1 với giảng viên thật (WebRTC livestreaming).
- Tích hợp cổng thanh toán tự động thời gian thực với ngân hàng quốc tế (giai đoạn hiện tại chuẩn hóa quy trình đơn hàng/gói cước và webhook-ready để cắm cổng thanh toán VNPay/MoMo/Stripe ở giai đoạn mở rộng).

### 1.3. Đối tượng sử dụng & Chân dung người dùng (User Personas)

| Mã | Chân dung (Persona) | Vai trò / Hạng gói | Đặc điểm & Nhu cầu chính | Mục tiêu khi dùng ShiroKoto |
| :--- | :--- | :--- | :--- | :--- |
| **P-01** | **Khách vãng lai (Guest)** | `guest` | Người mới tìm hiểu tiếng Nhật hoặc đang cân nhắc nền tảng học JLPT, chưa có tài khoản. | Xem lộ trình N5–N1, dùng thử giao diện học tập (*Guest Preview*) và tạo tài khoản nhanh. |
| **P-02** | **Học viên mới bắt đầu (Standard)** | `user` (`standard` — 0đ) | Sinh viên hoặc người đi làm mới bắt đầu từ N5, ngân sách hạn chế, cần lộ trình rõ ràng. | Học trọn bộ từ vựng/Kanji/ngữ pháp N5, kéo thẻ Swipe, ôn SRS, thi thử N5 và hỏi AI Sensei cơ bản (tối đa 3 lượt/ngày). |
| **P-03** | **Học viên luyện thi trung cấp (Plus)** | `user` (`plus` — 79.000đ/tháng) | Học viên đang ôn thi JLPT N4–N3 phục vụ tốt nghiệp, du học hoặc chuyển việc. | Đồng bộ học liệu N5–N3, luyện chuyên sâu từng dạng đề JLPT (đặc biệt Ngữ pháp `★`, Đọc hiểu song ngữ), tải không giới hạn tài liệu N5–N3, hạn mức AI Sensei mở rộng (20 lượt/ngày). |
| **P-04** | **Học viên chuyên sâu / Du học sinh & Kỹ sư tại Nhật (Pro VIP)** | `user` (`pro` — 149.000đ/tháng) | Kỹ sư IT, biên phiên dịch, ứng viên JLPT N2–N1 cần phản xạ hội thoại và nạp giáo trình cá nhân. | Truy cập toàn bộ N5–N1, luyện thi thử N2–N1, sử dụng không giới hạn AI Sensei / OCR / Document Parser, luyện phản xạ **Kaiwa 1-1** và kho tài liệu cao cấp. |
| **P-05** | **Quản trị viên & Biên tập viên học liệu (Admin)** | `admin` | Chủ sở hữu nền tảng, đội ngũ giảng viên/biên tập viên và vận hành kỹ thuật. | Quản trị tài khoản/gói cước, nhập liệu & kiểm duyệt kho Từ vựng/Kanji/Ngữ pháp/Đề thi/Tài liệu, xử lý phản hồi người dùng, giám sát nhật ký bảo mật, bật/tắt chế độ bảo trì. |

### 1.4. Đánh giá hiện trạng (As-Is) & Phân tích khoảng trống (Gap Analysis)

Qua khảo sát trực tiếp kho mã nguồn dự án (`package.json`, `server.ts`, `server/routes/apiRoutes.ts`, `server/controllers/*.ts`, `server/models/aiModel.ts`, `server/services/dbService.ts`, `database-mysql/*`, `src/types.ts`, `src/App.tsx`, `src/views/*`, `src/components/*`, `src/data/*`), hiện trạng dự án được ghi nhận như sau:

- **Nền tảng công nghệ đang dùng:** React `19.0.1`, Vite `6.2.3`, Tailwind CSS `4.1.14`, TypeScript `5.8.2`, Express `4.21.2`, `@google/genai` `2.4.0`, `nodemailer` `9.0.1`, `mysql2` `3.22.5`, `pdf-parse` `2.4.5`, `mammoth` `1.12.0`, `xlsx` `0.18.5`, `lucide-react` `0.546.0`, `motion` `12.23.24`.
- **Các thành phần đã xây dựng bước đầu:**
  - Giao diện khách `GuestLandingView.tsx` (720 dòng), hộp thoại xác thực `AuthModal.tsx` (645 dòng), logo `ShiroKotoLogo.tsx`, hệ thống chủ đề Oasis Light trong `src/index.css`.
  - 4 thành phần tách riêng: `StudyMaterials.tsx` (1.515 dòng), `KaiwaPractice.tsx` (1.672 dòng), `QuickReviewModal.tsx` (598 dòng), `CompanionPet.tsx` (805 dòng).
  - Backend Express phục vụ **4 nhóm (8 endpoints)** tại `server/routes/apiRoutes.ts`: `/api/health`, `/api/db/{status,load-all,sync-all}`, `/api/auth/send-otp`, `/api/gemini/{tutor,scan-vocab,parse-document}`.
  - Kịch bản CSDL MySQL 7 bảng tại `database-mysql/schema.sql` (`users`, `vocabulary`, `kanji`, `grammar`, `srs_reviews`, `exam_results`, `study_materials`) kèm lớp fallback JSON cục bộ (`database-mysql/jsonDbHelper.ts`).

**Bảng Phân tích Khoảng trống (Gap Analysis — As-Is vs. To-Be):**

| # | Khía cạnh | Hiện trạng thực tế trong mã nguồn (As-Is) | Khoảng trống / Rủi ro kỹ thuật | Trạng thái mục tiêu (To-Be) |
| :--- | :--- | :--- | :--- | :--- |
| **G-01** | **Kiến trúc Frontend** | `src/App.tsx` dài **8.389 dòng**, gộp toàn bộ state, logic nghiệp vụ và 13 tab (`dashboard`, `vocab`, `kanji`, `grammar`, `srs`, `exams`, `ai-sensei`, `kaiwa`, `materials`, `community`, `subscription`, `specs`, `admin-panel`). | Khó bảo trì, dễ xung đột code, hiệu năng re-render kém, không thể test đơn vị từng phân hệ. | Tái cấu trúc hoàn chỉnh theo **Frontend MVC** (`models/`, `controllers/` [hooks, stores, API clients], `views/` [pages & UI components]). |
| **G-02** | **Kiến trúc Backend & API** | `server/services/dbService.ts` tồn tại nhưng **không được dùng**; `dbController.ts` nhúng SQL raw trực tiếp và chỉ có cơ chế bulk `sync-all`/`load-all`; `src/App.tsx` gọi `/api/notifications/notify-comment` và `/api/notifications/notify-streak` nhưng backend **chưa định nghĩa route**. | Lỗi `404` âm thầm cho thông báo; bulk `sync-all` dễ lỗi `undefined` bind param và ghi đè toàn cục; sai lệch giá trị `membership` (`"gold"` trong `dbController.ts` dòng 304 vs `"pro"` trong `src/types.ts`). | Chuẩn hóa **Backend MVC** phân tầng (`routes` → `middlewares` → `controllers` → `services` → `repositories/models`) với REST API CRUD chuẩn theo từng tài nguyên. |
| **G-03** | **Xác thực, OTP & Bảo mật** | `systemUsers` lưu mật khẩu dạng **plaintext** (`"123456"`) trong React state; OTP sinh và kiểm tra ngay phía client rồi gửi qua `POST /api/auth/send-otp`; CAPTCHA vẽ trên `<canvas>` phía client; không có JWT/Session middleware. | Rủi ro bảo mật nghiêm trọng (OWASP A01, A02, A07): dễ giả mạo quyền Admin, đọc/bypass OTP và CAPTCHA từ DevTools. | Xác thực hoàn toàn phía server: hash mật khẩu `Argon2id`/`bcrypt`, JWT Access + `HttpOnly` Refresh Cookie, sinh & xác minh OTP 6 số có TTL 5 phút + giới hạn số lần thử trên server, RBAC middleware bảo vệ mọi API. |
| **G-04** | **Thiết kế CSDL** | `database-mysql/schema.sql` chỉ có **7 bảng**; thiếu bảng phiên đăng nhập, OTP, gói cước/giao dịch, cấu trúc bài học, ngân hàng đề JLPT chi tiết, câu sai từng bài thi, tiến độ học/swipe từ vựng, cộng đồng, phản hồi, bảo mật/bảo trì, hội thoại AI/Kaiwa. | Không thể lưu dữ liệu bền vững cho 8/13 phân hệ; nhiều dữ liệu đang phụ thuộc `localStorage` (`tuni_exam_history`, `tuni_study_materials`) hoặc mất khi tải lại trang. | Tái thiết kế CSDL chuẩn hóa 3NF (kết hợp JSON/JSONB có kiểm soát cho dữ liệu bán cấu trúc), chọn DBMS tối ưu, đánh chỉ mục SRS & Full-Text Search Nhật–Việt. |
| **G-05** | **Kho Tài liệu Học tập** | `StudyMaterials.tsx` đọc file thành Base64 `DataURL` và lưu thẳng vào `localStorage` dù UI cho phép file tới 10MB (trình duyệt giới hạn `localStorage` ~5MB); tải về fallback thành file `.txt` tóm tắt nếu thiếu dữ liệu. | Vượt ngưỡng `QuotaExceededError` với file thật > 3.5MB; không chia sẻ được giữa các thiết bị/người dùng; không lưu tệp gốc lên server. | Lưu trữ tệp nhị phân thật qua Server Storage / Object Storage (S3/R2/Local Disk), lưu metadata & đường dẫn trong CSDL, tải xuống stream chuẩn và kết nối trực tiếp bộ trích xuất từ vựng. |
| **G-06** | **Đồng bộ N5–N1 & Dữ liệu học liệu** | Dữ liệu mẫu cực nhỏ (`vocabData.ts`: 11 từ, `kanjiData.ts`: 8 Kanji, `grammarData.ts`: 6 mẫu, 1 đề N5 cứng 4 câu trong `App.tsx`); khi đổi cấp độ `selectedLevel`, một số module (`StudyMaterials`, `KaiwaPractice`, bộ câu hỏi thi) chưa đồng bộ nhất quán. | Học viên không có trải nghiệm luyện thi JLPT thực tế (thiếu ngữ pháp `★`, đọc hiểu song ngữ, nghe hiểu chuẩn, đề đủ N5–N1) và phải lọc lại thủ công ở từng tab. | Đồng bộ cấp độ N5–N1 toàn cục theo ngữ cảnh người dùng; xây dựng bộ công cụ nhập liệu nhanh (Excel/CSV/JSON/AI) & Trung tâm Thi thử JLPT đầy đủ 5 kỹ năng cho cả 5 cấp độ. |
| **G-07** | **Thẻ từ vựng Swipe & SM-2** | Đã có thuật toán `handleSRSEvaluate` và `QuickReviewModal`, nhưng chưa chuẩn hóa cơ chế kéo thả Swipe trực quan (phải = Đã thuộc, trái = Chưa thuộc tự đẩy vào hàng đợi SM-2 trong CSDL). | Gián đoạn vòng lặp học mới → đánh giá → ôn tập ngắt quãng. | Hoàn thiện Vocab Swipe Deck mượt 60 FPS (chuột & cảm ứng + phím tắt) liên kết trực tiếp API cập nhật tiến độ và hàng đợi SM-2. |
| **G-08** | **Nhất quán thương hiệu** | Vẫn còn chuỗi cũ `"Tứ Nihongo Master"`, `"Nihongo Master"`, `"Học viện của sếp Tứ"`, key `tuni_*` trong `App.tsx`, `StudyMaterials.tsx`, `authController.ts`, `index.css`. | Thiếu chuyên nghiệp và không đồng nhất với thương hiệu mới. | Chuẩn hóa 100% thương hiệu **ShiroKoto — Nihongo Academy** trên UI, email OTP, tài liệu tải về và khóa cấu hình. |

---

## 2. Phân tích yêu cầu chi tiết & Mô tả nghiệp vụ cốt lõi

Mọi chức năng và thiết kế kiến trúc của ShiroKoto phải tuân thủ nghiêm ngặt 10 Quy tắc nghiệp vụ cốt lõi (`BR-01` đến `BR-10`) dưới đây.

### `BR-01`: Quy tắc Định danh Thương hiệu & Hành trình 2 Tầng
1. Toàn bộ giao diện, thông báo, email hệ thống và tài liệu xuất ra sử dụng duy nhất tên thương hiệu **ShiroKoto — Nihongo Academy**.
2. Người dùng chưa đăng nhập (`currentUser === null`) luôn tiếp cận **Guest Landing Page** trước. Khi chọn **"Xem trải nghiệm"** hoặc chọn nhanh cấp độ N5–N1, hệ thống mở **Guest Preview Mode** trong Oasis Light Workspace với thanh nhắc đăng nhập; các hành động ghi dữ liệu bền vững (lưu tiến độ SRS, nộp bài lưu lịch sử, đăng bài diễn đàn, nâng cấp gói) yêu cầu đăng nhập/đăng ký.

### `BR-02`: Quy tắc Đồng bộ Cấp độ JLPT Toàn cục (`N5` – `N1`)
1. Hệ thống duy trì trạng thái cấp độ mục tiêu toàn cục `activeJlptLevel ∈ {N5, N4, N3, N2, N1}`, khởi tạo từ hồ sơ người dùng (`target_jlpt_level`) hoặc mặc định `N5` với khách.
2. Khi người dùng thay đổi cấp độ trên **Global Level Switcher** (Header/Sidebar), **tất cả** phân hệ đang hoạt động phải tự động lọc và đồng bộ dữ liệu theo cấp độ mới trong thời gian thực:
   - **Dashboard:** Chỉ số tiến độ Từ vựng, Kanji, Ngữ pháp, số thẻ SRS đến hạn và biểu đồ hoàn thành theo cấp độ đó.
   - **Từ vựng / Kanji / Ngữ pháp:** Danh sách bài học, bộ thẻ Swipe, lưới Kanji, bộ mẫu câu tương ứng cấp độ.
   - **SRS:** Cho phép lọc "Tất cả cấp độ" hoặc mặc định ưu tiên cấp độ đang chọn.
   - **Trung tâm Luyện & Thi thử JLPT:** Chuyển toàn bộ 5 dạng bài luyện tập và bộ đề thi thử tính giờ sang đúng cấp độ đã chọn.
   - **Kaiwa & Tài liệu Học tập:** Tự động đồng bộ bộ lọc cấp độ mặc định (vẫn cho phép người dùng nới rộng sang `"ALL"` nếu muốn tìm tài liệu tổng hợp).
3. Sự thay đổi cấp độ của học viên đã đăng nhập được lưu về hồ sơ cá nhân trên server để đồng bộ xuyên suốt các thiết bị.

### `BR-03`: Quy tắc Học Từ vựng Kéo Thả (Swipe Flashcard) & Tự động Đưa vào SM-2 SRS
1. Mỗi thẻ từ vựng hiển thị Mặt trước (Từ Kanji/Kana + nút phát âm + tùy chọn ẩn/hiện Furigana) và chạm/nhấn phím `Space` để lật Mặt sau (Hiragana, nghĩa tiếng Việt, nghĩa tiếng Anh, từ loại/tags, câu ví dụ kèm phiên âm & bản dịch).
2. Hành vi tương tác kéo thả (chuột, cảm ứng Touch, hoặc phím mũi tên `←` / `→`):
   - **Kéo sang phải** (độ lệch ngang $\Delta x \ge +90\text{px}$ hoặc nhấn nút **Đã thuộc** / phím `→`):
     - Ghi nhận trạng thái từ vựng của học viên là `mastered`, cập nhật `mastered_at`, tăng bộ đếm `wordsLearned`, thưởng **+10 XP**.
     - Nếu từ này đã tồn tại trong hàng đợi SRS ở trạng thái cần học lại, cập nhật lịch ôn sang chu kỳ tiếp theo thay vì giữ ở mức quá hạn ngay lập tức.
   - **Kéo sang trái** (độ lệch ngang $\Delta x \le -90\text{px}$ hoặc nhấn nút **Chưa thuộc / Cần ôn** / phím `←`):
     - Ghi nhận trạng thái từ vựng là `needs_review`.
     - **Tự động đưa vào hàng đợi SM-2 SRS** (tạo bản ghi mới nếu chưa có, hoặc đặt lại `repetition = 0`, `interval = 1`, `efactor = 2.50`, `next_review_date = NOW()` nếu đã có) để thẻ xuất hiện ngay trong phiên ôn tập SRS của học viên.
3. Hệ thống hỗ trợ nút **Hoàn tác (Undo)** cho thao tác kéo gần nhất trong cùng phiên học để tránh thao tác nhầm.

### `BR-04`: Quy tắc Thuật toán Lặp lại Ngắt quãng SM-2 (SuperMemo 2)
Hệ thống sử dụng thuật toán SM-2 chuẩn hóa cho thẻ ôn tập (`vocab`, `kanji`, `grammar`, `custom`) với 4 mức phản hồi của học viên:

| Mức đánh giá (Grade) | Điểm chất lượng ($q$) | Ý nghĩa sư phạm | Quy tắc cập nhật $n$ (Repetition), $I$ (Interval - ngày), $EF$ (Easiness Factor) | XP thưởng |
| :--- | :---: | :--- | :--- | :---: |
| **Again (Quên hoàn toàn)** | `1` | Không nhớ nghĩa hoặc cách đọc | $n' = 0$; $I' = 1$ ngày (hoặc đưa lại cuối hàng đợi phiên hiện tại); $EF' = \max(1.30,\; EF - 0.20)$ | `+5 XP` |
| **Hard (Khó nhớ)** | `3` | Nhớ ra sau khi suy nghĩ lâu | Cập nhật $n' = n + 1$; tính $I'$ theo quy tắc dưới; $EF'$ điều chỉnh giảm nhẹ | `+15 XP` |
| **Good (Nhớ tốt)** | `4` | Nhớ chính xác ở mức bình thường | Cập nhật $n' = n + 1$; tính $I'$ theo quy tắc dưới; $EF'$ giữ ổn định | `+15 XP` |
| **Easy (Rất dễ)** | `5` | Phản xạ tức thì không cần nghĩ | Cập nhật $n' = n + 1$; tính $I'$ theo quy tắc dưới (có thể nhân hệ số bonus `1.3` khi $n \ge 2$); $EF'$ tăng | `+15 XP` |

**Công thức tính chu kỳ lặp $I'$ và hệ số dễ $EF'$ (khi $q \ge 3$):**
- Khoảng lặp tiếp theo:
  $$I' = \begin{cases} 1 & \text{nếu } n = 0 \\ 6 & \text{nếu } n = 1 \\ \lceil I \times EF \rceil & \text{nếu } n \ge 2 \end{cases}$$
- Hệ số dễ mới (làm tròn 2 chữ số thập phân, chặn dưới $1.30$):
  $$EF' = \max\Bigl(1.30,\;\; EF + \bigl(0.1 - (5 - q)\cdot(0.08 + (5 - q)\cdot 0.02)\bigr)\Bigr)$$
- Ngày ôn kế tiếp: $\text{next\_review\_date} = \text{NOW()} + I'\text{ ngày}$.
- Một thẻ được tính là **đến hạn (Due)** khi `next_review_date <= CURRENT_TIMESTAMP`.

### `BR-05`: Quy tắc Cấu trúc & Chấm điểm Trung tâm Luyện thi JLPT
1. **Hai chế độ luyện tập:**
   - **Luyện tập theo dạng bài (Skill Practice):** Học viên chọn riêng 1 trong 5 phân mục cho cấp độ đang chọn (`N5`–`N1`):
     1. **Từ vựng (文字・語彙 — Goi):** Đọc/viết từ, điền từ vào ngữ cảnh, tìm từ đồng nghĩa, cách dùng từ.
     2. **Chữ Hán (漢字 — Kanji):** Chọn cách đọc Hiragana của Kanji gạch chân; chọn Kanji đúng cho từ Hiragana.
     3. **Ngữ pháp (文法 — Bunpou):** Chọn mẫu ngữ pháp phù hợp; **Bài tập sắp xếp câu dấu sao (`★`)** với 4 vị trí `＿ ＿ ★ ＿` yêu cầu xác định mảnh ghép nằm ở vị trí `★`; Ngữ pháp trong đoạn văn (*Cloze passage*).
     4. **Đọc hiểu & Dịch song ngữ (読解 — Dokkai):** Đoạn văn ngắn, trung bình, dài và tìm kiếm thông tin; sau khi trả lời/nộp bài, học viên có thể bật chế độ **Song ngữ Nhật – Việt đối chiếu từng đoạn** kèm giải thích từ khóa dẫn chứng.
     5. **Nghe hiểu (聴解 — Choukai):** Phát âm thanh câu hỏi/hội thoại (từ file Audio chuẩn hoặc Web Speech API `ja-JP` dự phòng với điều khiển tốc độ `0.75x / 1.0x / 1.25x`), hiển thị **Script hội thoại + bản dịch tiếng Việt** sau khi hoàn thành.
   - **Thi thử Tổng hợp tính giờ (Full Timed Mock Exam):** Tổ hợp đầy đủ các phần theo cấu trúc đề JLPT từng cấp độ, có đồng hồ đếm ngược, tự động lưu nháp đáp án cục bộ/server và tự động nộp bài khi hết giờ (`remaining = 0`).
2. **Quy tắc chấm điểm chuẩn JLPT (thang 180 điểm) & xét Đạt/Chưa đạt:**

| Cấp độ | Cơ cấu phần thi (Điểm tối đa) | Điểm liệt tối thiểu mỗi phần | Tổng điểm Đạt (Pass) | Thời lượng chuẩn (Full Mock) |
| :--- | :--- | :--- | :---: | :---: |
| **N5** | Kiến thức ngôn ngữ + Đọc hiểu (120) · Nghe hiểu (60) | 38 / 120 · 19 / 60 | **≥ 80 / 180** | 90 phút (hoặc Mini Mock 25 phút) |
| **N4** | Kiến thức ngôn ngữ + Đọc hiểu (120) · Nghe hiểu (60) | 38 / 120 · 19 / 60 | **≥ 90 / 180** | 115 phút (hoặc Mini Mock 30 phút) |
| **N3** | Kiến thức ngôn ngữ (60) · Đọc hiểu (60) · Nghe hiểu (60) | 19 / 60 mỗi phần | **≥ 95 / 180** | 140 phút (hoặc Mini Mock 35 phút) |
| **N2** | Kiến thức ngôn ngữ + Đọc hiểu (120) · Nghe hiểu (60) *(hoặc tách 3 phần 60/60/60 khi luyện)* | 19 / 60 mỗi phần | **≥ 90 / 180** | 155 phút (hoặc Mini Mock 40 phút) |
| **N1** | Kiến thức ngôn ngữ + Đọc hiểu (120) · Nghe hiểu (60) *(hoặc tách 3 phần 60/60/60 khi luyện)* | 19 / 60 mỗi phần | **≥ 100 / 180** | 170 phút (hoặc Mini Mock 45 phút) |

3. **Ôn lại câu sai (Mistake Review):** Mọi câu trả lời sai trong mỗi lần thi được lưu chi tiết (ID câu hỏi, đáp án người dùng chọn, đáp án đúng, giải thích). Học viên có thể mở chế độ làm lại riêng các câu sai; khi làm đúng lại, trạng thái câu sai chuyển thành `resolved` và có thể chọn đẩy từ vựng/ngữ pháp liên quan sang hàng đợi SRS.

### `BR-06`: Quy tắc Nhập liệu Hàng loạt & Pipeline Phân tích AI/Tài liệu
1. Hỗ trợ 4 kênh nhập liệu nhanh vào kho học liệu (cho Admin vào kho chung, hoặc Học viên vào bộ cá nhân):
   - Tải tệp có cấu trúc: **Excel (`.xlsx`, `.xls`)**, **CSV (`.csv`)**, **JSON (`.json`)** theo mẫu cột chuẩn (có file template tải mẫu).
   - Dán văn bản thô (Paste text) theo định dạng tự do hoặc phân tách dấu `:` / `Tab`.
   - Tải tài liệu học thuật **PDF / DOCX / TXT** để trích xuất tự động Từ vựng, Ngữ pháp hoặc Câu hỏi trắc nghiệm.
   - Tải ảnh chụp trang sách/vở ghi để **OCR trích xuất từ vựng** bằng AI thị giác.
2. **Kiểm soát chất lượng & dự phòng:**
   - Tối đa `30.000` ký tự văn bản gửi vào mỗi yêu cầu AI (tài liệu dài hơn phải được chia khối/cắt gọn có thông báo rõ).
   - Mọi kết quả phân tích phải hiển thị ở màn hình **Xem trước & Chỉnh sửa (Preview & Edit)**, tự động phát hiện và đánh dấu bản ghi trùng lặp (theo `word + hiragana + jlpt_level` hoặc `kanji`), chỉ ghi vào CSDL sau khi người dùng xác nhận.
   - Khi toàn bộ chuỗi model Gemini gặp lỗi hoặc vượt quota, hệ thống tự động kích hoạt bộ phân tích **Heuristic cục bộ** (cho parse document) và thông báo minh bạch nguồn kết quả cho người dùng.

### `BR-07`: Quy tắc Lưu trữ Tệp Tài liệu Học tập & Trích xuất Liên kết
1. Mọi tệp tài liệu tải lên (`.pdf`, `.xlsx`, `.xls`, `.csv`, `.docx`, `.mp3`, `.wav`, `.png`, `.jpg`, `.webp`) phải được lưu trữ nhị phân thật trên **Server File Storage / Object Storage**, tuyệt đối không lưu Base64 trong `localStorage` hoặc làm phình cột bảng CSDL quan hệ.
2. Kiểm tra chặt chẽ phía server: dung lượng tối đa **25 MB** cho tài liệu học tập, **10 MB** cho ảnh OCR và **50 MB** cho tệp âm thanh Nghe hiểu (*Choukai*), kiểm tra phần mở rộng hợp lệ kết hợp **MIME type / Magic Bytes**, đổi tên lưu trữ vật lý sang UUID an toàn tránh path traversal.
3. Khi học viên tải xuống, server kiểm tra quyền truy cập theo gói thành viên (`BR-08`), trả luồng tệp gốc với header `Content-Disposition: attachment` chuẩn UTF-8 (`filename*`) và tăng nguyên tử `download_count` trong CSDL.
4. Tài liệu văn bản (PDF/DOCX/XLSX/TXT) hỗ trợ nút **"Trích xuất từ vựng"** kết nối trực tiếp vào pipeline phân tích (`BR-06`).

### `BR-08`: Quy tắc Bảo mật, Xác thực, Phân quyền RBAC & Gói Thành viên
1. **Phân quyền vai trò (RBAC):**
   - `guest`: Xem Landing Page, duyệt Guest Preview (chỉ đọc), đăng ký/đăng nhập, quên mật khẩu.
   - `user`: Toàn bộ tính năng học tập theo quyền lợi hạng gói (`standard` / `plus` / `pro`), quản lý hồ sơ cá nhân, đăng bài/bình luận diễn đàn, gửi báo cáo phản hồi.
   - `admin`: Toàn bộ quyền của `user` (hưởng hạn mức Pro) cộng thêm quản trị người dùng (đổi quyền/gói, khóa/mở khóa `active`/`banned`), CRUD kho học liệu hệ thống & kho tài liệu, duyệt/xử lý phản hồi, xem nhật ký bảo mật, bật/tắt chế độ bảo trì và xem nhật ký bảo trì.
2. **Ma trận quyền lợi theo Hạng gói thành viên (Membership Entitlements):**

| Tính năng / Giới hạn | `standard` (0đ) | `plus` (79.000đ/tháng) | `pro` (149.000đ/tháng) |
| :--- | :--- | :--- | :--- |
| Học Từ vựng, Kanji, Ngữ pháp & SRS | Trọn bộ **N5** | Trọn bộ **N5 – N3** | Trọn bộ **N5 – N1** |
| Trung tâm Luyện & Thi thử JLPT | Cấp độ **N5** | Cấp độ **N5 – N3** | Trọn bộ **N5 – N1** |
| Hỏi đáp AI Sensei Tutor | Tối đa **3 lượt / ngày** | Tối đa **20 lượt / ngày** | **Không giới hạn** *(fair-use)* |
| AI OCR & Phân tích tài liệu | Tối đa **2 lượt / ngày** | Tối đa **15 lượt / ngày** | **Không giới hạn** *(fair-use)* |
| Luyện phản xạ hội thoại Kaiwa 1-1 | Xem thử 1 bài N5 | Mở khóa bài N5 – N3 | **Toàn bộ N5 – N1 & AI phản hồi** |
| Kho Tài liệu Học tập (Tải xuống) | Tài liệu công khai N5 | Không giới hạn N5 – N3 | **Không giới hạn toàn bộ N5 – N1** |
| Thú cưng đồng hành (Companion Pet) | Cơ bản | Mở rộng quiz & trạng thái | **Đầy đủ chủ đề & phần thưởng** |

3. **Quy tắc mật khẩu, phiên & OTP:**
   - Mật khẩu tối thiểu 8 ký tự, khuyến nghị có chữ hoa, chữ thường, chữ số và ký tự đặc biệt; băm bằng `Argon2id` hoặc `bcrypt` (cost ≥ 12) ở backend.
   - Phiên đăng nhập sử dụng **JWT Access Token** (thời hạn 15–30 phút) và **Refresh Token** lưu ở cookie `HttpOnly; Secure; SameSite=Lax` (thời hạn 7–30 ngày, hỗ trợ xoay vòng và thu hồi khi đăng xuất/đổi mật khẩu/bị khóa).
   - **OTP Quên mật khẩu:** 6 chữ số ngẫu nhiên mật mã học sinh trên backend, lưu dạng băm trong bảng `otp_verifications` / Redis với thời hạn **5 phút**, tối đa **5 lần nhập sai** (quá 5 lần hủy OTP bắt buộc yêu cầu mã mới), thời gian chờ gửi lại **60 giây**, giới hạn tối đa **3 lần / 15 phút & 5 lần / giờ / email**. Hệ thống không tiết lộ email có tồn tại hay không ở thông điệp công khai (tránh Account Enumeration) hoặc xử lý chuẩn theo mức bảo mật quy định.

### `BR-09`: Quy tắc Gamification, Chuỗi học (Streak) & Companion Pet
1. Các hoạt động học tập cộng điểm kinh nghiệm (`XP`): Swipe nhớ từ (`+10 XP`), hoàn thành thẻ SRS (`+5` / `+15 XP`), hoàn thành bài viết Kanji (`+10 XP`), hoàn thành bài thi thử (`+30` đến `+100 XP` tùy điểm), hoàn thành hội thoại Kaiwa (`+15` đến `+20 XP`/lượt).
2. Cấp độ học viên (`level`) tự động tính theo tổng `XP` tích lũy (công thức tăng dần: $\text{XP cần cho cấp } L = 500 \times L$).
3. Chuỗi ngày học (`streak`) tăng `+1` khi học viên hoàn thành ít nhất 1 hoạt động học hợp lệ trong ngày mới nối tiếp ngày hôm trước (theo múi giờ `Asia/Ho_Chi_Minh`); bị đặt lại về `1` nếu gián đoạn quá 1 ngày lịch. Khi đạt mốc streak (`3, 7, 14, 30, 100` ngày) hoặc mốc từ vựng/Kanji, hệ thống tự động mở khóa huy hiệu (`Badge`) và gửi thông báo.

### `BR-10`: Quy tắc Cộng đồng, Kiểm duyệt & Vận hành Bảo trì
1. Nội dung bài viết, bình luận và phản hồi phải qua bước lọc/escape XSS trước khi lưu và hiển thị; tác giả hoặc Admin mới có quyền chỉnh sửa/xóa bài viết của mình.
2. Khi Admin kích hoạt **Chế độ Bảo trì (`maintenance_mode = true`)**: mọi yêu cầu từ `guest` và `user` tới các API nghiệp vụ trả mã HTTP `503 Service Unavailable` kèm thông báo bảo trì; chỉ tài khoản `admin` được phép đăng nhập và vận hành hệ thống.
3. Mọi sự kiện bất thường (đăng nhập sai liên tiếp vượt ngưỡng, cố gắng vượt quyền 403, probe SQLi/XSS, thay đổi trạng thái bảo trì, khóa người dùng) đều được ghi hợp nhất vào bảng `system_audit_logs` (phân loại `log_category`: `security` / `maintenance` / `admin_action`) với địa chỉ IP, thời điểm và chi tiết.

---

## 3. Đặc tả yêu cầu chức năng (Functional Requirements)

Mức độ ưu tiên theo phương pháp **MoSCoW**: **Must** (Bắt buộc cho bản phát hành chuẩn), **Should** (Quan trọng, nên có sớm), **Could** (Mở rộng nâng cao trải nghiệm). Trạng thái hiện tại gồm: **Đã có**, **Nâng cấp**, **Mới**.

### 3.1. Phân hệ 1 — Trang đích Khách vãng lai & Trải nghiệm dùng thử (Guest Landing & Preview)

| Mã FR | Tên yêu cầu | Ưu tiên | Mô tả chi tiết (Input / Xử lý / Output) | Tiêu chí kiểm chứng (Verification Criteria) | Trạng thái |
| :--- | :--- | :---: | :--- | :--- | :---: |
| **FR-01** | Hiển thị Trang đích Khách vãng lai ShiroKoto | **Must** | Cung cấp trang đích 5 phần: Hero Slider 3 cảnh tự động chuyển (9 giây), Thanh điều hướng chọn nhanh cấp độ, Lộ trình JLPT N5–N1, 4 trụ cột trải nghiệm, Giới thiệu Kho tài liệu & Cộng đồng, CTA đăng ký/đăng nhập. | Khách truy cập URL gốc thấy `GuestLandingView` đúng nhận diện ShiroKoto (Midnight Navy + Lime); ảnh hiển thị sắc nét, không vỡ bố cục trên desktop/tablet/mobile. | Đã có |
| **FR-02** | Trải nghiệm dùng thử (Guest Preview Mode) | **Must** | Cho phép khách bấm *"Xem trải nghiệm"* hoặc chọn 1 cấp độ/tab trên Landing Page để vào không gian Oasis Light ở chế độ xem trước. Hiển thị banner nhắc đăng nhập để lưu tiến độ; chặn thao tác ghi bằng cách mở `AuthModal`. | Chọn cấp độ bất kỳ từ Landing mở đúng tab & cấp độ tương ứng; bấm hành động yêu cầu lưu dữ liệu bật `AuthModal` ở tab Đăng nhập/Đăng ký. | Nâng cấp |
| **FR-03** | Điều hướng chọn nhanh khóa học từ Landing | **Should** | Nút tìm kiếm/chọn nhanh trên thanh điều hướng Landing mở thanh chọn trực tiếp 5 cấp độ JLPT `N5`–`N1` để vào ngay lộ trình tương ứng. | Nhấn biểu tượng tìm kiếm hiển thị đủ 5 nút `N5`–`N1`; bấm từng nút đưa thẳng vào Workspace với `activeJlptLevel` tương ứng. | Đã có |

### 3.2. Phân hệ 2 — Xác thực, Quản lý Tài khoản & Phân quyền (Auth, Profile & RBAC)

| Mã FR | Tên yêu cầu | Ưu tiên | Mô tả chi tiết (Input / Xử lý / Output) | Tiêu chí kiểm chứng (Verification Criteria) | Trạng thái |
| :--- | :--- | :---: | :--- | :--- | :---: |
| **FR-04** | Đăng ký tài khoản học viên phía Server | **Must** | **Input:** `username`, `displayName`, `email`, `password`, `confirmPassword`, `targetLevel` (`N5`–`N1`), mã xác thực chống spam (server-verified CAPTCHA/challenge). **Xử lý:** Kiểm tra trùng `username`/`email`, kiểm tra độ mạnh mật khẩu, hash mật khẩu (`Argon2id`/`bcrypt`), tạo user với `role = user`, `membership = standard`, `status = active`. **Output:** Cấp JWT Access + Refresh Cookie & hồ sơ user. | Đăng ký hợp lệ tạo bản ghi mới trong CSDL với mật khẩu đã hash (không plaintext); trùng email/username trả HTTP `409`; mật khẩu yếu trả HTTP `400`. | Nâng cấp |
| **FR-05** | Đăng nhập, Quản lý phiên & Đăng xuất | **Must** | **Input:** `username` hoặc `email` và `password`. **Xử lý:** Xác minh hash mật khẩu trên server, kiểm tra `status !== banned`, phát hành Access Token + `HttpOnly` Refresh Cookie, hỗ trợ `POST /api/auth/refresh` và `POST /api/auth/logout` thu hồi token. | Đăng nhập đúng cấp phiên hợp lệ và giữ đăng nhập sau F5; tài khoản `banned` nhận HTTP `403`; đăng xuất vô hiệu hóa Refresh Token trong CSDL. | Nâng cấp |
| **FR-06** | Khôi phục mật khẩu bằng OTP bảo mật qua Email | **Must** | Quy trình 3 bước trên `AuthModal`: (1) Nhập email → Server sinh OTP 6 số (CSPRNG), lưu hash kèm TTL 5 phút, gửi mail HTML thương hiệu ShiroKoto qua SMTP (fallback Ethereal ở Dev); (2) Nhập 6 ô OTP (hỗ trợ dán chuỗi 6 số) → Server xác minh, giới hạn tối đa 5 lần sai & cooldown gửi lại 60 giây → cấp `resetToken` dùng 1 lần; (3) Đặt mật khẩu mới → Hash mật khẩu mới và thu hồi toàn bộ phiên cũ. | OTP không bao giờ được sinh hay trả về trong payload API phía client; nhập quá 5 lần sai hoặc quá 5 phút bị từ chối HTTP `400`/`410`; đặt lại thành công đăng nhập được bằng mật khẩu mới. | Nâng cấp |
| **FR-07** | Quản lý hồ sơ cá nhân & Mục tiêu học tập | **Should** | Cho phép học viên cập nhật tên hiển thị, ảnh đại diện, cấp độ JLPT mục tiêu, mục tiêu học hàng ngày (số từ/phút), và đổi mật khẩu (yêu cầu nhập mật khẩu hiện tại). | Thay đổi được lưu bền vững vào CSDL và đồng bộ ngay trên header/dashboard; đổi mật khẩu sai mật khẩu cũ trả HTTP `401`. | Mới |
| **FR-08** | Kiểm soát truy cập RBAC & Hạn mức gói cước | **Must** | Middleware backend xác thực JWT, kiểm tra `role` (`user`/`admin`) và kiểm tra quyền lợi gói (`standard`/`plus`/`pro`) cho các tài nguyên giới hạn (cấp độ N4–N1, lượt AI Sensei/OCR, Kaiwa, tải tài liệu). | User thường gọi API `/api/admin/*` nhận HTTP `403`; tài khoản `standard` gọi thi thử N3 hoặc vượt quá 3 lượt AI/ngày nhận HTTP `403`/`429` kèm mã gợi ý nâng cấp gói. | Mới |

### 3.3. Phân hệ 3 — Không gian Tổng quan & Đồng bộ Cấp độ N5–N1 (Dashboard & Global Level Sync)

| Mã FR | Tên yêu cầu | Ưu tiên | Mô tả chi tiết (Input / Xử lý / Output) | Tiêu chí kiểm chứng (Verification Criteria) | Trạng thái |
| :--- | :--- | :---: | :--- | :--- | :---: |
| **FR-09** | Bộ chuyển đổi cấp độ JLPT toàn cục (`N5`–`N1`) | **Must** | Thanh chọn cấp độ cố định trên khung điều hướng chính; khi đổi cấp độ, phát sự kiện/state toàn cục đồng bộ ngay lập tức tất cả phân hệ theo `BR-02` và lưu tùy chọn về hồ sơ người dùng. | Đổi từ `N5` sang `N3` trên Header → Dashboard, Từ vựng, Kanji, Ngữ pháp, Thi thử, Kaiwa và Tài liệu lập tức cập nhật dữ liệu `N3` mà không cần tải lại trang. | Nâng cấp |
| **FR-10** | Bảng điều khiển Tổng quan tiến độ (Learning Dashboard) | **Must** | Hiển thị tổng quan cá nhân hóa theo cấp độ đang chọn: tiến độ hoàn thành Từ vựng / Kanji / Ngữ pháp (%), số thẻ SRS đến hạn hôm nay, điểm XP, cấp độ cá nhân, chuỗi ngày học (Streak), biểu đồ lịch sử học 7/30 ngày, và lối tắt vào phiên học tiếp theo. | Dữ liệu Dashboard tính trực tiếp từ bản ghi tiến độ trong CSDL; sau khi hoàn thành 1 thẻ SRS hoặc 1 từ Swipe, chỉ số trên Dashboard cập nhật chính xác. | Nâng cấp |
| **FR-11** | Hệ thống Gamification, Huy hiệu & Companion Pet | **Could** | Tự động cộng XP, lên cấp, cập nhật Streak hàng ngày, mở khóa Huy hiệu (Badges) theo mốc thành tích, gửi thông báo nhắc duy trì Streak (`/api/notifications/streak`), và hiển thị thú cưng đồng hành (*Companion Pet*) kèm mini-quiz phù hợp cấp độ. | Hoàn thành hoạt động học cập nhật XP & lịch sử ngày; đạt mốc mở khóa đúng Badge tương ứng; endpoint thông báo streak hoạt động không trả lỗi `404`. | Nâng cấp |

### 3.4. Phân hệ 4 — Trung tâm Từ vựng, Swipe Flashcard & Nhập liệu nhanh (Vocabulary Hub)

| Mã FR | Tên yêu cầu | Ưu tiên | Mô tả chi tiết (Input / Xử lý / Output) | Tiêu chí kiểm chứng (Verification Criteria) | Trạng thái |
| :--- | :--- | :---: | :--- | :--- | :---: |
| **FR-12** | Danh sách Từ vựng, Tìm kiếm & Lọc đa chiều | **Must** | Hiển thị kho từ vựng theo cấp độ JLPT đang chọn, phân chia theo bài học (Lesson), lọc theo trạng thái (`Tất cả`, `Chưa học`, `Cần ôn`, `Đã thuộc`), lọc theo tag từ loại/chủ đề, tìm kiếm tức thì theo Kanji, Hiragana, nghĩa Việt hoặc nghĩa Anh, có phân trang server-side. | Truy vấn tìm kiếm tiếng Nhật (Kanji/Hiragana) và tiếng Việt trả kết quả chính xác trong < 250ms; hỗ trợ phân trang mượt khi kho vượt 10.000 từ. | Nâng cấp |
| **FR-13** | Học từ vựng bằng Thẻ Kéo Thả (Swipe Flashcard Deck) | **Must** | Cung cấp bộ thẻ tương tác hỗ trợ lật mặt trước/sau, phát âm `ja-JP` (TTS/Audio), kéo giữ sang phải (`Đã thuộc`), kéo giữ sang trái (`Chưa thuộc` → tự động đẩy vào hàng đợi **SM-2 SRS** theo `BR-03`), nút Hoàn tác (Undo), và hỗ trợ phím tắt bàn phím (`Space`, `←`, `→`, `Z`). | Kéo thẻ sang phải đánh dấu `mastered` trong CSDL; kéo sang trái đánh dấu `needs_review` và kiểm tra ngay trong tab SRS thấy thẻ xuất hiện ở danh sách đến hạn. | Mới |
| **FR-14** | Nhập Từ vựng hàng loạt từ Excel / CSV / JSON / Paste | **Must** | Hỗ trợ tải tệp `.xlsx`, `.xls`, `.csv`, `.json` hoặc dán danh sách văn bản theo mẫu; tự động phân tích ánh xạ cột (`word`, `hiragana`, `meaning_vi`, `meaning_en`, `example_sentence`, `jlpt_level`, `lesson`, `tags`), tải file mẫu (template), kiểm tra trùng lặp, xem trước & chỉnh sửa trước khi nhập hàng loạt vào CSDL. | Import file Excel 200 từ hoàn tất trong < 3 giây; từ trùng lặp được cảnh báo rõ; toàn bộ từ hợp lệ hiển thị ngay trong kho từ vựng sau khi xác nhận. | Nâng cấp |
| **FR-15** | Xuất & In Phiếu học Từ vựng (Printable Study Sheet) | **Should** | Cho phép học viên tùy chọn hiển thị/ẩn Hiragana, nghĩa, câu ví dụ, đường cắt flashcard, lọc chỉ từ đã học/chưa thuộc, đặt tiêu đề tài liệu và in/xuất PDF trực tiếp từ trình duyệt. | Bản xem trước in hiển thị sạch sẽ theo đúng các tùy chọn bật/tắt, không bị cắt chữ tiếng Nhật qua ranh giới trang. | Đã có |
| **FR-16** | Chi tiết từ vựng nâng cao & Phát âm chuẩn | **Should** | Hiển thị đầy đủ từ đồng nghĩa (`synonyms`), trái nghĩa (`antonyms`), câu ví dụ có phiên âm Hiragana và bản dịch Việt–Anh, ghi chú cá nhân (`notes`), và nút phát âm riêng cho cả từ đơn lẫn câu ví dụ. | Nhấn nút loa phát đúng âm tiếng Nhật cho cả từ và câu ví dụ; chỉnh sửa ghi chú cá nhân lưu bền vững theo user. | Nâng cấp |

### 3.5. Phân hệ 5 — Thư viện Kanji, Bộ thủ & Bảng tập viết (Kanji Library & Writing Pad)

| Mã FR | Tên yêu cầu | Ưu tiên | Mô tả chi tiết (Input / Xử lý / Output) | Tiêu chí kiểm chứng (Verification Criteria) | Trạng thái |
| :--- | :--- | :---: | :--- | :--- | :---: |
| **FR-17** | Thư viện Kanji toàn diện N5–N1 & Tra cứu theo Bộ thủ | **Must** | Cung cấp danh mục chữ Hán phân theo cấp độ JLPT `N5`–`N1` (hướng tới đủ ~2.136 Joyo Kanji), hiển thị âm **Onyomi**, **Kunyomi**, nghĩa Hán Việt / Việt / Anh, số nét, bộ thủ (`radicals`), từ ghép ví dụ thực tế; hỗ trợ tìm theo chữ Kanji, âm đọc, nghĩa, số nét và lọc theo bộ thủ. | Tìm theo bộ thủ hoặc số nét trả đúng tập Kanji tương ứng; chuyển cấp độ toàn cục cập nhật danh sách Kanji chuẩn xác. | Nâng cấp |
| **FR-18** | Mô phỏng thứ tự nét viết SVG & Bảng tập viết Canvas | **Must** | Hiển thị hoạt ảnh thứ tự từng nét viết (`strokes_path` SVG) với nút phát/tạm dừng/từng bước; cung cấp bảng tập viết HTML5 Canvas (hỗ trợ chuột, cảm ứng, bút stylus), lưới căn 4 ô (十字), bật/tắt chữ mờ mẫu, hoàn tác nét/xóa bảng và xử lý `ResizeObserver` chuẩn để không lệch tọa độ trên thiết bị di động. | Vẽ nét trên mobile và desktop khớp chính xác vị trí con trỏ (độ lệch = 0px — khắc phục lỗi `fb_2` trong mã nguồn hiện tại); hoạt ảnh nét chạy đúng thứ tự. | Nâng cấp |
| **FR-19** | Đánh dấu tiến độ Kanji & Đẩy Kanji vào SM-2 SRS | **Should** | Học viên đánh dấu Kanji đã thuộc hoặc đưa trực tiếp chữ Kanji (kèm âm On/Kun và nghĩa) vào hàng đợi ôn tập SM-2 SRS; hỗ trợ nhập hàng loạt Kanji qua JSON/Excel cho Admin. | Nhấn nút "Thêm vào SRS" tạo bản ghi `item_type = 'kanji'` trong bảng SRS và cập nhật thống kê `kanjiLearned`. | Nâng cấp |

### 3.6. Phân hệ 6 — Trung tâm Ngữ pháp (Grammar Hub)

| Mã FR | Tên yêu cầu | Ưu tiên | Mô tả chi tiết (Input / Xử lý / Output) | Tiêu chí kiểm chứng (Verification Criteria) | Trạng thái |
| :--- | :--- | :---: | :--- | :--- | :---: |
| **FR-20** | Kho Ngữ pháp chuẩn JLPT N5–N1 có Ví dụ & So sánh | **Must** | Hiển thị danh sách mẫu ngữ pháp theo cấp độ JLPT và bài học: cấu trúc (`grammar_pattern`), cách kết hợp (`usage`), giải thích sắc thái tiếng Việt, danh sách câu ví dụ kèm phiên âm Hiragana & bản dịch Việt–Anh, phát âm câu ví dụ, và bảng **So sánh phân biệt mẫu ngữ pháp dễ nhầm (`comparisons`)**. | Mở bất kỳ mẫu ngữ pháp nào hiển thị đủ cấu trúc, giải thích, ví dụ song ngữ và phần phân biệt mẫu tương đồng (nếu có); tìm kiếm theo mẫu câu hoặc nghĩa hoạt động nhanh. | Nâng cấp |
| **FR-21** | Đánh dấu đã học, Lưu dấu trang & Đưa vào ôn tập | **Should** | Cho phép học viên đánh dấu mẫu ngữ pháp đã nắm vững (`learned`), lưu dấu trang (`bookmark`) để tra nhanh, và thêm vào hàng đợi ôn tập SRS hoặc luyện bài tập ngữ pháp liên quan. | Trạng thái `learned` và `bookmark` được lưu trong CSDL theo từng user và giữ nguyên giữa các phiên đăng nhập. | Nâng cấp |

### 3.7. Phân hệ 7 — Hệ thống Ôn tập Lặp lại Ngắt quãng SM-2 & Quick Review (SRS Engine)

| Mã FR | Tên yêu cầu | Ưu tiên | Mô tả chi tiết (Input / Xử lý / Output) | Tiêu chí kiểm chứng (Verification Criteria) | Trạng thái |
| :--- | :--- | :---: | :--- | :--- | :---: |
| **FR-22** | Hàng đợi Ôn tập SM-2 SRS & Đánh giá 4 mức độ | **Must** | Truy vấn danh sách thẻ đến hạn (`next_review_date <= NOW()`) của người dùng (lọc được theo loại `vocab`/`kanji`/`grammar`/`custom` và cấp độ JLPT). Hiển thị thẻ lật 2 mặt, phát âm tự động tùy chọn, và 4 nút đánh giá (`Again`, `Hard`, `Good`, `Easy`) kèm dự báo số ngày ôn tiếp theo; cập nhật tham số `interval`, `repetition`, `efactor`, `next_review_date` theo đúng công thức `BR-04` trên server. | Kiểm thử đơn vị và tích hợp chứng minh công thức SM-2 tính đúng `interval` (1 → 6 → `ceil(I*EF)`), `efactor >= 1.30`, lưu bền vững trong CSDL và trừ khỏi danh sách đến hạn ngay sau đánh giá (trừ mức `Again`). | Nâng cấp |
| **FR-23** | Tạo thẻ SRS tùy chỉnh & Dự báo lịch ôn tập | **Should** | Cho phép học viên tự tạo/sửa/xóa thẻ ôn tập cá nhân (`custom`) và xem biểu đồ dự báo số lượng thẻ sẽ đến hạn trong 7 ngày tới cùng tỷ lệ ghi nhớ (Retention Rate). | Tạo thẻ tùy chỉnh mới xuất hiện ngay trong hàng đợi ôn; biểu đồ 7 ngày khớp chính xác với ngày `next_review_date` trong CSDL. | Mới |
| **FR-24** | Chế độ Ôn nhanh linh hoạt (Quick Review Modal) | **Should** | Cho phép cấu hình phiên ôn nhanh theo Cấp độ (`N5`–`N1`), Bài học, Nguồn từ (`Tất cả` / `Hệ thống` / `Từ AI quét`), số lượng từ (`5 / 10 / 20 / 30`), tự động phát âm khi lật, tổng kết tỷ lệ thuộc/cần ôn và tùy chọn đẩy các từ "Cần ôn" vào hàng đợi SM-2. | Cấu hình bộ lọc và chạy hết phiên ôn hiển thị bảng tổng kết đúng số từ đã thuộc/cần ôn, cộng XP và đồng bộ các từ cần ôn vào SRS nếu chọn. | Nâng cấp |

### 3.8. Phân hệ 8 — Trung tâm Ôn luyện & Thi thử JLPT toàn diện (JLPT Practice & Mock Exam Center)

| Mã FR | Tên yêu cầu | Ưu tiên | Mô tả chi tiết (Input / Xử lý / Output) | Tiêu chí kiểm chứng (Verification Criteria) | Trạng thái |
| :--- | :--- | :---: | :--- | :--- | :---: |
| **FR-25** | Luyện tập chuyên sâu Từ vựng (Goi) & Chữ Hán (Kanji) | **Must** | Cung cấp bộ bài luyện riêng theo đúng dạng bài JLPT (Mondai đọc Kanji, chọn Kanji, từ vựng theo ngữ cảnh, đồng nghĩa, cách dùng từ) cho đủ 5 cấp độ `N5`–`N1`, có giải thích chi tiết từng phương án đúng/nhiễu bằng tiếng Việt. | Học viên chọn cấp độ và dạng bài Goi/Kanji làm được bài tập có 4 đáp án, xem chấm điểm tức thì hoặc sau khi nộp kèm giải thích rõ ràng. | Mới |
| **FR-26** | Luyện tập Ngữ pháp JLPT bao gồm Sắp xếp câu dấu sao (`★`) | **Must** | Hỗ trợ 3 dạng bài ngữ pháp chuẩn: (1) Điền ngữ pháp vào chỗ trống, (2) **Sắp xếp 4 mảnh ghép vào 4 ô `＿ ＿ ★ ＿` để chọn mảnh nằm tại vị trí `★`** (giao diện tương tác trực quan bấm xếp thứ tự hoặc chọn trực tiếp đáp án `★`), (3) Điền ngữ pháp trong đoạn văn. | Dạng bài dấu sao `★` hiển thị rõ 4 vị trí và dấu sao; sau khi nộp hiển thị câu hoàn chỉnh đúng trật tự kèm dịch nghĩa và phân tích ngữ pháp. | Mới |
| **FR-27** | Luyện tập Đọc hiểu & Dịch song ngữ (Dokkai) | **Must** | Hiển thị bố cục 2 cột (Đoạn văn tiếng Nhật có đánh số đoạn + tùy chọn bật/tắt Furigana ở chế độ luyện tập bên trái; Câu hỏi trắc nghiệm bên phải). Sau khi nộp bài, mở chế độ **Đối chiếu Dịch song ngữ Nhật – Việt từng câu/đoạn** và đánh dấu nổi bật câu dẫn chứng đáp án. | Làm bài đọc hiểu không bị lộ bản dịch trước khi nộp; sau khi nộp bật/tắt bản dịch song ngữ hoạt động mượt và tô sáng đúng đoạn chứa dẫn chứng. | Mới |
| **FR-28** | Luyện tập Nghe hiểu (Choukai) | **Must** | Cung cấp trình phát âm thanh chuẩn cho câu hỏi nghe hiểu (hỗ trợ tệp Audio lưu trên server/CDN, fallback Web Speech API `ja-JP` nếu bài luyện chưa có audio thu âm), điều khiển phát/tạm dừng, thanh tua, tốc độ (`0.75x`, `1.0x`, `1.25x`). Sau khi nộp bài hiển thị **Script tiếng Nhật + Bản dịch tiếng Việt** để đối chiếu. | Trình phát audio chạy ổn định; script bị ẩn trong lúc thi và chỉ mở khóa sau khi nộp bài. | Mới |
| **FR-29** | Thi thử Tổng hợp tính giờ (Full Timed Mock), Lịch sử & Ôn câu sai | **Must** | Tổ hợp đề thi thử đầy đủ các kỹ năng cho `N5`–`N1` với đồng hồ đếm ngược, bản đồ điều hướng câu hỏi (đã làm / chưa làm / gắn cờ), tự động lưu nháp tránh mất bài khi rớt mạng, tự động nộp khi hết giờ, chấm điểm theo `BR-05` (tổng điểm 180, điểm từng phần, trạng thái Đạt/Chưa đạt), lưu lịch sử thi vào CSDL và cung cấp chế độ **Ôn lại riêng các câu sai (Mistake Review)** có thể đánh dấu khắc phục (`resolved`). | Hết giờ tự động nộp bài chính xác; lịch sử thi lưu trên server hiển thị xuyên thiết bị; chế độ Ôn câu sai chỉ nạp các câu đã làm sai của lần thi đó và cập nhật trạng thái khi học viên làm đúng lại. | Nâng cấp |

### 3.9. Phân hệ 9 — Trợ lý AI Sensei, OCR, Phân tích Tài liệu & Luyện Phản xạ Kaiwa

| Mã FR | Tên yêu cầu | Ưu tiên | Mô tả chi tiết (Input / Xử lý / Output) | Tiêu chí kiểm chứng (Verification Criteria) | Trạng thái |
| :--- | :--- | :---: | :--- | :--- | :---: |
| **FR-30** | Trợ lý học tập AI Sensei Tutor (Hội thoại có ngữ cảnh) | **Must** | Cho phép học viên hỏi đáp ngữ pháp, phân tích Kanji, dịch và sửa câu tiếng Nhật theo ngữ cảnh tự nhiên bằng tiếng Việt (Markdown rõ ràng). Hỗ trợ nhiều phiên hội thoại lưu trong CSDL, truyền lịch sử ngữ cảnh tới Gemini API với cơ chế tự động fallback đa model và kiểm soát hạn mức lượt hỏi theo gói (`BR-08`). | Gửi câu hỏi nhận phản hồi Markdown tiếng Việt đúng trọng tâm; lịch sử chat được giữ lại sau khi tải lại trang; tài khoản `standard` bị chặn đúng ở lượt thứ 4 trong ngày. | Nâng cấp |
| **FR-31** | Quét ảnh OCR & Phân tích Từ vựng thông minh | **Should** | Cho phép tải lên/kéo thả ảnh tài liệu học tập (`.png`, `.jpg`, `.webp` ≤ 10MB); backend gọi Gemini Vision với JSON Schema chuẩn để trích xuất mảng từ vựng đầy đủ (`word`, `hiragana`, `meaning_vi`, `meaning_en`, `example_sentence`, `example_sentence_reading`, `jlpt_level`, `tags`), cho xem trước và nhập vào kho từ vựng/SRS. | Tải ảnh danh sách từ vựng tiếng Nhật trả về JSON hợp lệ theo schema; người dùng có thể chỉnh sửa và lưu trực tiếp vào bộ từ vựng. | Nâng cấp |
| **FR-32** | Bộ phân tích Tài liệu học thuật (Document Parser: PDF/DOCX/XLSX/TXT) | **Should** | Nhận tệp `.pdf`, `.docx`, `.xlsx`, `.xls`, `.txt` hoặc văn bản dán trực tiếp, chọn đích trích xuất (`vocab`, `grammar`, `quiz`) và cấp độ JLPT mặc định. Backend trích xuất văn bản (`pdf-parse` + heuristics fallback, `mammoth`, `xlsx`), gọi Gemini JSON Schema (kèm fallback Heuristic cục bộ theo `BR-06`) và trả danh sách chuẩn hóa để xem trước & nhập vào hệ thống. | Upload file PDF/DOCX/XLSX hợp lệ trả về đúng danh sách đối tượng theo loại đích; khi giả lập ngắt kết nối Gemini, bộ Heuristic cục bộ vẫn hoạt động không làm sập server (HTTP `200`). | Nâng cấp |
| **FR-33** | Luyện phản xạ Hội thoại Kaiwa theo tình huống | **Should** | Cung cấp thư viện kịch bản hội thoại thực tế phân theo cấp độ `N5`–`N1` gắn với điểm ngữ pháp trọng tâm: phát âm lời nhân vật (`ja-JP`), ẩn/hiện Furigana & bản dịch, chọn hoặc nhập/nói câu phản hồi theo sắc thái (`Lịch sự`, `Thân mật`, `Trang trọng`), chấm điểm/phản hồi từ AI (gói Pro) và cộng XP hoàn thành bài. | Hội thoại đồng bộ theo cấp độ `N5`–`N1`; người dùng hoàn thành các lượt thoại được lưu tiến độ vào CSDL và cộng XP tương ứng. | Nâng cấp |

### 3.10. Phân hệ 10 — Kho Tài liệu Học tập, Cộng đồng, Gói Premium & Quản trị Hệ thống

| Mã FR | Tên yêu cầu | Ưu tiên | Mô tả chi tiết (Input / Xử lý / Output) | Tiêu chí kiểm chứng (Verification Criteria) | Trạng thái |
| :--- | :--- | :---: | :--- | :--- | :---: |
| **FR-34** | Kho Tài liệu Học tập: Upload / Download nhị phân thật & Xem trước | **Must** | Admin tải lên tệp nhị phân thật (`.pdf`, `.xlsx`, `.docx`, ảnh ≤ 25MB; tệp âm thanh Choukai `.mp3`/`.wav` ≤ 50MB) lưu qua Server Storage / Object Storage cùng metadata (`title`, `jlpt_level`, `category`, `description`) trong CSDL; hỗ trợ sửa/xóa, tìm kiếm, lọc cấp độ/chuyên mục, xem trước tài liệu, tải xuống tệp gốc thật (không dùng Base64 `localStorage`) và đếm lượt tải chính xác trên server. | Upload file 8MB thành công và tải lại được tệp gốc khớp 100% checksum SHA-256 trên trình duyệt/thiết bị khác; vượt quá giới hạn dung lượng (25MB tài liệu / 50MB audio) hoặc sai định dạng bị server từ chối HTTP `400`/`413`. | Nâng cấp |
| **FR-35** | Trích xuất Từ vựng trực tiếp từ Tài liệu trong Kho | **Should** | Cho phép học viên (hoặc Admin) nhấn nút **"Trích xuất từ vựng"** ngay trên một tài liệu PDF/DOCX/XLSX/TXT trong kho để backend đọc tệp lưu trữ trên server, chạy pipeline `FR-32` và nạp từ vựng vào bộ học/SRS. | Nhấn trích xuất trên tài liệu PDF/XLSX đã upload trả về danh sách từ vựng xem trước mà không cần tải xuống rồi tải lên lại. | Mới |
| **FR-36** | Diễn đàn Cộng đồng Học viên & Thông báo tương tác | **Should** | Cho phép học viên đã đăng nhập tạo bài viết (tiêu đề, nội dung, tags), tìm kiếm/lọc theo tag, thích/bỏ thích bài viết (`like` không trùng lặp theo user), bình luận, xóa/sửa bài của chính mình và gửi thông báo khi có bình luận mới (`/api/notifications/comment`). | Tạo bài, thích và bình luận lưu bền vững trong CSDL; một user không thể spam tăng nhiều lượt like trên cùng 1 bài; nội dung chứa `<script>` bị vô hiệu hóa hoàn toàn. | Nâng cấp |
| **FR-37** | Quản lý Gói thành viên Premium & Yêu cầu nâng cấp | **Should** | Hiển thị bảng so sánh 3 gói (`Standard` 0đ, `Plus` 79.000đ/tháng, `Pro` 149.000đ/tháng), trạng thái gói hiện tại, ngày hết hạn, luồng tạo đơn nâng cấp/gia hạn (kèm mã giao dịch tham chiếu & xác nhận kích hoạt bởi Admin hoặc webhook thanh toán), lịch sử giao dịch và hủy/hạ gói về Standard. | Mọi nâng cấp/hạ gói đều tạo bản ghi giao dịch (`subscription_transactions`) trong CSDL; quyền truy cập cấp độ & hạn mức AI cập nhật ngay lập tức khi gói có hiệu lực. | Nâng cấp |
| **FR-38** | Bảng Quản trị Người dùng & Phân quyền (Admin User Management) | **Must** | Cung cấp giao diện cho `admin` tìm kiếm, lọc danh sách người dùng theo vai trò/gói/trạng thái; chỉnh sửa vai trò (`user`/`admin`), hạng gói (`standard`/`plus`/`pro`), khóa hoặc mở khóa tài khoản (`active`/`banned`) có ghi nhận nhật ký hành động. | Admin khóa 1 tài khoản → người dùng đó bị thu hồi phiên và không thể gọi API tiếp; không cho phép Admin tự khóa chính tài khoản đang đăng nhập cuối cùng. | Nâng cấp |
| **FR-39** | Quản trị Phản hồi, Báo lỗi & Đóng góp học liệu | **Should** | Cho phép học viên gửi phản hồi thuộc 4 loại (`feedback`, `bug`, `contribution`, `security_question`); Admin xem danh sách, lọc theo loại/trạng thái, cập nhật tiến độ xử lý (`received` → `in_progress` → `done`) và phản hồi lại người gửi. | Học viên gửi báo lỗi tạo bản ghi trong CSDL; Admin đổi trạng thái lưu bền vững và hiển thị chính xác. | Nâng cấp |
| **FR-40** | Giám sát Nhật ký Bảo mật, Chế độ Bảo trì & Trạng thái Hệ thống | **Must** | Cung cấp bảng điều khiển Admin xem trạng thái kết nối DBMS, số lượng bản ghi các bảng cốt lõi, nhật ký sự kiện bảo mật (`info`/`warning`/`critical`, đánh dấu đã đọc), công tắc bật/tắt **Chế độ Bảo trì (`maintenance_mode`)** và lịch sử bảo trì lưu hợp nhất trong `system_audit_logs` (`log_category`: `security` / `maintenance` / `admin_action`). | Bật `maintenance_mode` khiến mọi request từ `user`/`guest` nhận HTTP `503` kèm thông báo bảo trì, trong khi `admin` vẫn thao tác và tắt bảo trì bình thường; hành động được ghi vào `system_audit_logs` (`log_category = 'maintenance'`). | Nâng cấp |

---

## 4. Đặc tả yêu cầu phi chức năng (Non-Functional Requirements)

Các yêu cầu phi chức năng được định lượng hóa theo chuẩn **ISO/IEC 25010** để làm tiêu chuẩn nghiệm thu kiến trúc và kiểm thử hệ thống.

### 4.1. Hiệu năng & Thời gian phản hồi (Performance)

| Mã NFR | Tên yêu cầu | Chỉ tiêu định lượng & Ràng buộc kiểm chứng |
| :--- | :--- | :--- |
| **NFR-01** | Thời gian phản hồi API chuẩn (CRUD & Tra cứu) | **P95 ≤ 250 ms**, **P99 ≤ 500 ms** cho các API REST đọc/ghi CSDL chuẩn (Từ vựng, Kanji, Ngữ pháp, SRS, Nộp bài thi, Diễn đàn) dưới tải 200 người dùng đồng thời. |
| **NFR-02** | Hiệu năng tải giao diện & Tương tác Swipe/Canvas | First Contentful Paint (**FCP**) **≤ 1.5 giây**, Largest Contentful Paint (**LCP**) **≤ 2.5 giây** trên kết nối 4G chuẩn; thao tác kéo thẻ Swipe Flashcard và vẽ nét Kanji trên Canvas duy trì ổn định **60 FPS** (frame drop < 5%). |
| **NFR-03** | Xử lý bất đồng bộ tác vụ nặng (AI / OCR / Parser) | Các endpoint AI (`/api/ai/*`) trả phản hồi trong **≤ 15 giây** (P95) với trạng thái tiến trình rõ ràng trên UI; timeout cứng phía server **≤ 45 giây** có hủy tài nguyên sạch, không chặn event loop Node.js cho các yêu cầu khác. |

### 4.2. Bảo mật & Tuân thủ OWASP Top 10 (Security)

| Mã NFR | Tên yêu cầu | Chỉ tiêu định lượng & Ràng buộc kiểm chứng |
| :--- | :--- | :--- |
| **NFR-04** | Bảo mật Mật khẩu & Phiên đăng nhập | 100% mật khẩu băm bằng **`Argon2id`** (hoặc `bcrypt` với `saltRounds ≥ 12`); Access Token JWT ký bằng bí mật tối thiểu 256-bit hết hạn sau 15–30 phút; Refresh Token lưu cookie `HttpOnly; Secure; SameSite=Lax`, có cơ chế rotation và thu hồi phía server. Không lưu mật khẩu hay token nhạy cảm dạng plaintext trong `localStorage` hoặc logs. |
| **NFR-05** | Phòng chống SQL Injection, XSS & CSRF | 100% truy vấn CSDL sử dụng **Parameterized Queries / Prepared Statements** (hoặc ORM/Query Builder tham số hóa); mọi đầu vào văn bản tự do (bài viết, bình luận, ghi chú, tên tài liệu) được validate schema (Zod/Joi) và sanitize XSS; bật `helmet` HTTP security headers, cấu hình CORS theo danh sách origin cho phép và bảo vệ CSRF cho cookie-based endpoints. |
| **NFR-06** | Bảo vệ OTP, Đăng nhập & Chống lạm dụng API (Rate Limiting) | Áp dụng rate limiting theo IP và tài khoản: đăng nhập sai quá **5 lần / 15 phút** kích hoạt tạm khóa/trì hoãn và ghi `system_audit_logs` (`log_category = 'security'`); gửi OTP tối đa **3 lần / 15 phút & 5 lần / giờ / email** (cooldown 60s), tối đa **5 lần xác minh sai**; endpoint AI/OCR có rate-limit theo gói thành viên để chống cạn kiệt chi phí API. |
| **NFR-07** | Bảo mật Tải tệp lên (Secure File Upload) | Mọi tệp tải lên phải kiểm tra cả phần mở rộng, MIME type và **Magic Bytes** thực tế; giới hạn kích thước rõ ràng (**≤ 25 MB** tài liệu học tập, **≤ 10 MB** ảnh OCR, **≤ 50 MB** tệp âm thanh Nghe hiểu Choukai); lưu tên tệp ngẫu nhiên (UUID) ngoài thư mục thực thi mã nguồn; trả header `X-Content-Type-Options: nosniff` khi phục vụ tải về. |
| **NFR-08** | Mã hóa truyền tải & Quản lý Bí mật (Secrets) | Toàn bộ lưu lượng Production bắt buộc sử dụng **HTTPS (TLS 1.2/1.3)**; mọi khóa bí mật (`GEMINI_API_KEY`, `JWT_SECRET`, `DB_PASSWORD`, `SMTP_PASS`) quản lý qua biến môi trường (`.env` không commit lên Git hoặc Secret Manager), loại bỏ hoàn toàn mật khẩu mặc định cứng (`123456`) trên Production. |

### 4.3. Độ tin cậy, Tính sẵn sàng & Cơ chế Dự phòng (Reliability & Resilience)

| Mã NFR | Tên yêu cầu | Chỉ tiêu định lượng & Ràng buộc kiểm chứng |
| :--- | :--- | :--- |
| **NFR-09** | Tính sẵn sàng & Khả năng phục hồi (Availability) | Thời gian hoạt động mục tiêu trên môi trường Production đạt **≥ 99.5% / tháng**; endpoint `GET /api/health` trả trạng thái ứng dụng và kết nối CSDL trong < 100ms để phục vụ healthcheck/auto-restart. |
| **NFR-10** | Cơ chế Dự phòng suy giảm mượt (Graceful Degradation) | (1) **AI Pipeline:** Tự động chuyển chuỗi model Gemini (`gemini-2.5-flash` → `gemini-1.5-flash` → ...) và fallback sang bộ Heuristic cục bộ cho Document Parser khi hết quota; (2) **SMTP:** Khi thiếu cấu hình SMTP ở môi trường Dev, tự động dùng Ethereal test inbox (môi trường Production bắt buộc cảnh báo lỗi cấu hình rõ ràng); (3) **Đề thi:** Lưu nháp đáp án cục bộ mỗi lần chọn để không mất bài khi mất mạng tạm thời. |
| **NFR-11** | Toàn vẹn dữ liệu & Sao lưu (Data Integrity & Backup) | Mọi nghiệp vụ ghi đa bảng (nộp bài thi + lưu câu sai + cộng XP; nhập hàng loạt học liệu; xác nhận nâng cấp gói) bắt buộc bọc trong **Database Transaction (ACID)** với rollback tự động khi lỗi; cấu hình sao lưu CSDL tự động hàng ngày (RPO ≤ 24 giờ, hướng tới PITR RPO ≤ 15 phút; RTO ≤ 1 giờ). |

### 4.4. Khả năng sử dụng & Tiếp cận (Usability & WCAG 2.1 AA)

| Mã NFR | Tên yêu cầu | Chỉ tiêu định lượng & Ràng buộc kiểm chứng |
| :--- | :--- | :--- |
| **NFR-12** | Thiết kế Đa thiết bị (Responsive UI) | Hiển thị trọn vẹn, không tràn ngang (`overflow-x: hidden`) trên 3 nhóm kích thước màn hình: Mobile (`360px – 767px`), Tablet (`768px – 1023px`), Desktop (`≥ 1024px`). Hộp thoại `AuthModal` giữ kích thước ổn định, không giật khung khi chuyển tab. |
| **NFR-13** | Khả năng tiếp cận chuẩn WCAG 2.1 Mức AA | Độ tương phản màu chữ/nền đạt tối thiểu **4.5:1** cho văn bản thường và **3:1** cho tiêu đề lớn trên cả hai chủ đề (*Guest Midnight Navy* và *Oasis Light*); mọi nút biểu tượng có `aria-label` tiếng Việt; hỗ trợ điều hướng bàn phím đầy đủ cho đăng nhập, ô OTP, thẻ Swipe và làm bài thi. |
| **NFR-14** | Phản hồi trực quan & Ngôn ngữ rõ ràng | Mọi thao tác bất đồng bộ có trạng thái tải (loading/skeleton/progress) sau > 200ms; mọi lỗi nghiệp vụ và kỹ thuật đều được dịch sang thông báo tiếng Việt thân thiện, có hướng dẫn khắc phục cụ thể (không hiển thị stack trace thô cho người dùng cuối). |

### 4.5. Khả năng bảo trì & Kiến trúc Fullstack MVC (Maintainability)

| Mã NFR | Tên yêu cầu | Chỉ tiêu định lượng & Ràng buộc kiểm chứng |
| :--- | :--- | :--- |
| **NFR-15** | Chuẩn hóa Kiến trúc Fullstack MVC sạch sẽ | Tách hoàn toàn tệp đơn khối `src/App.tsx` (8.389 dòng) thành cấu trúc Frontend MVC có kích thước mỗi view/controller trung bình **≤ 400 dòng**; Backend tuân thủ nghiêm ngặt luồng **Route → Middleware/Validator → Controller → Service → Repository/Model**, không viết câu SQL raw trực tiếp trong Controller. |
| **NFR-16** | Chất lượng mã nguồn TypeScript & Kiểm thử tự động | Dự án biên dịch sạch với `tsc --noEmit` (**0 lỗi**); định dạng phản hồi API thống nhất (`{ success, data, meta, error }`); đạt độ bao phủ Unit/Integration Test tối thiểu **≥ 80%** cho các module cốt lõi (SM-2 SRS, Chấm điểm JLPT, Auth/OTP/RBAC, Import Parser). |
| **NFR-17** | Khả năng quan sát & Nhật ký chuẩn hóa (Observability) | Hệ thống ghi structured logs (JSON) có `requestId`, `userId`, `durationMs`, mức độ (`info`/`warn`/`error`), che giấu tuyệt đối mật khẩu, OTP và API key trong log. |

### 4.6. Khả năng mở rộng (Scalability)

| Mã NFR | Tên yêu cầu | Chỉ tiêu định lượng & Ràng buộc kiểm chứng |
| :--- | :--- | :--- |
| **NFR-18** | Kiến trúc Backend không trạng thái (Stateless) | Không lưu trạng thái phiên người dùng, OTP hoặc tệp tạm dài hạn trong RAM cục bộ của tiến trình Node.js; mọi trạng thái bền vững nằm trong DBMS / Redis / Object Storage để sẵn sàng mở rộng ngang (horizontal scaling) nhiều container. |
| **NFR-19** | Quy mô dữ liệu học liệu & Phân trang | CSDL và API hỗ trợ tối thiểu **50.000 người dùng**, **20.000 mục từ vựng**, **2.500 chữ Kanji**, **1.000 mẫu ngữ pháp**, **20.000 câu hỏi JLPT** và **5.000.000 bản ghi tiến độ/SRS** với phân trang chuẩn (limit tối đa 100 bản ghi/trang) và chỉ mục tối ưu. |

### 4.7. Tương thích Tiếng Nhật (UTF-8 / TTS) & Đa trình duyệt (Compatibility)

| Mã NFR | Tên yêu cầu | Chỉ tiêu định lượng & Ràng buộc kiểm chứng |
| :--- | :--- | :--- |
| **NFR-20** | Hỗ trợ đầy đủ Bộ mã UTF-8 Nhật – Việt – Anh | Toàn bộ chuỗi xử lý từ Frontend → JSON HTTP → Backend → DBMS bắt buộc dùng **UTF-8** (`UTF8` trên PostgreSQL hoặc `utf8mb4_unicode_ci` trên MySQL) bảo toàn 100% ký tự Hiragana, Katakana, Kanji mở rộng (CJK Extension B), dấu thanh tiếng Việt và ký hiệu đặc thù JLPT (`★`, `〜`, `「」`, `（　）`). |
| **NFR-21** | Hỗ trợ Phát âm Tiếng Nhật (TTS & Audio) | Khi sử dụng Web Speech API (`ja-JP`), kiểm tra khả dụng giọng nói Nhật trên trình duyệt và cung cấp cơ chế dự phòng bằng tệp audio thu âm sẵn (đặc biệt bắt buộc cho đề thi Nghe hiểu JLPT chính thức) để tránh lỗi trình duyệt không cài gói giọng nói tiếng Nhật. |
| **NFR-22** | Tương thích Trình duyệt hiện hành | Hoạt động ổn định trên **2 phiên bản chính mới nhất** của Google Chrome, Microsoft Edge, Mozilla Firefox và Apple Safari (Desktop & Mobile iOS/Android). |

---

## 5. Ràng buộc hệ thống, Giả định, Phụ thuộc bên ngoài & Quản trị rủi ro

### 5.1. Ràng buộc hệ thống (System Constraints)
1. **Ràng buộc ngăn xếp công nghệ (Tech Stack):** Giữ nguyên nền tảng cốt lõi đang phát triển gồm **TypeScript**, **React 19**, **Vite 6**, **Tailwind CSS v4** ở Frontend và **Node.js + Express** ở Backend để tận dụng mã nguồn sẵn có và giảm rủi ro viết lại từ đầu.
2. **Ràng buộc Di trú an toàn (Zero-Data-Loss Migration):** Giai đoạn tái thiết kế CSDL phải có kịch bản di trú dữ liệu từ 7 bảng hiện hành (`database-mysql/schema.sql`) và kho seed data (`src/data/*.ts`) sang lược đồ mới mà không làm mất tài khoản hoặc dữ liệu học liệu hiện có.
3. **Ràng buộc Hạ tầng & Ngân sách:** Hệ thống cần vận hành tốt cả ở môi trường máy cá nhân phát triển (Local Dev với cấu hình tối thiểu) lẫn triển khai Production (Cloud container + Managed DBMS + Object Storage) với chi phí API AI được kiểm soát bằng giới hạn gói và caching.
4. **Ràng buộc Quyền riêng tư & Pháp lý:** Không sử dụng nội dung bản quyền thương mại trái phép khi nạp kho tài liệu công khai; tài liệu do cá nhân tải lên thuộc phạm vi sử dụng học tập cá nhân và tuân thủ chính sách xóa dữ liệu khi xóa tài khoản.

### 5.2. Giả định (Assumptions)
1. Học viên có kết nối Internet ổn định khi sử dụng các tính năng AI Sensei, OCR, tải tài liệu và đồng bộ tiến độ đám mây.
2. Môi trường triển khai Production được cấp khóa `GEMINI_API_KEY` hợp lệ và tài khoản SMTP thật (Gmail App Password, AWS SES, SendGrid hoặc Resend) kèm bản ghi SPF/DKIM để email OTP không vào thư rác.
3. Thiết bị học viên có loa/tai nghe khi luyện phát âm và thi Nghe hiểu (*Choukai*), và có màn hình tối thiểu 360px chiều rộng.
4. Việc phân tách `src/App.tsx` sang Fullstack MVC và triển khai CSDL mới sẽ được thực hiện theo từng Sprint tăng dần (incremental refactoring) sau khi bộ tài liệu kiến trúc `01`–`04` được phê duyệt.

### 5.3. Phụ thuộc bên ngoài (External Dependencies)

| Dịch vụ / Thư viện ngoài | Vai trò trong ShiroKoto | Giao thức / Tích hợp | Giới hạn & Điểm nhạy cảm | Phương án dự phòng (Fallback) |
| :--- | :--- | :--- | :--- | :--- |
| **Google Gemini API (`@google/genai`)** | AI Sensei Tutor, OCR ảnh từ vựng, trích xuất tài liệu PDF/DOCX/XLSX sang JSON Schema, phản hồi Kaiwa. | HTTPS REST / SDK (API Key) | Giới hạn RPM/TPM theo bậc quota, độ trễ mạng, khả năng đổi tên model. | Chuỗi fallback đa model (`gemini-2.5-flash` → `1.5-flash` → ...), giới hạn lượt theo gói, và bộ **Heuristic Parser cục bộ** cho trích xuất tài liệu. |
| **SMTP Mail Server (`nodemailer`)** | Gửi email mã xác thực OTP quên mật khẩu và email thông báo hệ thống. | SMTP / SMTPS (Port 587/465) | Bị chặn IP, rơi vào spam, vượt giới hạn gửi mail miễn phí. | Ở môi trường Dev tự tạo hộp thư thử nghiệm **Ethereal**; ở Production khuyến nghị dịch vụ Transactional Mail API/SMTP chuyên dụng (SES/Resend/SendGrid) kèm hàng đợi retry. |
| **Web Speech API (`window.speechSynthesis`)** | Phát âm nhanh từ vựng, câu ví dụ, hội thoại Kaiwa bằng giọng `ja-JP`. | Trình duyệt Web API cục bộ | Một số trình duyệt/OS không cài sẵn gói giọng tiếng Nhật hoặc chặn autoplay. | Cung cấp file Audio thật (`.mp3`) cho phần thi Nghe hiểu JLPT và hiển thị cảnh báo cài gói giọng `ja-JP` nếu trình duyệt không hỗ trợ. |
| **Thư viện đọc tài liệu (`pdf-parse`, `mammoth`, `xlsx`)** | Trích xuất văn bản & bảng tính từ PDF, DOCX, XLSX phía server trước khi nạp dữ liệu/gửi AI. | Thư viện Node.js nội bộ | PDF dạng ảnh scan không có lớp text; PDF mã hóa lỗi parser CJS/ESM. | Đa tầng trích xuất (CJS → ESM → Heuristics binary stream) và khuyến nghị chuyển sang luồng **OCR hình ảnh** với PDF scan. |
| **Nguồn nhập liệu học liệu ngoài (Excel/CSV/GitHub/JTest/Drive)** | Nguồn biên soạn bộ từ vựng, Kanji, ngữ pháp và đề luyện tập JLPT chuẩn hóa. | Import thủ công (File Upload / JSON) | Sai khác định dạng cột, lỗi mã hóa Shift-JIS/UTF-8, trùng lặp bản ghi. | Bắt buộc qua bộ chuẩn hóa & kiểm tra schema nhập liệu (`FR-14`), nhận diện mã hóa UTF-8 và màn hình Preview chống trùng trước khi ghi CSDL. |

### 5.4. Ma trận Quản trị Rủi ro (Risk Register)

| Mã rủi ro | Mô tả rủi ro | Xác suất | Tác động | Mức độ | Biện pháp phòng ngừa & Giảm thiểu |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **RSK-01** | **Hồi quy chức năng khi tách `src/App.tsx` (8.389 dòng)** sang kiến trúc Frontend MVC. | Cao | Cao | **Rất cao** | Tách cuốn chiếu từng phân hệ (Strangler Fig), giữ bộ kiểm thử hồi quy cho các luồng lõi (Auth, Level Sync, Swipe, SRS, Exam) sau mỗi PR. |
| **RSK-02** | **Lỗ hổng bảo mật kế thừa từ bản demo** (plaintext password, client-side OTP, thiếu RBAC). | Trung bình | Rất cao | **Rất cao** | Ưu tiên Sprint bảo mật đầu tiên: thay toàn bộ auth sang server-side Argon2/Bcrypt + JWT/Cookie + OTP hash có TTL + RBAC middleware trước khi mở rộng tính năng. |
| **RSK-03** | **Cạn kiệt hạn mức / Chi phí cao từ Google Gemini API** khi nhiều học viên dùng OCR & Parser. | Cao | Cao | **Cao** | Áp dụng rate limit theo gói (`BR-08`), giới hạn kích thước văn bản (30.000 ký tự), cache kết quả phân tích tài liệu công khai theo hash tệp, và duy trì Heuristic fallback. |
| **RSK-04** | **Tràn bộ nhớ trình duyệt & mất tệp tài liệu** nếu tiếp tục lưu Base64 trong `localStorage`. | Cao | Trung bình | **Cao** | Loại bỏ hoàn toàn `fileDataUrl` trong `localStorage`; chuyển sang Multipart Upload lưu tệp nhị phân trên Server Disk / Object Storage (`FR-34`). |
| **RSK-05** | **Mất hoặc lệch dữ liệu khi di trú từ 7 bảng MySQL cũ** sang lược đồ CSDL mới. | Trung bình | Cao | **Cao** | Viết script migration có kiểm chứng (`up`/`down`), chuẩn hóa lại giá trị lệch (`gold` → `pro`), chạy thử trên bản sao dữ liệu staging và backup đầy đủ trước khi cắt chuyển. |
| **RSK-06** | **Sai lệch tính năng Nghe hiểu / Phát âm** trên trình duyệt thiếu giọng `ja-JP`. | Trung bình | Trung bình | **Trung bình** | Dùng file audio thu âm/TTS sinh sẵn lưu trên Storage cho toàn bộ đề thi Nghe hiểu chính thức; chỉ dùng Web Speech API làm tiện ích phát âm tức thời cho từ đơn. |
| **RSK-07** | **Hiệu năng tìm kiếm chậm** khi kho từ vựng đạt 10.000+ từ và bảng SRS tăng nhanh. | Trung bình | Trung bình | **Trung bình** | Thiết kế Composite Index `(user_id, next_review_date)` cho truy vấn SRS đến hạn và Full-Text / Trigram Index cho tìm kiếm Kanji/Hiragana/nghĩa Việt ngay từ đầu. |
| **RSK-08** | **Gửi email OTP thất bại hoặc vào mục Spam** trên môi trường Production. | Trung bình | Cao | **Cao** | Cấu hình dịch vụ Transactional SMTP uy tín kèm bản ghi DNS (SPF, DKIM, DMARC), giám sát tỷ lệ bounce và cảnh báo Admin khi lỗi SMTP vượt ngưỡng. |

---

## 6. Bảng thuật ngữ (Glossary) & Bảng ánh xạ truy vết yêu cầu (RTM)

### 6.1. Bảng thuật ngữ chuyên môn (Glossary)

| Thuật ngữ | Giải thích đầy đủ trong ngữ cảnh ShiroKoto |
| :--- | :--- |
| **JLPT** | *Japanese-Language Proficiency Test* — Kỳ thi năng lực Nhật ngữ chuẩn quốc tế gồm 5 cấp độ từ dễ đến khó: `N5`, `N4`, `N3`, `N2`, `N1`. |
| **Goi (語彙)** | Phần thi/kỹ năng **Từ vựng** trong kỳ thi JLPT. |
| **Kanji (漢字)** | **Chữ Hán** dùng trong tiếng Nhật; mỗi chữ có âm đọc *Onyomi* (âm Hán-Nhật), *Kunyomi* (âm thuần Nhật), số nét và **Bộ thủ (Radicals)**. |
| **Furigana (振り仮名)** | Chữ Hiragana nhỏ ghi phía trên/cạnh chữ Kanji để chỉ dẫn cách đọc. |
| **Bunpou (文法) & Dấu sao `★`** | Phần thi **Ngữ pháp** JLPT, trong đó dạng bài sắp xếp câu dấu sao (`＿ ＿ ★ ＿`) yêu cầu sắp xếp 4 mảnh câu theo đúng trật tự ngữ pháp rồi chọn mảnh đứng tại vị trí `★`. |
| **Dokkai (読解)** | Phần thi **Đọc hiểu** văn bản tiếng Nhật (đoạn ngắn, trung, dài, tra cứu thông tin). |
| **Choukai (聴解)** | Phần thi **Nghe hiểu** hội thoại và thông báo tiếng Nhật. |
| **Mondai (問題)** | Phân mục dạng câu hỏi chuẩn trong cấu trúc một đề thi JLPT. |
| **Kaiwa (会話)** | Hội thoại giao tiếp tiếng Nhật theo ngữ cảnh thực tế với các sắc thái lịch sự/thân mật/kính ngữ. |
| **SM-2 SRS** | *SuperMemo 2 Spaced Repetition System* — Thuật toán lặp lại ngắt quãng tối ưu lịch ôn tập dựa trên `repetition` ($n$), `interval` ($I$) và hệ số dễ `efactor` ($EF$). |
| **Swipe Flashcard** | Cơ chế học thẻ từ vựng bằng thao tác kéo giữ (kéo phải = Đã thuộc, kéo trái = Chưa thuộc và tự động đưa vào hàng đợi SM-2). |
| **RBAC** | *Role-Based Access Control* — Cơ chế kiểm soát truy cập theo vai trò (`guest`, `user`, `admin`), kết hợp với hạng gói thành viên (`standard`, `plus`, `pro`). |
| **Fullstack MVC** | Kiến trúc phân tách trách nhiệm Model – View – Controller nhất quán trên cả Frontend (SPA React) và Backend (Express API). |
| **OCR** | *Optical Character Recognition* — Công nghệ nhận diện văn bản/từ vựng tiếng Nhật từ hình ảnh chụp tài liệu bằng AI thị giác. |
| **OTP** | *One-Time Password* — Mã xác thực dùng một lần (6 chữ số, hiệu lực 5 phút) phục vụ quy trình đặt lại mật khẩu. |
| **WCAG 2.1 AA** | Bộ tiêu chuẩn quốc tế về khả năng tiếp cận nội dung web mức AA (tương phản màu, điều hướng bàn phím, nhãn ARIA). |
| **PITR / RPO / RTO** | *Point-in-Time Recovery* (khôi phục theo thời điểm), *Recovery Point Objective* (mức mất dữ liệu tối đa chấp nhận được), *Recovery Time Objective* (thời gian khôi phục tối đa). |

### 6.2. Bảng ánh xạ truy vết yêu cầu (Requirements Traceability Matrix — RTM)

Bảng dưới đây ánh xạ khép kín từng phân hệ từ Yêu cầu chức năng (`FR`), Yêu cầu phi chức năng (`NFR`), Quy tắc nghiệp vụ (`BR`) đến nhóm định danh tại các tài liệu thiết kế kế tiếp (`02` Use Case/Backlog, `03` MVC Module, `04` CSDL).

| Phân hệ chức năng | Mã FR liên quan | Quy tắc nghiệp vụ (`BR`) | Mã NFR trọng tâm | Nhóm ánh xạ sang Thiết kế (`02` / `03` / `04`) |
| :--- | :--- | :--- | :--- | :--- |
| **1. Guest Landing & Preview** | `FR-01` – `FR-03` | `BR-01` | `NFR-02`, `NFR-12`, `NFR-13` | `02`: Guest Actor & Preview UCs · `03`: `LandingView` · `04`: `courses`, `lessons` (public preview) |
| **2. Auth, Profile & RBAC** | `FR-04` – `FR-08` | `BR-08` | `NFR-04`, `NFR-05`, `NFR-06`, `NFR-08`, `NFR-18` | `02`: Auth/OTP/Profile UCs · `03`: `AuthModule` + `authMiddleware` + `rbacMiddleware` · `04`: `users`, `user_sessions`, `otp_verifications` |
| **3. Dashboard & Level Sync** | `FR-09` – `FR-11` | `BR-02`, `BR-09` | `NFR-01`, `NFR-02`, `NFR-12` | `02`: Level Sync & Progress UCs · `03`: `DashboardModule`, `LevelContext/Store` · `04`: `courses`, `lessons`, `daily_study_logs`, `badges`, `user_badges` |
| **4. Vocabulary Hub & Swipe** | `FR-12` – `FR-16` | `BR-02`, `BR-03`, `BR-06` | `NFR-01`, `NFR-02`, `NFR-19`, `NFR-20`, `NFR-21` | `02`: Swipe & Bulk Import UCs · `03`: `VocabModule` + `ImportService` · `04`: `courses`, `lessons`, `vocabulary`, `tags`, `vocabulary_tags`, `user_learning_progress` |
| **5. Kanji Library & Writing** | `FR-17` – `FR-19` | `BR-02`, `BR-04` | `NFR-01`, `NFR-02`, `NFR-12`, `NFR-20` | `02`: Kanji Lookup & Writing UCs · `03`: `KanjiModule` + `KanjiCanvas` · `04`: `courses`, `lessons`, `kanji`, `user_learning_progress` |
| **6. Grammar Hub** | `FR-20` – `FR-21` | `BR-02` | `NFR-01`, `NFR-20` | `02`: Grammar Study UCs · `03`: `GrammarModule` · `04`: `courses`, `lessons`, `grammar_points`, `user_learning_progress` |
| **7. SM-2 SRS & Quick Review** | `FR-22` – `FR-24` | `BR-03`, `BR-04`, `BR-09` | `NFR-01`, `NFR-11`, `NFR-16`, `NFR-19` | `02`: SRS Review & Quick Review UCs · `03`: `SrsModule` + `Sm2Service` · `04`: `srs_reviews`, `daily_study_logs` |
| **8. JLPT Practice & Mock Center** | `FR-25` – `FR-29` | `BR-02`, `BR-05`, `BR-08` | `NFR-01`, `NFR-10`, `NFR-11`, `NFR-20`, `NFR-21` | `02`: JLPT Skill Practice & Timed Exam UCs · `03`: `ExamModule` + `ExamScoringService` · `04`: `jlpt_exams`, `jlpt_questions`, `exam_attempts`, `exam_attempt_answers` |
| **9. AI Sensei, OCR, Parser & Kaiwa** | `FR-30` – `FR-33` | `BR-06`, `BR-08` | `NFR-03`, `NFR-06`, `NFR-07`, `NFR-10`, `NFR-21` | `02`: AI Tutor / OCR / Parser / Kaiwa UCs · `03`: `AiModule` + `DocumentParserService` + `KaiwaModule` · `04`: `ai_chat_sessions`, `ai_chat_messages`, `kaiwa_scenarios`, `kaiwa_turns`, `user_learning_progress` |
| **10. Materials, Community, Premium & Admin** | `FR-34` – `FR-40` | `BR-07`, `BR-08`, `BR-10` | `NFR-05`, `NFR-07`, `NFR-09`, `NFR-11`, `NFR-15`, `NFR-17` | `02`: Materials / Forum / Subscription / Admin UCs · `03`: `MaterialsModule`, `CommunityModule`, `SubscriptionModule`, `AdminModule` · `04`: `study_materials`, `community_posts`, `community_comments`, `community_post_likes`, `subscription_transactions`, `feedback_reports`, `system_audit_logs` (`log_category`: `security`/`maintenance`/`admin_action`) |

---

*Tổng hợp định lượng tài liệu SRS: **5 Chân dung người dùng (Personas)** · **8 Khoảng trống hiện trạng (Gap Analysis)** · **10 Quy tắc nghiệp vụ cốt lõi (`BR-01` – `BR-10`)** · **40 Yêu cầu chức năng (`FR-01` – `FR-40`)** · **22 Yêu cầu phi chức năng (`NFR-01` – `NFR-22`)** · **8 Rủi ro quản trị (`RSK-01` – `RSK-08`)** · **17 Thuật ngữ chuyên môn**.*
