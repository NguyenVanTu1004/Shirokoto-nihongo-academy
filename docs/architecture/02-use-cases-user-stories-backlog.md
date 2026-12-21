# Tài liệu Đặc tả Use Case, User Stories & Product Backlog
## Dự án: ShiroKoto — Nihongo Academy

> **Mã tài liệu:** `ARCH-02-UC-US-BACKLOG`  
> **Phiên bản:** 1.0 (Giai đoạn Phân tích & Thiết kế Kiến trúc trước Tái cấu trúc MVC & Chuyển đổi CSDL)  
> **Phạm vi:** Toàn hệ thống Web tự học tiếng Nhật JLPT N5–N1 **ShiroKoto — Nihongo Academy**  
> **Cơ sở tham chiếu mã nguồn hiện tại:** `src/types.ts`, `src/App.tsx`, `src/views/GuestLandingView.tsx`, `src/views/components/AuthModal.tsx`, `src/components/StudyMaterials.tsx`, `src/components/KaiwaPractice.tsx`, `src/components/QuickReviewModal.tsx`, `src/components/CompanionPet.tsx`, `server/routes/apiRoutes.ts`, `server/controllers/*.ts`, `database-mysql/schema.sql`.  
> **Tài liệu liên quan:** `01-requirements-srs.md` (SRS), `03-architecture-views.md` (Kiến trúc 4+1 / MVC), `04-database-design-and-dbms.md` (Thiết kế CSDL & Lựa chọn DBMS).

---

## Mục lục

1. [Danh sách Tác nhân (Actors)](#1-danh-sách-tác-nhân-actors)
2. [Sơ đồ Use Case (Use Case Diagrams)](#2-sơ-đồ-use-case-use-case-diagrams)
   - [2.1. Sơ đồ Use Case Tổng quan Hệ thống](#21-sơ-đồ-use-case-tổng-quan-hệ-thống)
   - [2.2. Phân hệ Xác thực, Khách vãng lai & Hồ sơ học tập](#22-phân-hệ-xác-thực-khách-vãng-lai--hồ-sơ-học-tập)
   - [2.3. Phân hệ Học tập cốt lõi (Từ vựng Swipe, Kanji, Ngữ pháp & SM-2 SRS)](#23-phân-hệ-học-tập-cốt-lõi-từ-vựng-swipe-kanji-ngữ-pháp--sm-2-srs)
   - [2.4. Phân hệ Trung tâm Ôn luyện & Thi thử JLPT N5–N1](#24-phân-hệ-trung-tâm-ôn-luyện--thi-thử-jlpt-n5n1)
   - [2.5. Phân hệ AI Sensei, Phản xạ Kaiwa, Kho Tài liệu & Cộng đồng](#25-phân-hệ-ai-sensei-phản-xạ-kaiwa-kho-tài-liệu--cộng-đồng)
   - [2.6. Phân hệ Quản trị hệ thống & Giám sát vận hành (Admin Panel)](#26-phân-hệ-quản-trị-hệ-thống--giám-sát-vận-hành-admin-panel)
3. [Đặc tả Use Case Chi tiết (UC-01 đến UC-20)](#3-đặc-tả-use-case-chi-tiết-uc-01-đến-uc-20)
4. [Bộ User Stories Hoàn chỉnh theo Epic (EP-01 đến EP-09)](#4-bộ-user-stories-hoàn-chỉnh-theo-epic-ep-01-đến-ep-09)
5. [Product Backlog & Lộ trình Phát hành (Sprint / Release Roadmap)](#5-product-backlog--lộ-trình-phát-hành-sprint--release-roadmap)

---

## 1. Danh sách Tác nhân (Actors)

Hệ thống **ShiroKoto — Nihongo Academy** phục vụ 5 nhóm tác nhân người dùng (Primary Actors) theo mô hình phân quyền kết hợp vai trò (`role`: `guest` / `user` / `admin`) và hạng thành viên (`membership`: `standard` / `plus` / `pro`), cùng 4 hệ thống bên ngoài (Secondary / External System Actors).

### 1.1. Tác nhân Chính (Primary Actors — Người dùng)

| Mã Tác nhân | Tên Tác nhân | Vai trò & Hạng (`role` / `membership`) | Mô tả đặc điểm & Phạm vi tương tác chính |
| :--- | :--- | :--- | :--- |
| **ACT-01** | **Khách vãng lai (Guest / Visitor)** | Chưa đăng nhập (`currentUser = null`) | Người dùng truy cập lần đầu vào Trang giới thiệu `GuestLandingView`. Có thể xem lộ trình JLPT N5–N1, dùng thanh chọn nhanh khóa học, vào **Chế độ Học thử (Guest Preview)** (chỉ đọc/dùng thử không lưu bền vững lên CSDL), đăng ký tài khoản mới, đăng nhập, khôi phục mật khẩu OTP, hoặc gửi góp ý ẩn danh. |
| **ACT-02** | **Học viên Standard (Standard Learner)** | `role = "user"`, `membership = "standard"` (Miễn phí) | Học viên đã đăng nhập ở gói miễn phí. Được học Từ vựng (Swipe Deck + nhập thủ công/giới hạn), Kanji & tập viết Canvas, Ngữ pháp, SM-2 SRS, tải tài liệu miễn phí, tham gia diễn đàn cộng đồng. **Giới hạn hiện tại/kế hoạch:** Thi thử JLPT mức N5 (và luyện đề cơ bản), AI Sensei tối đa **3 lượt/ngày**, Companion Pet Kuri mở chế độ `study` & `sleep`. |
| **ACT-03** | **Học viên Plus (Star Plus Learner)** | `role = "user"`, `membership = "plus"` (Kế thừa ACT-02) | Học viên trả phí hạng trung. Mở rộng quyền luyện tập & thi thử JLPT lên đến **N5–N3**, hạn mức AI Sensei **20 lượt/ngày**, hỗ trợ nhập liệu nhanh Excel/CSV/JSON & trích xuất tài liệu nâng cao, mở khóa thêm tương tác xoa đầu (`pet`) và huy hiệu Sao trên Companion Pet Kuri. |
| **ACT-04** | **Học viên Pro (Pro VIP Learner)** | `role = "user"`, `membership = "pro"` (Kế thừa ACT-03) | Học viên hạng cao nhất. Mở khóa **không giới hạn** toàn bộ cấp độ **JLPT N5–N1** (Goi, Kanji, Bunpou ★, Dokkai song ngữ, Choukai, Full Timed Mock Exam), AI Sensei **không giới hạn**, AI OCR quét ảnh & phân tích tài liệu không giới hạn, Kaiwa Reflex AI 1-1 đầy đủ kèm đánh giá phát âm, mở khóa toàn bộ Companion Pet Kuri (`feed` Taiyaki, `quiz` Đố vui, vương miện Pro VIP). |
| **ACT-05** | **Quản trị viên (Administrator)** | `role = "admin"`, `membership = "pro"` | Quản trị toàn diện hệ thống ShiroKoto. Quản lý tài khoản người dùng (tạo, khóa/mở khóa `active`/`banned`, nâng hạ vai trò & gói thành viên), quản trị kho học liệu chuẩn (Từ vựng, Kanji, Ngữ pháp, Ngân hàng câu hỏi JLPT, Kho Tài liệu Upload/Sửa/Xóa), xử lý báo cáo góp ý (`FeedbackReport`), giám sát cảnh báo bảo mật (`SecurityReport`), bật/tắt chế độ bảo trì (`MaintenanceLog`), và theo dõi/đồng bộ trạng thái CSDL. |

### 1.2. Tác nhân Phụ / Hệ thống Bên ngoài (Secondary / External System Actors)

| Mã Tác nhân | Tên Hệ thống bên ngoài | Giao thức / Thành phần tích hợp | Vai trò trong nghiệp vụ ShiroKoto |
| :--- | :--- | :--- | :--- |
| **EXT-01** | **Google Gemini AI Platform** | REST / SDK `@google/genai` (qua `server/controllers/aiController.ts`, chuỗi fallback `gemini-2.5-flash` → `1.5-flash` → `localHeuristicParser`) | Cung cấp trí tuệ nhân tạo cho: (1) Gia sư hội thoại **AI Sensei** (`/api/gemini/tutor`), (2) **AI OCR** nhận diện từ vựng từ ảnh chụp (`/api/gemini/scan-vocab`), (3) **AI Document Parser** bóc tách Từ vựng/Ngữ pháp/Câu hỏi từ PDF/DOCX/XLSX/TXT (`/api/gemini/parse-document`), và (4) Chấm/gợi ý phản xạ Kaiwa nâng cao (kế hoạch). |
| **EXT-02** | **Hệ thống Gửi Thư SMTP (Mail Server)** | SMTP / TLS qua `Nodemailer` (`server/controllers/authController.ts`, fallback Ethereal khi dev) | Gửi email chứa mã xác thực **OTP 6 chữ số** (có thời hạn 5 phút) phục vụ luồng Quên mật khẩu & Xác minh tài khoản (`/api/auth/send-otp`), cũng như thông báo bảo mật/nâng cấp gói trong giai đoạn nâng cấp. |
| **EXT-03** | **Trình duyệt Web Speech API** | Browser API (`window.speechSynthesis` & `SpeechRecognition` / `webkitSpeechRecognition`) | Chuyển văn bản tiếng Nhật thành giọng nói (`ja-JP` TTS) cho Từ vựng, Câu ví dụ, Đề nghe Choukai, Hội thoại Kaiwa, Quick Review; và nhận diện giọng nói (STT) khi người học luyện phản xạ nói Kaiwa (nâng cấp từ bản mô phỏng 2 giây hiện tại sang STT thực). |
| **EXT-04** | **Hệ thống Lưu trữ Tệp & Nguồn Nhập liệu (File Storage / Import Sources)** | Local Disk / S3-compatible Object Storage & Parsers (`xlsx`, `mammoth`, `pdf-parse`) | Lưu trữ tệp vật lý thực tế (PDF, Excel, Word, Audio MP3/WAV, Ảnh) cho Kho Tài liệu (`study_materials`) thay thế lưu Base64 trên `localStorage`, đồng thời đọc dữ liệu nguồn khi học viên/Admin nạp nhanh Từ vựng/Kanji qua Excel/CSV/JSON. |

### 1.3. Quan hệ Kế thừa Quyền (Actor Generalization)

- `ACT-04 (Học viên Pro)` kế thừa toàn bộ quyền của `ACT-03 (Học viên Plus)`.
- `ACT-03 (Học viên Plus)` kế thừa toàn bộ quyền của `ACT-02 (Học viên Standard)`.
- `ACT-02 (Học viên Standard)` mở rộng từ `ACT-01 (Khách vãng lai)` với khả năng lưu trữ bền vững tiến độ học tập, điểm XP/Streak, thẻ SRS và lịch sử thi.
- `ACT-05 (Quản trị viên)` có toàn quyền truy cập không gian học tập (mức Pro) cộng thêm toàn bộ phân hệ **Admin Panel**.

---

## 2. Sơ đồ Use Case (Use Case Diagrams)

> **Quy ước ký hiệu trong Mermaid `flowchart LR`:**
> - Hình chữ nhật vuông `[...]` đại diện cho **Tác nhân (Actor)** hoặc **Hệ thống bên ngoài**.
> - Hình viên thuốc `([...])` đại diện cho **Use Case**.
> - Mũi tên nét liền `-->` biểu thị quan hệ tương tác giữa Tác nhân và Use Case.
> - Mũi tên nét đứt `-.->|"«include»"|` biểu thị Use Case bắt buộc gọi kèm; `-.->|"«extend»"|` biểu thị Use Case mở rộng theo điều kiện.

### 2.1. Sơ đồ Use Case Tổng quan Hệ thống

```mermaid
flowchart LR
    ACT_GUEST["Khách vãng lai (ACT-01)"]
    ACT_STD["Học viên Standard (ACT-02)"]
    ACT_PLUS["Học viên Plus (ACT-03)"]
    ACT_PRO["Học viên Pro (ACT-04)"]
    ACT_ADMIN["Quản trị viên (ACT-05)"]

    EXT_GEMINI["Google Gemini AI (EXT-01)"]
    EXT_SMTP["SMTP Mail Server (EXT-02)"]
    EXT_SPEECH["Web Speech API (EXT-03)"]
    EXT_STORAGE["File Storage & Import (EXT-04)"]

    subgraph SYS_SHIROKOTO["Hệ thống ShiroKoto — Nihongo Academy"]
        G_AUTH(["Nhóm 1: Khách vãng lai, Xác thực & Hồ sơ (UC-01..UC-05)"])
        G_CORE(["Nhóm 2: Học tập cốt lõi — Swipe, Kanji, Ngữ pháp, SRS (UC-06..UC-10)"])
        G_JLPT(["Nhóm 3: Trung tâm Ôn luyện & Thi thử JLPT N5-N1 (UC-11..UC-13)"])
        G_AI_MAT(["Nhóm 4: AI Sensei, Kaiwa, Tài liệu & Cộng đồng (UC-14..UC-18)"])
        G_ADMIN(["Nhóm 5: Quản trị hệ thống, Bảo mật & CSDL (UC-19..UC-20)"])
    end

    ACT_GUEST --> G_AUTH
    ACT_GUEST --> G_CORE

    ACT_PRO -.->|"«kế thừa»"| ACT_PLUS
    ACT_PLUS -.->|"«kế thừa»"| ACT_STD

    ACT_STD --> G_AUTH
    ACT_STD --> G_CORE
    ACT_STD --> G_JLPT
    ACT_STD --> G_AI_MAT

    ACT_ADMIN --> G_AUTH
    ACT_ADMIN --> G_ADMIN
    ACT_ADMIN --> G_AI_MAT

    G_AUTH --> EXT_SMTP
    G_CORE --> EXT_GEMINI
    G_CORE --> EXT_SPEECH
    G_CORE --> EXT_STORAGE
    G_JLPT --> EXT_SPEECH
    G_AI_MAT --> EXT_GEMINI
    G_AI_MAT --> EXT_SPEECH
    G_AI_MAT --> EXT_STORAGE
    G_ADMIN --> EXT_STORAGE
```

### 2.2. Phân hệ Xác thực, Khách vãng lai & Hồ sơ học tập

```mermaid
flowchart LR
    ACT_GUEST["Khách vãng lai (ACT-01)"]
    ACT_LEARNER["Học viên Standard/Plus/Pro (ACT-02..04)"]
    ACT_ADMIN["Quản trị viên (ACT-05)"]
    EXT_SMTP["SMTP Mail Server (EXT-02)"]

    subgraph SG_AUTH["Phân hệ Xác thực, Khách vãng lai & Hồ sơ"]
        UC01(["UC-01: Khám phá Landing Page & Học thử Guest Preview"])
        UC02(["UC-02: Đăng ký tài khoản & Chọn mục tiêu JLPT"])
        UC02_CAP(["Xác minh mã CAPTCHA"])
        UC03(["UC-03: Đăng nhập & Phân luồng Workspace theo RBAC"])
        UC04(["UC-04: Quên mật khẩu & Đặt lại qua OTP SMTP"])
        UC04_OTP(["Sinh & Xác thực OTP 6 số có TTL"])
        UC05(["UC-05: Chuyển đổi & Đồng bộ cấp độ JLPT N5-N1 toàn cục"])
        UC18_UP(["UC-18: Xem & Nâng cấp gói Premium Standard/Plus/Pro"])
    end

    ACT_GUEST --> UC01
    ACT_GUEST --> UC02
    ACT_GUEST --> UC03
    ACT_GUEST --> UC04

    ACT_LEARNER --> UC03
    ACT_LEARNER --> UC05
    ACT_LEARNER --> UC18_UP

    ACT_ADMIN --> UC03
    ACT_ADMIN --> UC05

    UC01 -.->|"«extend»"| UC05
    UC02 -.->|"«include»"| UC02_CAP
    UC04 -.->|"«include»"| UC04_OTP
    UC04_OTP --> EXT_SMTP
```

### 2.3. Phân hệ Học tập cốt lõi (Từ vựng Swipe, Kanji, Ngữ pháp & SM-2 SRS)

```mermaid
flowchart LR
    ACT_LEARNER["Học viên (ACT-02..04)"]
    ACT_GUEST["Khách vãng lai Preview (ACT-01)"]
    EXT_GEMINI["Google Gemini AI (EXT-01)"]
    EXT_SPEECH["Web Speech API (EXT-03)"]
    EXT_STORAGE["Excel / CSV / JSON / Ảnh (EXT-04)"]

    subgraph SG_CORE["Phân hệ Học tập cốt lõi"]
        UC05_REF(["UC-05: Đồng bộ cấp độ JLPT N5-N1"])
        UC06(["UC-06: Học Từ vựng bằng Bộ thẻ kéo thả Swipe Deck"])
        UC06_RIGHT(["Kéo phải: Đánh dấu Đã thuộc & Cộng XP"])
        UC06_LEFT(["Kéo trái: Đánh dấu Chưa thuộc & Đẩy vào SM-2 SRS"])
        UC07(["UC-07: Nạp nhanh Từ vựng/Kanji từ Excel, CSV, JSON, Paste, AI OCR"])
        UC08(["UC-08: Tra cứu Thư viện Kanji N5-N1 & Tập viết Canvas"])
        UC09(["UC-09: Học Ngữ pháp N5-N1, So sánh mẫu & Bookmark"])
        UC10(["UC-10: Ôn tập lặp lại ngắt quãng SM-2 SRS & Quick Review"])
        UC_TTS(["Phát âm chuẩn tiếng Nhật TTS"])
    end

    ACT_GUEST --> UC06
    ACT_GUEST --> UC08
    ACT_GUEST --> UC09

    ACT_LEARNER --> UC06
    ACT_LEARNER --> UC07
    ACT_LEARNER --> UC08
    ACT_LEARNER --> UC09
    ACT_LEARNER --> UC10

    UC06 -.->|"«extend»"| UC06_RIGHT
    UC06 -.->|"«extend»"| UC06_LEFT
    UC06_LEFT -.->|"«include»"| UC10
    UC06 -.->|"«include»"| UC_TTS
    UC08 -.->|"«include»"| UC_TTS
    UC10 -.->|"«include»"| UC_TTS
    UC06 -.->|"«include»"| UC05_REF
    UC08 -.->|"«include»"| UC05_REF
    UC09 -.->|"«include»"| UC05_REF

    UC_TTS --> EXT_SPEECH
    UC07 --> EXT_GEMINI
    UC07 --> EXT_STORAGE
```

### 2.4. Phân hệ Trung tâm Ôn luyện & Thi thử JLPT N5–N1

```mermaid
flowchart LR
    ACT_STD["Học viên Standard — N5 (ACT-02)"]
    ACT_PLUS["Học viên Plus — N5..N3 (ACT-03)"]
    ACT_PRO["Học viên Pro — N5..N1 (ACT-04)"]
    EXT_SPEECH["Web Speech / Audio (EXT-03)"]

    subgraph SG_JLPT["Trung tâm Ôn luyện & Thi thử JLPT"]
        UC11(["UC-11: Luyện từng kỹ năng — Goi, Kanji, Ngữ pháp & Sắp xếp ★"])
        UC12(["UC-12: Luyện Đọc hiểu song ngữ Dokkai & Nghe hiểu Choukai"])
        UC13(["UC-13: Thi thử tổng hợp tính giờ Full Timed Mock Exam N5-N1"])
        UC13_GRADE(["Chấm điểm theo phần thi & Lưu lịch sử ExamAttempt"])
        UC13_WRONG(["Ôn lại câu làm sai & Đẩy từ/ngữ pháp yếu sang SRS"])
        UC_QUOTA(["Kiểm tra hạn mức gói thành viên theo cấp độ JLPT"])
    end

    ACT_STD --> UC11
    ACT_STD --> UC12
    ACT_STD --> UC13
    ACT_PLUS --> UC11
    ACT_PLUS --> UC12
    ACT_PLUS --> UC13
    ACT_PRO --> UC11
    ACT_PRO --> UC12
    ACT_PRO --> UC13

    UC11 -.->|"«include»"| UC_QUOTA
    UC12 -.->|"«include»"| UC_QUOTA
    UC13 -.->|"«include»"| UC_QUOTA
    UC13 -.->|"«include»"| UC13_GRADE
    UC13_GRADE -.->|"«extend»"| UC13_WRONG
    UC12 --> EXT_SPEECH
    UC13 --> EXT_SPEECH
```

### 2.5. Phân hệ AI Sensei, Phản xạ Kaiwa, Kho Tài liệu & Cộng đồng

```mermaid
flowchart LR
    ACT_LEARNER["Học viên (ACT-02..04)"]
    ACT_ADMIN["Quản trị viên (ACT-05)"]
    EXT_GEMINI["Google Gemini AI (EXT-01)"]
    EXT_SPEECH["Web Speech TTS/STT (EXT-03)"]
    EXT_STORAGE["File Storage Server (EXT-04)"]

    subgraph SG_ENGAGE["Phân hệ AI, Kaiwa, Tài liệu, Cộng đồng & Gamification"]
        UC14(["UC-14: Hỏi đáp & Sửa bài với AI Sensei 24/7"])
        UC15(["UC-15: Luyện phản xạ hội thoại Kaiwa theo kịch bản"])
        UC16(["UC-16: Xem, Tải lên/Tải xuống & Trích xuất từ vựng Kho Tài liệu"])
        UC17(["UC-17: Diễn đàn Cộng đồng & Gửi Phản hồi / Báo lỗi"])
        UC18(["UC-18: Nâng cấp gói Premium & Tương tác Companion Pet Kuri"])
    end

    ACT_LEARNER --> UC14
    ACT_LEARNER --> UC15
    ACT_LEARNER --> UC16
    ACT_LEARNER --> UC17
    ACT_LEARNER --> UC18

    ACT_ADMIN --> UC16
    ACT_ADMIN --> UC17

    UC14 --> EXT_GEMINI
    UC15 --> EXT_SPEECH
    UC15 -.->|"«extend»"| EXT_GEMINI
    UC16 --> EXT_STORAGE
    UC16 -.->|"«extend»"| EXT_GEMINI
    UC18 --> EXT_SPEECH
```

### 2.6. Phân hệ Quản trị hệ thống & Giám sát vận hành (Admin Panel)

```mermaid
flowchart LR
    ACT_ADMIN["Quản trị viên (ACT-05)"]
    EXT_STORAGE["File Storage & Backup (EXT-04)"]

    subgraph SG_ADMIN["Phân hệ Quản trị hệ thống (Admin Panel)"]
        UC19(["UC-19: Quản lý Người dùng, Phân quyền, Góp ý & Cảnh báo Bảo mật"])
        UC19_USER(["Khóa/Mở khóa tài khoản & Đổi gói Standard/Plus/Pro"])
        UC19_FB(["Xử lý FeedbackReport & Đánh dấu đã đọc SecurityReport"])
        UC20(["UC-20: Giám sát CSDL, Đồng bộ/Di trú dữ liệu, Bảo trì & Ngân hàng đề"])
        UC20_MAINT(["Bật/Tắt chế độ Bảo trì & Ghi MaintenanceLog"])
        UC20_BANK(["Quản trị Kho Từ vựng, Kanji, Ngữ pháp & Ngân hàng câu hỏi JLPT"])
    end

    ACT_ADMIN --> UC19
    ACT_ADMIN --> UC20

    UC19 -.->|"«include»"| UC19_USER
    UC19 -.->|"«include»"| UC19_FB
    UC20 -.->|"«include»"| UC20_MAINT
    UC20 -.->|"«include»"| UC20_BANK
    UC20 --> EXT_STORAGE
```

---

## 3. Đặc tả Use Case Chi tiết (UC-01 đến UC-20)

> **Lưu ý về ánh xạ truy vết:** Mỗi Use Case được gắn mã yêu cầu chức năng chính xác (`FR-01`–`FR-40`) đối chiếu trực tiếp sang tài liệu `01-requirements-srs.md` để đảm bảo truy vết hai chiều toàn hệ thống.

---

### UC-01: Khám phá Trang giới thiệu Khách vãng lai (Guest Landing Page) & Chế độ Học thử
- **Tác nhân:** Chính: `ACT-01` (Khách vãng lai).
- **Yêu cầu liên quan:** `FR-01`, `FR-02`, `FR-03`, `FR-09`.
- **Ưu tiên:** Must Have.
- **Tiền điều kiện:** Người dùng chưa đăng nhập (`currentUser = null`) và truy cập URL gốc của ShiroKoto.
- **Luồng sự kiện chính:**
  1. Hệ thống hiển thị `GuestLandingView` (tông Midnight Navy + Chartreuse Lime) gồm 5 phân khu: Hero Carousel 3 cảnh (tự chuyển mỗi 9 giây), Lộ trình 5 cấp độ JLPT N5–N1, 4 Trụ cột trải nghiệm, Kho tài liệu & Cộng đồng, và CTA Đăng ký/Đăng nhập.
  2. Khách vãng lai tương tác với thanh điều hướng (Trang chủ, Lộ trình, Trải nghiệm, Thư viện, Tham gia) hoặc nhấn nút **Chọn nhanh khóa học** (`Search` icon) để mở thanh chọn cấp độ `N5`–`N1`.
  3. Khách vãng lai chọn một cấp độ (ví dụ `JLPT N4`) hoặc nhấn **"Xem trải nghiệm"** / một thẻ tính năng (`vocab`, `kanji`, `exams`, `ai-sensei`, `materials`, `community`).
  4. Hệ thống kích hoạt chế độ **Guest Preview** (`isGuestExploring = true`), đặt `selectedLevel` tương ứng, mở không gian làm việc giao diện sáng (Oasis Light Theme) tại đúng tab đích.
  5. Hiển thị thanh banner nhắc đăng nhập/đăng ký để lưu tiến độ vĩnh viễn.
- **Luồng rẽ nhánh & Ngoại lệ:**
  - **A1 (Mở Auth trực tiếp):** Khách nhấn *"Đăng nhập"* hoặc *"Bắt đầu học ngay"* → Hệ thống mở `AuthModal` (kích thước cố định `440px × 575px`, không nhảy layout) chuyển sang `UC-02` hoặc `UC-03`.
  - **E1 (Thao tác cần tài khoản trong Guest Preview):** Khi khách cố lưu thẻ SRS lâu dài, gửi bài viết diễn đàn, tải lên tài liệu hoặc thi thử tính điểm chính thức → Hệ thống chặn thao tác ghi và bật `AuthModal` mời đăng nhập/đăng ký, giữ nguyên ngữ cảnh tab đang xem.
- **Hậu điều kiện:** Khách trải nghiệm được các học liệu mẫu đúng cấp độ đã chọn mà không làm thay đổi dữ liệu CSDL chính.
- **Quy tắc nghiệp vụ:**
  - `UC-BR-01`: Mọi khách chưa đăng nhập bắt buộc vào `GuestLandingView` trước, không tự động đăng nhập tài khoản mẫu.
  - `UC-BR-02`: Ở chế độ Guest Preview, AI Sensei và Thi thử bị giới hạn chặt (chỉ xem trước hoặc tối đa 1 lượt dùng thử) để chống lạm dụng API.

---

### UC-02: Đăng ký tài khoản mới với Mã xác thực (CAPTCHA) & Thiết lập mục tiêu JLPT
- **Tác nhân:** Chính: `ACT-01` (Khách vãng lai).
- **Yêu cầu liên quan:** `FR-04`, `FR-08`.
- **Ưu tiên:** Must Have.
- **Tiền điều kiện:** Người dùng mở `AuthModal` ở tab **"Đăng ký"** (`authTab = "register"`).
- **Luồng sự kiện chính:**
  1. Hệ thống hiển thị biểu mẫu đăng ký (2 cột gọn gàng): Tên đăng nhập (`username`), Họ và tên (`displayName`), Email, Mục tiêu JLPT (`N5`–`N1`), Mật khẩu, Xác nhận mật khẩu, thanh đánh giá độ mạnh mật khẩu theo thời gian thực và ảnh **Mã xác thực (CAPTCHA)** vẽ trên `<canvas>` (kèm nút làm mới).
  2. Khách điền đầy đủ thông tin và nhập mã xác thực (6 ký tự, không phân biệt hoa/thường).
  3. Khách nhấn **"Đăng ký tài khoản"**.
  4. Hệ thống kiểm tra hợp lệ phía client và **phía server (kế hoạch nâng cấp MVC)**: định dạng email, độ dài/độ mạnh mật khẩu (tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số), trùng khớp xác nhận mật khẩu, tính duy nhất của `username` và `email`, và xác thực CAPTCHA.
  5. Hệ thống băm mật khẩu an toàn bằng `argon2id` hoặc `bcrypt` (thay cho lưu plaintext hiện tại ở client state), tạo bản ghi người dùng mới với `role = "user"`, `membership = "standard"`, `status = "active"`, `target_level = regTargetLevel`, `xp = 0`, `streak = 0`.
  6. Hệ thống khởi tạo phiên làm việc (HTTP-only JWT/Session cookie), đồng bộ `selectedLevel = regTargetLevel`, đóng `AuthModal` và chuyển vào Dashboard học viên.
- **Luồng rẽ nhánh & Ngoại lệ:**
  - **E1 (Trùng `username` hoặc `email`):** Trả lỗi `409 Conflict` kèm thông báo rõ ràng trường bị trùng, không xóa các trường đã nhập khác.
  - **E2 (Sai mã CAPTCHA):** Báo lỗi, tự động sinh mã CAPTCHA mới và xóa ô nhập CAPTCHA.
  - **E3 (Mật khẩu yếu hoặc không khớp):** Chặn gửi form, hiển thị tiêu chí chưa đạt ngay dưới ô mật khẩu.
- **Hậu điều kiện:** Tài khoản mới được lưu bền vững trong CSDL ở gói `standard`, người dùng được đăng nhập ngay với cấp độ JLPT mục tiêu đã chọn.
- **Quy tắc nghiệp vụ:**
  - `UC-BR-03`: Tuyệt đối không cho phép người dùng tự truyền tham số `role = "admin"` hay `membership = "pro"` trong payload đăng ký (chống Privilege Escalation).
  - `UC-BR-04`: Mỗi IP bị giới hạn tần suất đăng ký (Rate Limiting) để chống bot spam.

---

### UC-03: Đăng nhập hệ thống & Phân luồng Không gian làm việc theo Vai trò (RBAC)
- **Tác nhân:** Chính: `ACT-01`, `ACT-02`, `ACT-03`, `ACT-04`, `ACT-05`.
- **Yêu cầu liên quan:** `FR-05`, `FR-07`, `FR-08`.
- **Ưu tiên:** Must Have.
- **Tiền điều kiện:** Người dùng đã có tài khoản trong hệ thống và mở `AuthModal` ở tab **"Đăng nhập"**.
- **Luồng sự kiện chính:**
  1. Người dùng nhập Tên đăng nhập (hoặc Email) và Mật khẩu (có nút ẩn/hiện mật khẩu), sau đó nhấn **"Đăng nhập"** hoặc phím `Enter`.
  2. Frontend gửi yêu cầu `POST /api/auth/login` đến Backend Controller (nâng cấp từ kiểm tra mảng `systemUsers` trên client hiện tại).
  3. Backend tra cứu tài khoản, kiểm tra trạng thái `status`, đối chiếu mật khẩu băm (`bcrypt.compare` / `argon2.verify`).
  4. Nếu hợp lệ, Backend cấp Access Token + Refresh Token (lưu trong `HttpOnly; SameSite=Lax; Secure` cookie) và trả về hồ sơ người dùng (không kèm `password_hash`), cấp độ mục tiêu, thống kê `UserStats`, và quyền RBAC.
  5. Frontend nạp trạng thái người dùng, đóng `AuthModal`, hiển thị Không gian làm việc tương ứng:
     - Học viên (`role = "user"`): Dashboard, Học tập (Từ vựng, Kanji, Ngữ pháp, SRS), Luyện đề JLPT, AI Sensei, Kaiwa, Kho Tài liệu, Cộng đồng, Gói Premium, Companion Pet Kuri.
     - Quản trị viên (`role = "admin"`): Toàn bộ tính năng trên + mục **Quản trị hệ thống (Admin Panel)** và quyền Upload/Sửa/Xóa trong Kho Tài liệu.
- **Luồng rẽ nhánh & Ngoại lệ:**
  - **A1 (Đăng nhập OAuth Google/Facebook — mở rộng):** Người dùng chọn nhà cung cấp OAuth; hệ thống xác thực token OAuth2 server-side và liên kết/tạo mới tài khoản `provider = "google" | "facebook"`.
  - **E1 (Sai thông tin đăng nhập):** Trả thông báo chung *"Tên đăng nhập hoặc mật khẩu không chính xác"* (không tiết lộ tài khoản tồn tại hay không), tăng bộ đếm đăng nhập sai; nếu sai quá 5 lần trong 15 phút thì tạm khóa đăng nhập IP/tài khoản và ghi nhận sự kiện vào `SecurityReport`.
  - **E2 (Tài khoản bị khóa `status = "banned"`):** Từ chối đăng nhập (`403 Forbidden`), hiển thị lý do tài khoản đang bị vô hiệu hóa và hướng dẫn liên hệ quản trị viên.
  - **E3 (Hệ thống đang ở chế độ Bảo trì `maintenanceMode = true`):** Chỉ cho phép `ACT-05` (Admin) đăng nhập; các học viên nhận màn hình thông báo bảo trì.
- **Hậu điều kiện:** Phiên đăng nhập an toàn được thiết lập; dữ liệu học tập của người dùng được tải từ CSDL.
- **Quy tắc nghiệp vụ:**
  - `UC-BR-05`: Không hiển thị mật khẩu mẫu (như thông báo cũ *"Mẹo test: dùng '123456'"* trong `src/App.tsx`) trên môi trường chuẩn hóa.

---

### UC-04: Khôi phục mật khẩu bằng mã xác thực OTP qua SMTP (3 bước)
- **Tác nhân:** Chính: `ACT-01` (Người dùng quên mật khẩu). Phụ: `EXT-02` (SMTP Mail Server / `Nodemailer`).
- **Yêu cầu liên quan:** `FR-06`.
- **Ưu tiên:** Must Have.
- **Tiền điều kiện:** Người dùng đã có tài khoản với email hợp lệ và chọn **"Quên mật khẩu?"** tại `AuthModal`.
- **Luồng sự kiện chính:**
  1. **Bước 1/3 — Yêu cầu OTP (`authTab = "forgot"`):** Người dùng nhập địa chỉ Email đã đăng ký và nhấn **"Gửi mã xác thực"**.
  2. Backend (`POST /api/auth/forgot-password` / `/api/auth/send-otp`) kiểm tra email tồn tại trong CSDL, áp dụng giới hạn gửi lại (tối đa **1 lần / 60 giây**, **3 lần / 15 phút** và **5 lần / giờ / email**).
  3. **Backend tự sinh mã OTP 6 chữ số ngẫu nhiên an toàn (`crypto.randomInt`)** — khắc phục lỗ hổng hiện tại nơi client tự sinh OTP và gửi lên `/api/auth/send-otp` — lưu bản băm của OTP cùng `expires_at = NOW() + 5 phút` và `attempts = 0` vào bảng `otp_verifications` / Redis.
  4. Backend gọi `EXT-02` (SMTP thật nếu có biến môi trường `SMTP_HOST/USER/PASS`, hoặc Ethereal ở môi trường dev) gửi email mẫu thương hiệu **ShiroKoto — Nihongo Academy** (thay thế mẫu cũ ghi "Nihongo Master").
  5. **Bước 2/3 — Xác thực OTP (`authTab = "verify"`):** Giao diện hiển thị 6 ô nhập số (hỗ trợ tự nhảy ô, Backspace, và dán Ctrl+V toàn bộ 6 số). Người dùng nhập mã và nhấn **"Xác thực"**.
  6. Backend đối chiếu mã OTP, kiểm tra còn hạn và số lần thử `<= 5`. Nếu đúng, đánh dấu OTP đã dùng và cấp `resetToken` ngắn hạn (10 phút).
  7. **Bước 3/3 — Đặt lại mật khẩu (`authTab = "reset"`):** Người dùng nhập Mật khẩu mới (có kiểm tra độ mạnh), Xác nhận mật khẩu mới và nhấn **"Cập nhật mật khẩu"**.
  8. Backend kiểm tra `resetToken`, băm mật khẩu mới, cập nhật CSDL, thu hồi toàn bộ phiên đăng nhập cũ (Refresh Tokens) và thông báo thành công, chuyển về tab Đăng nhập.
- **Luồng rẽ nhánh & Ngoại lệ:**
  - **A1 (Gửi lại mã OTP):** Hết 60 giây đếm ngược, người dùng nhấn **"Gửi lại"** → Backend vô hiệu hóa OTP cũ và phát hành OTP mới có TTL 5 phút.
  - **E1 (Email không tồn tại):** Trả phản hồi trung tính tránh dò quét email (hoặc thông báo rõ ở chế độ nội bộ theo cấu hình), không gửi mail.
  - **E2 (OTP sai hoặc hết hạn > 5 phút):** Tăng `attempts`; nếu sai quá 5 lần thì vô hiệu hóa OTP hiện tại, yêu cầu gửi mã mới và ghi cảnh báo bảo mật mức `warning`.
  - **E3 (Lỗi kết nối SMTP):** Ghi log lỗi máy chủ, trả mã `503` thân thiện mời người dùng thử lại sau.
- **Hậu điều kiện:** Mật khẩu mới được lưu dạng băm an toàn; mã OTP bị hủy vĩnh viễn; người dùng đăng nhập được bằng mật khẩu mới.
- **Quy tắc nghiệp vụ:**
  - `UC-BR-06`: Mã OTP **bắt buộc** được sinh và xác minh ở phía server; tuyệt đối không trả mã OTP về HTTP response trên môi trường production.

---

### UC-05: Chuyển đổi cấp độ khóa học JLPT (N5–N1) đồng bộ toàn cục mọi phân hệ
- **Tác nhân:** Chính: `ACT-01` (Preview), `ACT-02..04` (Học viên), `ACT-05` (Admin).
- **Yêu cầu liên quan:** `FR-09`, `FR-10`.
- **Ưu tiên:** Must Have.
- **Tiền điều kiện:** Người dùng đang ở bất kỳ màn hình nào trong Không gian học tập (Dashboard, Từ vựng, Kanji, Ngữ pháp, SRS, Thi thử JLPT, Kaiwa, Kho Tài liệu).
- **Luồng sự kiện chính:**
  1. Người dùng nhấn vào Bộ chuyển đổi cấp độ khóa học toàn cục (**Global JLPT Course Switcher**: `N5`, `N4`, `N3`, `N2`, `N1`) nằm cố định trên thanh điều hướng chính (Header/Sidebar).
  2. Hệ thống cập nhật trạng thái toàn cục `selectedLevel` (Context/Store), đồng thời lưu ưu tiên cấp độ vào hồ sơ người dùng (`PATCH /api/users/me/preferences`) và `localStorage` cho chế độ offline/preview.
  3. Hệ thống tự động phát sự kiện đồng bộ đến **toàn bộ các phân hệ đang mở và sắp mở**:
     - **Dashboard:** Cập nhật biểu đồ tiến độ % Từ vựng, Kanji, Ngữ pháp, số thẻ SRS đến hạn và mục tiêu theo cấp độ mới.
     - **Từ vựng (Vocab Hub & Swipe Deck):** Lọc bộ từ theo `jlpt_level`, đặt lại danh sách Bài học (`Bài 1..25` cho N5, `26..50` cho N4, `51..75` cho N3, `76..100` cho N2, `101..125` cho N1) về `"all"`.
     - **Kanji Library:** Tải danh sách Kanji thuộc cấp độ mới và cập nhật thống kê số chữ đã học.
     - **Ngữ pháp (Grammar Hub):** Lọc các mẫu cấu trúc ngữ pháp của cấp độ mới và đặt lại bộ lọc bài học.
     - **SRS Review:** Tùy chọn lọc hàng đợi ôn tập theo cấp độ đang chọn (hoặc Tất cả cấp độ).
     - **Trung tâm Ôn luyện & Thi thử JLPT:** Tự động nạp bộ đề luyện kỹ năng (Goi, Kanji, Bunpou ★, Dokkai, Choukai) và Đề thi tổng hợp tương ứng cấp độ mới.
     - **Kaiwa & Kho Tài liệu:** Tự động lọc danh sách tình huống hội thoại Kaiwa và tài liệu học tập theo `jlptLevel` tương ứng (kèm nút chuyển về `ALL` khi cần).
     - **Companion Pet Kuri:** Cập nhật lời nhắc và câu hỏi đố vui phù hợp cấp độ mới.
  4. Hiển thị thông báo toast xác nhận *"Đã chuyển toàn bộ không gian học sang JLPT [Level]"*.
- **Luồng rẽ nhánh & Ngoại lệ:**
  - **E1 (Đang làm bài thi thử tính giờ):** Nếu người dùng đổi cấp độ khi `examActive = true` → Hiển thị hộp thoại xác nhận *"Đổi cấp độ sẽ hủy bài thi đang làm. Bạn có chắc chắn không?"*. Nếu chọn Hủy thì giữ nguyên cấp độ cũ.
  - **E2 (Chưa có dữ liệu của cấp độ mới ở bộ nhớ đệm):** Frontend hiển thị skeleton loading và gọi API phân trang theo cấp độ mới (`GET /api/v1/vocabulary?level=N3...`).
- **Hậu điều kiện:** Toàn bộ 8+ phân hệ học tập hiển thị đồng nhất dữ liệu của cùng một cấp độ JLPT được chọn, không xảy ra tình trạng lệch cấp độ giữa các tab.
- **Quy tắc nghiệp vụ:**
  - `UC-BR-07`: `selectedLevel` là nguồn chân lý duy nhất (Single Source of Truth) về cấp độ JLPT trong toàn phiên học; mọi phân hệ con không được giữ bản sao độc lập bị lệch khi cấp độ toàn cục thay đổi.

---

### UC-06: Học từ vựng bằng Bộ thẻ kéo thả (Vocab Swipe Deck) & Tự động đẩy vào SM-2 SRS
- **Tác nhân:** Chính: `ACT-02..04` (Học viên), `ACT-01` (Preview giới hạn). Phụ: `EXT-03` (Web Speech TTS).
- **Yêu cầu liên quan:** `FR-12`, `FR-13`, `FR-16`, `FR-22`.
- **Ưu tiên:** Must Have.
- **Tiền điều kiện:** Người dùng truy cập phân hệ **Từ vựng (Vocab Hub)** ở chế độ **Thẻ kéo thả (Swipe Deck)** và cấp độ hiện tại có ít nhất 1 từ chưa hoàn thành trong phiên.
- **Luồng sự kiện chính:**
  1. Hệ thống tải chồng thẻ từ vựng theo `selectedLevel`, bài học (`lesson`) hoặc bộ lọc (từ mới / chưa thuộc / từ đã import) và hiển thị thẻ trên cùng với mặt trước (Từ Kanji/Kana, nút loa phát âm TTS `ja-JP`, nhãn JLPT & Bài học).
  2. Người dùng có thể chạm/nhấp vào thẻ (hoặc phím `Space`) để lật xem mặt sau: cách đọc Hiragana/Furigana, nghĩa tiếng Việt & tiếng Anh, câu ví dụ kèm phiên âm và bản dịch, từ đồng nghĩa/trái nghĩa, ghi chú.
  3. Người dùng **nhấn giữ chuột hoặc chạm ngón tay và kéo thẻ** (Pointer/Touch Events, hỗ trợ cả chuột desktop và cảm ứng mobile):
     - Khi kéo sang **phải** (`deltaX > +threshold`, mặc định `>= 90px`): Thẻ nghiêng theo góc tỉ lệ thuận, hiện nhãn xanh **"ĐÃ THUỘC (Mastered)"**. Khi thả tay, thẻ bay ra khỏi màn hình bên phải.
     - Khi kéo sang **trái** (`deltaX < -threshold`, mặc định `<= -90px`): Thẻ nghiêng sang trái, hiện nhãn cam/đỏ **"CHƯA THUỘC → ÔN SRS"**. Khi thả tay, thẻ bay ra khỏi màn hình bên trái.
  4. Hệ thống xử lý kết quả ngay lập tức (Optimistic UI + gọi API `POST /api/v1/vocab/swipe`):
     - **Trường hợp kéo phải (Đã thuộc):** Đánh dấu trạng thái từ là `mastered`, tăng chỉ số `wordsLearned`, cộng `+10 XP`, ghi nhật ký học trong ngày (`studyHistory`). Nếu từ đang có trong SRS ở trạng thái yếu, cập nhật nhẹ chu kỳ hoặc giữ nguyên lịch ôn định kỳ.
     - **Trường hợp kéo trái (Chưa thuộc):** Đánh dấu từ là `learning`, **tự động tạo hoặc đặt lại (reset) thẻ tương ứng trong hàng đợi SM-2 SRS** (`repetition = 0`, `interval = 1`, `efactor = 2.50`, `next_review_date = NOW()` để đến hạn ôn ngay), và thông báo badge số thẻ SRS tăng lên.
  5. Hệ thống chuyển mượt sang thẻ kế tiếp cho đến hết phiên, sau đó hiển thị màn hình **Tổng kết phiên Swipe** (số từ Đã thuộc, số từ đã chuyển sang SM-2 SRS, tổng XP nhận được, nút *"Ôn ngay các từ chưa thuộc trong SRS"*).
- **Luồng rẽ nhánh & Ngoại lệ:**
  - **A1 (Kéo chưa đủ ngưỡng):** Nếu người dùng thả tay khi `|deltaX| < 90px` → Thẻ đàn hồi mượt (spring animation) về vị trí trung tâm, không ghi nhận kết quả.
  - **A2 (Thao tác bằng nút bấm / bàn phím):** Người dùng nhấn nút **"Chưa thuộc"** / mũi tên trái `←` hoặc **"Đã thuộc"** / mũi tên phải `→` để thay thế thao tác kéo thả (đáp ứng khả năng tiếp cận WCAG).
  - **A3 (Hoàn tác — Undo):** Trong vòng 5 giây sau khi quẹt, người dùng nhấn **"Hoàn tác"** (`Ctrl+Z`) → Thẻ vừa quẹt quay lại đầu chồng thẻ và hoàn nguyên trạng thái/SRS tương ứng.
  - **E1 (Mất kết nối mạng):** Lưu thao tác quẹt vào hàng đợi cục bộ (`offline queue`) và đồng bộ lên server khi có mạng trở lại.
- **Hậu điều kiện:** Trạng thái thuộc/chưa thuộc của từng từ được lưu bền vững; toàn bộ từ kéo trái xuất hiện trong phân hệ SM-2 SRS không trùng lặp.
- **Quy tắc nghiệp vụ:**
  - `UC-BR-08`: Khóa duy nhất `(user_id, item_type, item_id)` trong bảng SRS đảm bảo kéo trái nhiều lần cùng một từ không tạo ra các thẻ SRS trùng lặp, mà chỉ đưa `next_review_date` về hiện tại và `repetition = 0`.
  - `UC-BR-09`: Hỗ trợ cả chế độ xem **Danh sách/Bảng** song song với chế độ **Swipe Deck** để người học linh hoạt tra cứu.

---

### UC-07: Nạp nhanh Từ vựng / Kanji / Ngữ pháp hàng loạt (Excel / CSV / JSON / Paste / AI OCR)
- **Tác nhân:** Chính: `ACT-02..04` (Học viên — vào kho cá nhân), `ACT-05` (Admin — vào kho hệ thống). Phụ: `EXT-01` (Gemini AI), `EXT-04` (File Import Parsers).
- **Yêu cầu liên quan:** `FR-14`, `FR-15`, `FR-31`, `FR-32`.
- **Ưu tiên:** Must Have.
- **Tiền điều kiện:** Người dùng đã đăng nhập và mở modal/công cụ **"Nhập nhanh Học liệu"** tại Từ vựng, Kanji hoặc Ngữ pháp.
- **Luồng sự kiện chính:**
  1. Người dùng chọn phương thức nạp dữ liệu:
     - **Tải tệp Excel (`.xlsx`/`.xls`) hoặc CSV (`.csv`):** Có nút tải file mẫu chuẩn (`template.xlsx` / `template.csv`).
     - **Nhập trực tiếp JSON:** Dán mảng JSON đúng cấu trúc `Vocabulary` / `Kanji` / `Grammar`.
     - **Dán danh sách văn bản nhanh (Quick Paste):** Dán nhiều dòng dạng `漢字 [tab/phẩy/hai chấm] ひらがな [tab/phẩy] Nghĩa tiếng Việt`.
     - **Quét ảnh bằng AI OCR (`/api/gemini/scan-vocab`):** Tải lên ảnh chụp trang sách/bảng từ vựng → Gemini AI trích xuất danh sách từ kèm Hiragana, nghĩa Việt/Anh, ví dụ, JLPT level, tags.
     - **Trích xuất từ tài liệu PDF/DOCX/XLSX (`/api/gemini/parse-document`):** Tải file hoặc dán đoạn văn bản → Gemini AI (có fallback `localHeuristicParser` nếu API lỗi) bóc tách Từ vựng / Ngữ pháp / Câu hỏi.
  2. Hệ thống phân tích đầu vào, tự động gắn cấp độ mặc định theo `selectedLevel` và bài học (`lesson`) nếu thiếu, đồng thời phát hiện các mục **trùng lặp** với kho hiện có và các dòng **lỗi định dạng**.
  3. Hệ thống hiển thị **Bảng xem trước (Preview & Inline Editor)**: cho phép người dùng sửa từng ô (từ, Hiragana, nghĩa, cấp độ, bài học), xóa dòng không mong muốn, hoặc chọn *"Ghi đè / Bỏ qua mục trùng"*.
  4. Người dùng nhấn **"Xác nhận nạp tất cả"** (và tùy chọn tick *"Tự động thêm vào hàng đợi SM-2 SRS"*).
  5. Backend lưu hàng loạt trong một giao dịch (bulk transaction), trả về thống kê: số mục thêm mới, số mục cập nhật, số mục bỏ qua.
- **Luồng rẽ nhánh & Ngoại lệ:**
  - **E1 (File sai định dạng / hỏng / vượt quá 10MB):** Hệ thống từ chối trước khi xử lý, hiển thị thông báo lỗi cụ thể về định dạng/dung lượng.
  - **E2 (Gemini AI quá hạn mức hoặc mất kết nối khi parse tài liệu):** Hệ thống tự động thử chuỗi model dự phòng và chuyển sang `localHeuristicParser`, đồng thời gắn nhãn cảnh báo *"Trích xuất bằng chế độ dự phòng — vui lòng rà soát lại"* để người dùng chỉnh sửa trên bảng Preview.
  - **E3 (Học viên Standard vượt hạn mức AI OCR/ngày):** Hiển thị thông báo hạn mức và gợi ý chuyển sang nhập Excel/CSV/Paste miễn phí hoặc nâng cấp gói.
- **Hậu điều kiện:** Các mục học liệu hợp lệ được thêm vào kho của người dùng/hệ thống, hiển thị ngay trong Swipe Deck / Thư viện mà không cần tải lại trang.
- **Quy tắc nghiệp vụ:**
  - `UC-BR-10`: Mọi dữ liệu nhập từ người dùng thường chỉ thuộc phạm vi cá nhân (`owner_user_id`), chỉ Admin (`ACT-05`) mới có quyền xuất bản vào kho học liệu chuẩn toàn hệ thống (`owner_user_id = NULL`).
  - `UC-BR-11`: Văn bản gửi cho AI Parser được cắt ngưỡng an toàn (tối đa 30.000 ký tự/lượt) để bảo vệ hiệu năng server và chi phí token.

---

### UC-08: Tra cứu Thư viện Kanji (N5–N1), Bộ thủ, Xem hoạt ảnh nét & Tập viết Canvas
- **Tác nhân:** Chính: `ACT-02..04` (Học viên), `ACT-01` (Preview). Phụ: `EXT-03` (Web Speech TTS).
- **Yêu cầu liên quan:** `FR-17`, `FR-18`, `FR-19`.
- **Ưu tiên:** Must Have.
- **Tiền điều kiện:** Người dùng mở phân hệ **Thư viện Kanji (`kanji`)**; danh sách đã đồng bộ theo `selectedLevel` (N5–N1).
- **Luồng sự kiện chính:**
  1. Hệ thống hiển thị lưới thẻ Kanji đầy đủ của cấp độ đang chọn kèm bộ lọc theo **Từ khóa** (chữ Hán, âm Hán Việt, nghĩa tiếng Việt/Anh, âm On/Kun), **Bộ thủ (`radicals`)**, **Số nét (`stroke_count`)** và trạng thái đã học.
  2. Người dùng chọn một chữ Kanji để xem chi tiết: chữ Kanji cỡ lớn, âm **Onyomi**, âm **Kunyomi**, nghĩa tiếng Việt & tiếng Anh, bộ thủ cấu thành, số nét, danh sách **Từ ghép thực tế (`examples`)** kèm nút nghe phát âm TTS, và nút **"Thêm vào SRS"**.
  3. Người dùng nhấn **"Xem thứ tự nét"** → Hệ thống chạy hoạt ảnh vẽ từng nét SVG (`strokes_path`) theo đúng quy tắc bút thuận Nhật Bản (có điều chỉnh tốc độ và phát lại).
  4. Người dùng chuyển sang **Bảng tập viết Canvas (`Writing Pad`)**: vẽ trực tiếp bằng chuột hoặc cảm ứng/bút stylus trên lưới ô vuông chữ thập chuẩn Nhật (có chế độ bật/tắt nét mờ hướng dẫn dưới nền, nút Hoàn tác nét cuối, Xóa bảng).
  5. Người dùng nhấn **"Đánh dấu đã thuộc Kanji"** → Hệ thống ghi nhận tiến độ `kanjiLearned`, cộng `+15 XP` và cập nhật thanh tiến độ cấp độ.
- **Luồng rẽ nhánh & Ngoại lệ:**
  - **A1 (Chưa có dữ liệu `strokes_path` chi tiết):** Hệ thống hiển thị chữ nền mờ (tracing template) cùng số nét để người học vẫn tập viết được trên Canvas mà không báo lỗi trắng.
  - **E1 (Lệch tọa độ cảm ứng trên thiết bị di động):** Canvas tự động chuẩn hóa tỷ lệ `devicePixelRatio` và quy đổi tọa độ `getBoundingClientRect()` (khắc phục lỗi lệch nét di động được phản ánh trong `FeedbackReport` hiện tại).
- **Hậu điều kiện:** Tiến độ Kanji và thẻ SRS (nếu thêm) được đồng bộ vào hồ sơ người dùng.
- **Quy tắc nghiệp vụ:**
  - `UC-BR-12`: Kho Kanji chuẩn hóa hỗ trợ tra cứu đầy đủ 5 cấp độ JLPT (N5 ~100 chữ, N4 ~300 chữ, N3 ~650 chữ, N2 ~1.000 chữ, N1 ~2.000 chữ theo lộ trình nạp dữ liệu).

---

### UC-09: Học và Quản lý Ngữ pháp JLPT (N5–N1) kèm So sánh & Đánh dấu tiến độ
- **Tác nhân:** Chính: `ACT-02..04` (Học viên), `ACT-01` (Preview). Phụ: `EXT-03` (Web Speech TTS).
- **Yêu cầu liên quan:** `FR-20`, `FR-21`.
- **Ưu tiên:** Must Have.
- **Tiền điều kiện:** Người dùng truy cập phân hệ **Ngữ pháp (`grammar`)**.
- **Luồng sự kiện chính:**
  1. Hệ thống hiển thị danh sách mẫu ngữ pháp đồng bộ theo `selectedLevel` (`N5`–`N1`), hỗ trợ tìm kiếm theo mẫu câu, nghĩa tiếng Việt, và lọc theo trạng thái (*Tất cả / Chưa học / Đã học / Đã lưu yêu thích*).
  2. Người dùng mở một mẫu ngữ pháp để xem chi tiết: Công thức kết hợp (`usage`), Giải thích sắc thái tiếng Việt (`explanation`), danh sách câu ví dụ (Nhật – Furigana/Hiragana – Việt – Anh) có nút nghe phát âm TTS, và bảng **So sánh ngữ pháp dễ nhầm (`comparisons`)**.
  3. Người dùng nhấn **"Đánh dấu đã hoàn thành"** (`toggleLearnedGrammar`) → Hệ thống lưu trạng thái đã học, tăng `grammarLearned`, cộng `+25 XP` (chỉ cộng 1 lần cho mỗi mẫu để tránh farm XP bằng cách bật/tắt liên tục).
  4. Người dùng có thể nhấn **Bookmark (Yêu thích)** để ghim mẫu câu cần ôn lại, hoặc nhấn **"Hỏi AI Sensei về mẫu này"** để mở nhanh `UC-14` với ngữ cảnh điền sẵn.
- **Luồng rẽ nhánh & Ngoại lệ:**
  - **A1 (Bỏ đánh dấu đã học):** Hệ thống gỡ trạng thái `learned` và trừ lại số đếm tiến độ nhưng giữ lịch sử XP chuẩn xác theo quy tắc chống gian lận.
- **Hậu điều kiện:** Trạng thái `learned` và `bookmarked` của từng mẫu ngữ pháp được lưu bền vững vào CSDL.
- **Quy tắc nghiệp vụ:**
  - `UC-BR-13`: Mỗi mẫu ngữ pháp chỉ được thưởng XP hoàn thành một lần duy nhất (`xp_awarded = true`).

---

### UC-10: Ôn tập thông minh lặp lại ngắt quãng SM-2 SRS & Ôn tập phản xạ nhanh (Quick Review)
- **Tác nhân:** Chính: `ACT-02..04` (Học viên). Phụ: `EXT-03` (Web Speech TTS).
- **Yêu cầu liên quan:** `FR-22`, `FR-23`, `FR-24`.
- **Ưu tiên:** Must Have.
- **Tiền điều kiện:** Học viên có ít nhất 1 thẻ trong danh sách SRS đến hạn ôn (`next_review_date <= NOW()`) hoặc mở modal **Quick Review** (`QuickReviewModal.tsx`).
- **Luồng sự kiện chính (SM-2 SRS):**
  1. Hệ thống truy vấn các thẻ SRS đến hạn của học viên (có thể lọc theo `selectedLevel` hoặc tất cả cấp độ, loại `vocab`/`kanji`/`grammar`/`custom`), hiển thị số thẻ cần ôn hôm nay.
  2. Hệ thống hiển thị mặt trước thẻ (từ/Kanji, nút phát âm TTS). Người dùng cố gắng nhớ lại nghĩa rồi nhấn lật thẻ (hoặc phím `Space`).
  3. Mặt sau hiện cách đọc, nghĩa Việt/Anh, ví dụ. Người dùng tự đánh giá mức độ nhớ qua 4 nút (hoặc phím tắt `1`–`4`): **Again (`q=1`)**, **Hard (`q=3`)**, **Good (`q=4`)**, **Easy (`q=5`)**.
  4. Backend/Service tính toán lịch ôn tiếp theo theo **thuật toán SM-2**:
     - Nếu `Again`: `repetition = 0`, `interval = 1` ngày (hoặc đưa lại vào cuối phiên hiện tại sau 10 phút), không tăng độ dễ.
     - Nếu `Hard / Good / Easy`:
       - `rep == 0` → `interval = 1` ngày;
       - `rep == 1` → `interval = 6` ngày;
       - `rep >= 2` → `interval = ceil(interval * efactor)`;
       - `repetition = rep + 1`;
       - `efactor' = max(1.30, round(efactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)), 2))`.
     - `next_review_date = NOW() + interval ngày`.
  5. Hệ thống cập nhật trực tiếp bản ghi trong bảng `srs_reviews` (`last_grade ∈ {1, 3, 4, 5}`, `interval`, `repetition`, `efactor`, `next_review_date`), ghi nhận XP và thống kê ngày vào `daily_study_logs`, cộng XP (`+5 XP` cho Again, `+15 XP` cho mức đạt) và duy trì chuỗi ngày học (`streak`).
- **Luồng rẽ nhánh & Ngoại lệ:**
  - **A1 (Ôn tập phản xạ nhanh — Quick Review Modal):** Người dùng cấu hình bộ lọc (Cấp độ N5–N1, Bài học, Nguồn từ AI/Hệ thống, Số lượng 5–30 từ), lật thẻ 3D (có tùy chọn tự động phát âm khi lật), đánh dấu *"Đã thuộc làu"* / *"Chưa thuộc"*. Kết thúc phiên nhận báo cáo tỷ lệ thuộc, `+50 XP`, và tùy chọn đẩy các từ *"Chưa thuộc"* trực tiếp vào SM-2 SRS.
  - **A2 (Không còn thẻ đến hạn):** Hiển thị màn hình chúc mừng hoàn thành mục tiêu hôm nay, lịch dự báo số thẻ đến hạn 7 ngày tới, và nút chuyển sang học từ mới ở Swipe Deck hoặc Quick Review.
- **Hậu điều kiện:** Lịch ôn tập SM-2 của từng thẻ được cập nhật chính xác theo khoa học ghi nhớ dài hạn và đồng bộ đa thiết bị.
- **Quy tắc nghiệp vụ:**
  - `UC-BR-14`: Hệ số `efactor` luôn bị chặn dưới ở `1.30` để tránh thẻ bị kẹt chu kỳ 1 ngày vô hạn.

---

### UC-11: Luyện tập chuyên sâu từng kỹ năng JLPT (Goi, Kanji, Ngữ pháp & Dạng bài dấu sao ★)
- **Tác nhân:** Chính: `ACT-02..04` (Học viên).
- **Yêu cầu liên quan:** `FR-25`, `FR-26`, `FR-08`.
- **Ưu tiên:** Must Have.
- **Tiền điều kiện:** Học viên đã đăng nhập, mở **Trung tâm Ôn luyện & Thi thử JLPT (`exams`)** ở cấp độ `selectedLevel` được phép theo gói thành viên.
- **Luồng sự kiện chính:**
  1. Học viên chọn chế độ **"Luyện theo dạng bài (Skill Practice)"** và chọn một trong các phân môn chuẩn JLPT:
     - **Từ vựng (文字・語彙 — Goi):** Cách đọc Kanji, viết Kanji từ Hiragana, điền từ theo ngữ cảnh, từ đồng nghĩa, cách dùng từ.
     - **Kanji chuyên sâu:** Nhận diện mặt chữ, âm On/Kun và từ ghép trong câu.
     - **Ngữ pháp (文法 — Bunpou):** Chọn dạng ngữ pháp đúng vào chỗ trống, Ngữ pháp trong đoạn văn, và đặc biệt **Dạng bài sắp xếp câu dấu sao (`★` Mondai)**: hiển thị câu có 4 chỗ trống `___ ___ ★ ___` cùng 4 mảnh ghép kéo-thả hoặc bấm chọn theo thứ tự để xác định vị trí mảnh rơi vào dấu `★`.
  2. Học viên tùy chọn số câu (5 / 10 / 20 câu) và chế độ phản hồi (*Giải thích ngay sau từng câu* hoặc *Chấm sau khi nộp*).
  3. Học viên làm bài; với dạng bài `★`, hệ thống hiển thị trực quan câu hoàn chỉnh sau khi ghép để người học kiểm tra ngữ điệu tự nhiên.
  4. Hệ thống chấm điểm, hiển thị lời giải chi tiết bằng tiếng Việt cho cả đáp án đúng lẫn phân tích lý do sai của các phương án nhiễu.
  5. Học viên có thể bấm **"Lưu câu sai vào sổ ôn / SRS"** ngay tại màn hình giải thích.
- **Luồng rẽ nhánh & Ngoại lệ:**
  - **E1 (Vượt phạm vi cấp độ của gói thành viên):** Học viên Standard chọn N4–N1 hoặc Plus chọn N2–N1 → Hệ thống hiển thị thông báo quyền lợi gói và nút chuyển sang `UC-18` (Gói Premium), đồng thời vẫn cho làm thử 1 bộ mẫu giới thiệu.
- **Hậu điều kiện:** Kết quả luyện tập kỹ năng và danh sách lỗi sai được lưu vào thống kê điểm mạnh/điểm yếu theo từng Mondai của học viên.
- **Quy tắc nghiệp vụ:**
  - `UC-BR-15`: Dạng bài sắp xếp dấu sao `★` phải lưu trữ cả chuỗi thứ tự đúng `[i1, i2, i3, i4]` lẫn chỉ số vị trí dấu `★` để chấm điểm chính xác và hiển thị câu hoàn chỉnh trong phần giải thích.

---

### UC-12: Luyện Đọc hiểu song ngữ (Dokkai) & Nghe hiểu (Choukai) chuẩn JLPT
- **Tác nhân:** Chính: `ACT-02..04` (Học viên). Phụ: `EXT-03` (Web Speech / Audio Player), `EXT-04` (Audio Storage).
- **Yêu cầu liên quan:** `FR-27`, `FR-28`.
- **Ưu tiên:** Must Have.
- **Tiền điều kiện:** Học viên truy cập **Trung tâm Ôn luyện JLPT** và chọn phân môn **Đọc hiểu (読解 — Dokkai)** hoặc **Nghe hiểu (聴解 — Choukai)** ở cấp độ hiện tại.
- **Luồng sự kiện chính:**
  - **Nhánh A — Đọc hiểu & Dịch song ngữ (Dokkai):**
    1. Hệ thống hiển thị bố cục chia đôi (Split View): bên trái là đoạn văn tiếng Nhật (chia dạng Đoạn ngắn / Đoạn trung / Đoạn dài / Tìm kiếm thông tin), bên phải là các câu hỏi trắc nghiệm liên quan.
    2. Người học có thể bật/tắt **Furigana** hỗ trợ đọc (tắt mặc định ở chế độ luyện thi chuẩn), highlight từ khóa trong bài.
    3. Sau khi nộp bài, học viên bật chế độ **Dịch song ngữ từng câu/đoạn (Bilingual Translation View)**: đối chiếu từng câu tiếng Nhật với bản dịch tiếng Việt chuẩn xác, tô sáng dẫn chứng trong đoạn văn tương ứng với từng câu hỏi, kèm danh sách từ vựng quan trọng trong bài đọc để lưu nhanh sang SRS.
  - **Nhánh B — Nghe hiểu (Choukai):**
    1. Hệ thống nạp bài nghe theo dạng đề JLPT (Hiểu chủ đề, Hiểu điểm chính, Hiểu khái quát, Phản hồi nhanh) sử dụng tệp âm thanh chuẩn (`audio_url` từ Storage) hoặc giọng đọc Web Speech API (`ja-JP`) dự phòng khi chưa có file ghi âm.
    2. Cung cấp trình phát âm thanh với nút Phát/Tạm dừng, điều chỉnh tốc độ (`0.8x` / `1.0x` / `1.2x`), tua lại 5 giây (ở chế độ luyện tập; khóa tua ở chế độ thi thật).
    3. Sau khi trả lời và nộp bài, người học mở **Kịch bản hội thoại (Audio Script)** kèm bản dịch tiếng Việt song ngữ và phần tô sáng câu chốt đáp án.
- **Luồng rẽ nhánh & Ngoại lệ:**
  - **E1 (Không tải được tệp audio từ Storage):** Trình phát tự động fallback sang đọc kịch bản (`audio_script`) bằng Web Speech API (`ja-JP`) và thông báo cho học viên.
  - **E2 (Trình duyệt chặn autoplay audio):** Hiển thị nút **"Bấm để bắt đầu phát âm thanh"** rõ ràng thay vì phát lỗi im lặng.
- **Hậu điều kiện:** Điểm số Dokkai/Choukai, câu trả lời sai và các từ vựng lưu mới được ghi nhận vào hồ sơ học viên.
- **Quy tắc nghiệp vụ:**
  - `UC-BR-16`: Bản dịch song ngữ (Dokkai) và Audio Script (Choukai) bị ẩn trong lúc làm bài thi tính giờ, chỉ mở sau khi học viên nộp bài (hoặc bật chế độ "Học & Dịch" trong luyện tập tự do).

---

### UC-13: Thi thử JLPT tổng hợp có đếm ngược thời gian (Full Timed Mock Exam N5–N1), Chấm điểm & Ôn lỗi sai
- **Tác nhân:** Chính: `ACT-02..04` (Học viên). Phụ: `EXT-03` (Audio/TTS).
- **Yêu cầu liên quan:** `FR-29`, `FR-08`.
- **Ưu tiên:** Must Have.
- **Tiền điều kiện:** Học viên đã đăng nhập, chọn đề thi thử thuộc `selectedLevel` phù hợp hạng thành viên (Standard: N5; Plus: N5–N3; Pro: N5–N1).
- **Luồng sự kiện chính:**
  1. Học viên chọn một đề thi thử (Full Mock Exam hoặc Mini Mock Exam 15–30 phút) và nhấn **"Bắt đầu làm bài"**.
  2. Hệ thống kiểm tra quyền gói thành viên, tạo phiên thi `exam_attempt` (trạng thái `in_progress`), khởi động đồng hồ đếm ngược (ví dụ chuẩn cấu trúc JLPT từng phần hoặc thời lượng đề thi) và hiển thị bản đồ câu hỏi (Question Navigator: Đã làm / Chưa làm / Đánh dấu cờ xem lại).
  3. Học viên chọn đáp án từng câu qua các phần: Kiến thức ngôn ngữ (Từ vựng/Kanji/Ngữ pháp ★), Đọc hiểu (Dokkai), Nghe hiểu (Choukai). Hệ thống tự động lưu nháp câu trả lời định kỳ tránh mất bài khi tải lại trang.
  4. Học viên nhấn **"Nộp bài"** (có cảnh báo nếu còn câu bỏ trống) hoặc hệ thống tự động thu bài khi đồng hồ về `00:00`.
  5. Backend chấm điểm chính xác trên server (tránh lộ `correctIndex` trên trình duyệt khi đang thi), tính tổng điểm thang chuẩn **0–180 điểm** (hoặc thang 100 cho Mini Test), kiểm tra **điểm liệt từng phần thi** theo chuẩn JLPT, và đánh giá **Đạt (Goukaku) / Chưa đạt**.
  6. Hệ thống lưu đầy đủ bản ghi `ExamAttempt` (điểm từng phần, tổng thời gian làm, toàn bộ đáp án đã chọn, danh sách `incorrectQuestions`) vào CSDL và cộng XP.
  7. Học viên mở tab **"Lịch sử thi & Ôn lỗi sai"** để xem lại chi tiết bài làm, lọc riêng các câu sai kèm lời giải thích, và nhấn **"Luyện lại toàn bộ câu sai"** hoặc **"Đẩy vào SRS"**.
- **Luồng rẽ nhánh & Ngoại lệ:**
  - **E1 (Mất kết nối mạng ngay lúc nộp bài):** Lưu tạm bài làm vào `localStorage`, hiển thị nút *"Thử nộp lại"* và tự động nộp ngay khi có mạng.
  - **E2 (Học viên thoát trang giữa chừng):** Hệ thống hiển thị cảnh báo rời trang (`beforeunload`); nếu đóng thật, cho phép tiếp tục bài thi trong thời gian còn lại.
- **Hậu điều kiện:** Kết quả thi thử và nhật ký câu sai được lưu vĩnh viễn trên CSDL, cập nhật biểu đồ năng lực trên Dashboard.
- **Quy tắc nghiệp vụ:**
  - `UC-BR-17`: Đáp án đúng (`correctIndex`) và lời giải (`explanation`) chỉ được trả về từ Backend sau khi trạng thái phiên thi chuyển thành `submitted`.
  - `UC-BR-18`: Quy tắc điểm liệt chuẩn JLPT được áp dụng cho Full Mock Exam (ví dụ N5/N4: tổng ≥ 80/180 hoặc 90/180, mỗi phần ≥ 38/120 và 19/60; N3/N2/N1: tổng ≥ 95/90/100 và mỗi phần ≥ 19/60).

---

### UC-14: Hỏi đáp, Giải thích ngữ pháp & Sửa câu tiếng Nhật cùng Trợ lý AI Sensei 24/7
- **Tác nhân:** Chính: `ACT-02..04` (Học viên). Phụ: `EXT-01` (Google Gemini AI).
- **Yêu cầu liên quan:** `FR-30`, `FR-08`.
- **Ưu tiên:** Must Have.
- **Tiền điều kiện:** Học viên đã đăng nhập và mở tab **AI Sensei (`ai-sensei`)**.
- **Luồng sự kiện chính:**
  1. Hệ thống tải danh sách các phiên hội thoại gần đây từ CSDL (`ai_chat_sessions`) và hiển thị thanh trạng thái hạn mức lượt hỏi hôm nay theo gói thành viên (Standard: 3 lượt/ngày, Plus: 20 lượt/ngày, Pro: Không giới hạn) kèm các nút gợi ý nhanh (*Phân biệt ngữ pháp*, *Sửa câu tiếng Nhật*, *Giải thích Kanji*, *Dịch đoạn văn*).
  2. Học viên nhập câu hỏi (hoặc chọn gợi ý nhanh) và nhấn Gửi.
  3. Backend kiểm tra hạn mức lượt hỏi trên server (không chỉ đếm trên biến React state `aiMessageCount` như hiện tại), lưu tin nhắn người dùng và gọi `POST /api/gemini/tutor` kèm ngữ cảnh lịch sử hội thoại và `selectedLevel` của học viên.
  4. `AiController.tutorChat` kết nối Gemini AI (có chuỗi fallback model `gemini-2.5-flash` → `1.5-flash` → `2.0-flash-exp`), nhận câu trả lời định dạng Markdown rõ ràng (giải thích tiếng Việt, cấu trúc, ví dụ có Hiragana, bản dịch).
  5. Backend lưu phản hồi AI vào CSDL, tăng bộ đếm quota ngày và trả kết quả về giao diện hiển thị đẹp mắt (bảng, khối trích dẫn, nút sao chép, nút nghe phát âm TTS cho câu tiếng Nhật).
- **Luồng rẽ nhánh & Ngoại lệ:**
  - **E1 (Vượt hạn mức gói Standard / Plus):** Backend trả mã `429 Too Many Requests` kèm thông báo nâng cấp gói Plus/Pro và nút điều hướng sang tab **Gói Học Premium**.
  - **E2 (Lỗi kết nối Gemini API hoặc hết API Key quota):** Hiển thị thông báo lỗi thân thiện, không trừ lượt hỏi của học viên, cung cấp nút *"Thử lại"*.
- **Hậu điều kiện:** Toàn bộ phiên trò chuyện được lưu bền vững trong CSDL để học viên tra cứu lại trên mọi thiết bị.
- **Quy tắc nghiệp vụ:**
  - `UC-BR-19`: Bộ đếm quota AI được kiểm soát và reset mỗi ngày (00:00 giờ Việt Nam `UTC+7`) ở phía server dựa trên `user_id` và `membership`.

---

### UC-15: Luyện phản xạ hội thoại Kaiwa theo kịch bản (TTS / Ghi âm phản xạ / Đánh giá)
- **Tác nhân:** Chính: `ACT-02..04` (Học viên). Phụ: `EXT-03` (Web Speech TTS & STT), `EXT-01` (Gemini AI — nâng cấp chấm câu tự do).
- **Yêu cầu liên quan:** `FR-33`, `FR-09`.
- **Ưu tiên:** Should Have.
- **Tiền điều kiện:** Học viên truy cập phân hệ **Luyện Kaiwa (`kaiwa`)**.
- **Luồng sự kiện chính:**
  1. Hệ thống tải danh sách kịch bản hội thoại từ CSDL lọc theo `selectedLevel` (`N5`–`N1`) (kèm ngữ cảnh, nhân vật, điểm ngữ pháp trọng tâm) — thay thế danh sách hardcode và gỡ bỏ tab tạo SQL Server thừa trong bản cũ `KaiwaPractice.tsx`.
  2. Học viên chọn bài học, bật/tắt tùy chọn *"Tự động phát âm câu hỏi của nhân vật"*.
  3. Nhân vật AI mở lời bằng tiếng Nhật (kèm Furigana và nghĩa tiếng Việt ẩn/hiện tùy chọn), đồng thời khởi động **Đồng hồ đo tốc độ phản xạ** (độ chính xác `0.1s`).
  4. Học viên phản hồi theo một trong 3 cách:
     - Chọn một trong các **Câu trả lời gợi ý** theo sắc thái (*Thân mật / Lịch sự / Trang trọng*).
     - Tự gõ câu trả lời tiếng Nhật vào ô nhập liệu.
     - Nhấn nút **Micro ghi âm giọng nói** (dùng Web Speech `SpeechRecognition` `ja-JP` thật để chuyển giọng nói thành văn bản).
  5. Hệ thống dừng đồng hồ phản xạ, chấm điểm phản xạ (dựa trên tốc độ: `≤ 1.5s` xuất sắc 100đ, `≤ 3.0s` tốt 95đ, `> 6.0s` cần cải thiện 80đ) kết hợp đánh giá ngữ pháp & sắc thái (dùng Gemini AI chấm câu tự gõ/nói đối với gói Plus/Pro), mở hộp thoại phản hồi, thưởng XP và chuyển sang lượt hội thoại tiếp theo.
  6. Hoàn thành toàn bộ lượt hội thoại, hệ thống lưu điểm phiên Kaiwa vào CSDL và gợi ý chế độ **Shadowing** (nghe và nhắc lại cả đoạn).
- **Luồng rẽ nhánh & Ngoại lệ:**
  - **E1 (Trình duyệt không hỗ trợ Web Speech STT hoặc bị từ chối quyền Micro):** Hiển thị thông báo hướng dẫn cấp quyền hoặc chuyển mượt sang chế độ gõ văn bản / chọn câu gợi ý.
- **Hậu điều kiện:** Lịch sử thực hành Kaiwa, điểm phản xạ và XP được lưu vào hồ sơ học viên.
- **Quy tắc nghiệp vụ:**
  - `UC-BR-20`: Loại bỏ hoàn toàn phần sinh mã T-SQL (`mssql` / `KaiwaLearn`) khỏi giao diện người dùng cuối ở `KaiwaPractice.tsx`, chuyển dữ liệu bài học Kaiwa về CSDL hợp nhất của ShiroKoto.

---

### UC-16: Quản lý, Tải lên / Tải xuống tệp thực tế & Trích xuất từ vựng từ Kho Tài liệu
- **Tác nhân:** Chính: `ACT-02..04` (Học viên — xem, tải xuống, trích xuất học liệu cá nhân), `ACT-05` (Admin — upload, chỉnh sửa, xóa kho tài liệu hệ thống). Phụ: `EXT-04` (File Storage Server), `EXT-01` (Gemini AI Parser).
- **Yêu cầu liên quan:** `FR-34`, `FR-35`, `FR-32`.
- **Ưu tiên:** Must Have.
- **Tiền điều kiện:** Người dùng truy cập phân hệ **Kho Tài liệu (`materials`)**.
- **Luồng sự kiện chính:**
  - **Nhánh A — Upload tài liệu thực tế (Admin / Học viên tải tài liệu cá nhân):**
    1. Người dùng chọn hoặc kéo thả tệp từ máy tính (`.pdf`, `.xlsx`, `.xls`, `.csv`, `.docx`, `.mp3`, `.wav`, `.png`, `.jpg`), điền Tiêu đề, Cấp độ JLPT (`ALL`/`N5`–`N1`), Danh mục (`Từ vựng`, `Ngữ pháp`, `Kanji`, `Đề thi`, `Giáo trình`, `Kaiwa`), Mô tả.
    2. Hệ thống kiểm tra định dạng (MIME type + magic bytes) và dung lượng theo ngưỡng chuẩn hóa: **Tài liệu học tập (PDF/DOCX/XLSX/CSV) ≤ 25 MB**, **Ảnh OCR ≤ 10 MB**, **Audio nghe hiểu/Kaiwa ≤ 50 MB**.
    3. Frontend gửi `multipart/form-data` lên `POST /api/v1/materials/upload` (loại bỏ hoàn toàn cơ chế chuyển thành Base64 DataURL lưu trong `localStorage` của bản cũ `StudyMaterials.tsx`).
    4. Backend lưu tệp vật lý an toàn vào File Storage (`EXT-04`), sinh đường dẫn lưu trữ (`storage_key`), trích xuất trước văn bản nền (nếu là PDF/DOCX/XLSX) và lưu metadata vào bảng `study_materials`.
  - **Nhánh B — Tìm kiếm, Xem trước & Tải xuống thực tế:**
    1. Học viên tìm kiếm theo từ khóa, lọc theo Cấp độ JLPT (tự đồng bộ từ `selectedLevel`, có nút chuyển `ALL`) và Danh mục.
    2. Học viên nhấn **"Xem trước"** (PDF viewer / bảng Excel preview) hoặc nhấn **"Tải xuống"** (`GET /api/v1/materials/:id/download`).
    3. Backend kiểm tra quyền truy cập, tăng nguyên tử `download_count = download_count + 1` và stream đúng tệp gốc nhị phân về trình duyệt (không sinh tệp `.txt` tóm tắt giả lập).
  - **Nhánh C — Trích xuất Từ vựng / Ngữ pháp trực tiếp từ tài liệu:**
    1. Trên một tài liệu PDF/DOCX/XLSX, học viên nhấn **"Trích xuất từ vựng vào bộ thẻ"**.
    2. Hệ thống tái sử dụng pipeline `UC-07` (`/api/gemini/parse-document`), mở bảng Preview cho học viên kiểm duyệt và nạp thẳng vào bộ thẻ Từ vựng / SM-2 SRS cá nhân.
- **Luồng rẽ nhánh & Ngoại lệ:**
  - **E1 (Tệp vượt dung lượng tối đa hoặc chứa định dạng nguy hiểm `.exe`, `.js`, `.html`):** Server từ chối với mã `400/413` và hiển thị cảnh báo đỏ rõ ràng.
  - **E2 (Tệp vật lý không tìm thấy trên Storage):** Trả mã `404` và thông báo quản trị viên kiểm tra tính toàn vẹn kho lưu trữ.
- **Hậu điều kiện:** Tệp gốc được lưu an toàn trên Storage, học viên tải đúng tệp thật 100%, số lượt tải được ghi nhận chính xác trong CSDL.
- **Quy tắc nghiệp vụ:**
  - `UC-BR-21`: Không bao giờ lưu chuỗi nhị phân/Base64 của file tải lên vào `localStorage` hay cột TEXT trong CSDL quan hệ.
  - `UC-BR-22`: Tên tệp lưu trên ổ đĩa/Storage được chuẩn hóa bằng UUID để chống tấn công Path Traversal.

---

### UC-17: Tham gia Diễn đàn Cộng đồng học viên & Gửi Phản hồi / Báo cáo lỗi
- **Tác nhân:** Chính: `ACT-02..04` (Học viên), `ACT-01` (Chỉ xem diễn đàn & gửi góp ý ẩn danh), `ACT-05` (Kiểm duyệt).
- **Yêu cầu liên quan:** `FR-36`, `FR-39`.
- **Ưu tiên:** Should Have.
- **Tiền điều kiện:** Người dùng truy cập phân hệ **Cộng đồng (`community`)** hoặc biểu mẫu **Góp ý & Báo lỗi**.
- **Luồng sự kiện chính:**
  1. Người dùng xem danh sách bài viết cộng đồng (phân trang, tìm kiếm, lọc theo thẻ `#N5`..`#N1`, `#NgữPháp`, `#KinhNghiệmThi`, `#TàiLiệu`).
  2. Học viên đã đăng nhập nhấn **"Tạo bài viết mới"**, nhập Tiêu đề, Nội dung, Thẻ phân loại và đăng lên CSDL (`POST /api/v1/community/posts`).
  3. Học viên tương tác bằng cách nhấn **Thích (Like/Unlike)** và viết **Bình luận (Comment)** trên bài viết; tác giả bài viết hoặc Admin có quyền sửa/xóa bài viết vi phạm.
  4. Khi gặp lỗi hệ thống, sai sót kiến thức hoặc lỗ hổng bảo mật, người dùng mở biểu mẫu **Gửi Phản hồi (`FeedbackReport`)**, chọn loại (`feedback` / `bug` / `contribution` / `security_question`), nhập tiêu đề, nội dung và gửi về server (`POST /api/v1/feedback`).
  5. Hệ thống lưu phiếu góp ý ở trạng thái `received` và hiển thị ngay trong hàng đợi xử lý của Admin (`UC-19`).
- **Luồng rẽ nhánh & Ngoại lệ:**
  - **E1 (Nội dung chứa mã độc XSS hoặc spam liên tục):** Backend lọc/sanitize nội dung đầu vào và áp dụng rate-limit (tối đa 5 bài/giờ).
  - **E2 (Khách vãng lai nhấn Đăng bài/Bình luận):** Bật `AuthModal` yêu cầu đăng nhập.
- **Hậu điều kiện:** Bài viết, lượt thích, bình luận và phiếu phản hồi được lưu đồng nhất trong CSDL.
- **Quy tắc nghiệp vụ:**
  - `UC-BR-23`: Mỗi người dùng chỉ được Thích tối đa 1 lần cho mỗi bài viết (ràng buộc `UNIQUE (post_id, user_id)`).

---

### UC-18: Xem & Nâng cấp gói thành viên Premium (Standard / Plus / Pro) và Tương tác Bạn đồng hành Kuri
- **Tác nhân:** Chính: `ACT-02..04` (Học viên). Phụ: `EXT-03` (Web Speech TTS).
- **Yêu cầu liên quan:** `FR-37`, `FR-11`, `FR-08`.
- **Ưu tiên:** Should Have.
- **Tiền điều kiện:** Học viên đã đăng nhập, truy cập tab **Gói Học Premium (`subscription`)** hoặc tương tác với widget **Bạn đồng hành Kuri (`CompanionPet`)**.
- **Luồng sự kiện chính:**
  - **Nhánh A — Xem & Nâng cấp gói thành viên:**
    1. Hệ thống hiển thị bảng so sánh rõ ràng 3 gói **Standard (Miễn phí)**, **Star Plus**, và **Pro VIP** (quyền lợi JLPT N5–N1, hạn mức AI Sensei, OCR/Tài liệu, Kaiwa, Companion Kuri).
    2. Học viên chọn gói muốn nâng cấp (`plus` hoặc `pro`) và chu kỳ thanh toán (Tháng / Năm).
    3. Hệ thống tạo giao dịch đăng ký (`subscription_transactions` trạng thái `pending`), hiển thị thông tin thanh toán / cổng thanh toán giả lập hoặc tích hợp cổng thanh toán (VNPay/MoMo/Chuyển khoản QR trong tương lai).
    4. Khi giao dịch được xác nhận thành công (webhook / xác nhận đối soát server-side — thay cho tự đổi state `membership` trực tiếp trên client như hiện tại), Backend cập nhật `membership`, `membership_expires_at`, lưu lịch sử giao dịch và mở khóa tức thì quyền lợi mới cho học viên.
  - **Nhánh B — Tương tác Bạn đồng hành Kuri (Gamification):**
    1. Widget chú chó Kuri hiển thị góc màn hình, phản ánh tiến độ học (`overallPercent`), chuỗi `streak`, cấp độ `selectedLevel` và phụ kiện theo gói (⚪ Standard, ⭐ Plus, 👑 Pro VIP).
    2. Học viên nhấn vào Kuri để thực hiện hành động: *Cùng học bài (`study`)*, *Cho đi ngủ (`sleep`)*, *Xoa đầu (`pet` — Plus/Pro)*, *Cho ăn Taiyaki (`feed` — Pro)*, *Đố vui nhanh (`quiz` — Pro)*.
    3. Khi trả lời đúng câu đố vui, Kuri phát âm thanh vui vẻ (`Yatta!` qua TTS), tăng chỉ số tim (`heartCount`) và khích lệ học viên.
- **Luồng rẽ nhánh & Ngoại lệ:**
  - **A1 (Học viên chọn Hủy gia hạn / Hạ về Standard):** Hệ thống xác nhận việc hủy tự động gia hạn; quyền lợi vẫn giữ đến hết chu kỳ đã thanh toán hoặc hạ cấp ngay theo yêu cầu xác nhận.
  - **E1 (Học viên Standard/Plus nhấn tính năng khóa trên Kuri):** Kuri thông báo thân thiện về yêu cầu gói Plus/Pro kèm liên kết nhanh đến trang Premium.
- **Hậu điều kiện:** Trạng thái gói thành viên và giao dịch được lưu chuẩn hóa trong CSDL; tên gói thống nhất tuyệt đối là `standard` | `plus` | `pro` (sửa lỗi lệch `"gold"` trong `server/controllers/dbController.ts` hiện tại).
- **Quy tắc nghiệp vụ:**
  - `UC-BR-24`: Mọi thay đổi gói thành viên bắt buộc đi qua kiểm chứng server-side và ghi lịch sử giao dịch (`subscription_transactions`), không chấp nhận client tự ghi đè trường `membership`.

---

### UC-19: Quản trị Người dùng, Phân quyền RBAC, Xử lý Báo cáo Góp ý & Giám sát Bảo mật
- **Tác nhân:** Chính: `ACT-05` (Quản trị viên).
- **Yêu cầu liên quan:** `FR-38`, `FR-39`, `FR-40`, `FR-08`.
- **Ưu tiên:** Must Have.
- **Tiền điều kiện:** Quản trị viên đã đăng nhập với `role = "admin"` và mở **Admin Panel (`admin-panel`)**.
- **Luồng sự kiện chính:**
  1. **Quản lý Người dùng:** Admin xem danh sách toàn bộ tài khoản (tìm kiếm, lọc theo vai trò, gói thành viên, trạng thái), thực hiện: Khóa/Mở khóa tài khoản (`active` ↔ `banned`), nâng/hạ gói thành viên (`standard`/`plus`/`pro`), cấp/thu hồi quyền quản trị, xuất danh sách CSV (có UTF-8 BOM).
  2. **Xử lý Báo cáo Góp ý (`FeedbackReport`):** Admin xem danh sách phản hồi/báo lỗi/câu hỏi bảo mật, cập nhật trạng thái xử lý (`received` → `in_progress` → `done`) và ghi chú phản hồi.
  3. **Giám sát Bảo mật (`SecurityReport`):** Admin theo dõi nhật ký sự kiện bảo mật thời gian thực (đăng nhập sai nhiều lần, nghi vấn SQLi/XSS, vượt rate-limit, mức `info`/`warning`/`critical`), lọc theo mức độ nghiêm trọng và đánh dấu đã xử lý (`isRead = true`).
  4. Mọi thao tác quản trị nhạy cảm tự động ghi nhận hợp nhất vào bảng `system_audit_logs` (phân loại qua `log_category`: `'security'`, `'maintenance'`, `'admin_action'`) kèm `actor_user_id`, `action`, `created_at`.
- **Luồng rẽ nhánh & Ngoại lệ:**
  - **E1 (Admin cố tự khóa tài khoản của chính mình hoặc xóa Admin duy nhất cuối cùng):** Backend từ chối thao tác (`400 Bad Request`) để tránh mất quyền kiểm soát hệ thống.
  - **E2 (Người dùng thường gọi trực tiếp API Admin):** Middleware RBAC trả `403 Forbidden` và ghi nhận sự kiện bảo mật mức `warning`.
- **Hậu điều kiện:** Thay đổi phân quyền/trạng thái có hiệu lực ngay lập tức (thu hồi token của tài khoản vừa bị `banned`).
- **Quy tắc nghiệp vụ:**
  - `UC-BR-25`: Mọi endpoint `/api/v1/admin/*` bắt buộc đi qua lớp xác thực JWT/Session và kiểm tra `role === "admin"` ở phía Backend.

---

### UC-20: Giám sát Trạng thái CSDL, Quản trị Ngân hàng Học liệu & Chế độ Bảo trì Hệ thống
- **Tác nhân:** Chính: `ACT-05` (Quản trị viên). Phụ: `EXT-04` (Storage & Backup).
- **Yêu cầu liên quan:** `FR-40`, `FR-14`, `FR-25`, `FR-29`.
- **Ưu tiên:** Should Have.
- **Tiền điều kiện:** Quản trị viên đã đăng nhập và mở khu vực **Hệ thống & Dữ liệu** trong **Admin Panel**.
- **Luồng sự kiện chính:**
  1. **Giám sát sức khỏe hệ thống & CSDL:** Admin xem trạng thái kết nối DBMS chính thức (chuyển đổi từ mô hình bulk `sync-all` sang RESTful CRUD trực tiếp + kiểm tra healthcheck độ trễ thật), số lượng bản ghi từng bảng cốt lõi, dung lượng Storage đã dùng và trạng thái kết nối Gemini AI / SMTP.
  2. **Quản trị Ngân hàng Học liệu & Đề thi JLPT:** Admin thực hiện CRUD (Thêm/Sửa/Xóa/Import hàng loạt) đối với Từ vựng chuẩn, Kanji chuẩn, Ngữ pháp chuẩn, Kịch bản Kaiwa và Ngân hàng câu hỏi JLPT (đủ 5 dạng Goi, Kanji, Bunpou ★, Dokkai, Choukai) theo từng cấp độ `N5`–`N1`.
  3. **Bật / Tắt Chế độ Bảo trì (`maintenanceMode`):** Admin bật chế độ bảo trì kèm thông báo hiển thị cho học viên (lưu trong cấu hình server-side thay vì chỉ state React), ghi nhận vào bảng hợp nhất `system_audit_logs` với `log_category = 'maintenance'`. Khi bảo trì hoàn tất, Admin tắt chế độ để mở lại hệ thống.
  4. **Sao lưu & Xuất báo cáo:** Admin kích hoạt xuất bản sao lưu dữ liệu hoặc xuất báo cáo CSV (Từ vựng, Người dùng, Lịch sử thi).
- **Luồng rẽ nhánh & Ngoại lệ:**
  - **E1 (CSDL chính mất kết nối):** Dashboard hiển thị trạng thái `disconnected` kèm mã lỗi chi tiết và cảnh báo đỏ; hệ thống bảo vệ dữ liệu không ghi đè mất mát.
- **Hậu điều kiện:** Trạng thái bảo trì, ngân hàng học liệu chuẩn và nhật ký vận hành được cập nhật nhất quán trên toàn hệ thống.
- **Quy tắc nghiệp vụ:**
  - `UC-BR-26`: Loại bỏ hoàn toàn cơ chế giả lập độ trễ ngẫu nhiên (`Math.random()`) và cơ chế client đẩy toàn bộ dữ liệu bằng `POST /api/db/sync-all` khi chuyển sang kiến trúc MVC + CSDL mới.

---
## 4. Bộ User Stories Hoàn chỉnh theo Epic (EP-01 đến EP-09)

Bộ User Stories gồm **9 Epic (`EP-01`–`EP-09`)** và **48 User Stories (`US-01`–`US-48`)**, tuân thủ chuẩn *"Là một **[vai trò]**, tôi muốn **[hành động]**, để **[giá trị]**"* kèm Tiêu chí chấp nhận (Acceptance Criteria — AC) kiểm thử được.

---

### EP-01: Trải nghiệm Khách vãng lai, Xác thực & Bảo mật tài khoản

#### US-01: Khám phá Trang giới thiệu ShiroKoto (Guest Landing Page)
> **Là một** Khách vãng lai (`ACT-01`), **tôi muốn** xem trang giới thiệu trực quan về lộ trình JLPT N5–N1 và các tính năng cốt lõi của ShiroKoto, **để** hiểu rõ giá trị nền tảng trước khi đăng ký tài khoản.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Truy cập gốc khi chưa đăng nhập luôn mở `GuestLandingView` với nhận diện thương hiệu thống nhất **ShiroKoto — Nihongo Academy** (không hiển thị tên thương hiệu cũ).
  - [ ] Hero Carousel gồm 3 slide tự động chuyển mỗi 9 giây, có thanh điều hướng số `01 / 02 / 03` và giữ ảnh nền sắc nét (chỉ áp dụng blur có chọn lọc phía sau cột chữ).
  - [ ] Hiển thị đầy đủ 5 chặng lộ trình JLPT (`N5`–`N1`) và 4 thẻ trải nghiệm chính (`Từ vựng Swipe & SRS`, `Kanji & Tập viết`, `Luyện đề JLPT`, `AI Sensei & Kaiwa`).
  - [ ] Thanh **Chọn nhanh khóa học (Quick Jump)** hoạt động mượt trên cả desktop và mobile.

#### US-02: Trải nghiệm Chế độ Học thử (Guest Preview) có điều hướng an toàn
> **Là một** Khách vãng lai (`ACT-01`), **tôi muốn** vào học thử nhanh theo cấp độ JLPT mong muốn mà chưa cần đăng ký, **để** trực tiếp kiểm chứng giao diện và chất lượng học liệu.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Nhấn vào bất kỳ thẻ cấp độ (`N5`–`N1`) hoặc thẻ tính năng nào sẽ mở không gian học tập ở chế độ `Guest Preview` với đúng `selectedLevel` và `targetTab`.
  - [ ] Hiển thị banner rõ ràng cho biết đang ở chế độ xem thử (không lưu tiến độ vĩnh viễn) cùng nút Đăng nhập/Đăng ký nhanh.
  - [ ] Các thao tác ghi dữ liệu (lưu SRS bền vững, đăng bài diễn đàn, thi thử tính điểm chính thức) kích hoạt `AuthModal` mà không làm mất vị trí trang hiện tại.

#### US-03: Đăng ký tài khoản mới kèm CAPTCHA & Chọn mục tiêu JLPT
> **Là một** Khách vãng lai (`ACT-01`), **tôi muốn** tạo tài khoản học viên kèm chọn mục tiêu JLPT và mã xác thực chống spam, **để** bắt đầu lưu trữ hành trình học tiếng Nhật cá nhân.
- **Tiêu chí chấp nhận (AC):**
  - [ ] `AuthModal` giữ kích thước khung cố định (`440px × 575px`), không bị co giãn/nhảy layout khi chuyển qua lại giữa các tab Đăng nhập / Đăng ký / Quên mật khẩu / OTP / Đặt lại mật khẩu.
  - [ ] Kiểm tra hợp lệ cả client & server: `username` duy nhất, `email` hợp lệ và duy nhất, mật khẩu tối thiểu 8 ký tự kèm thanh đo độ mạnh, xác nhận mật khẩu khớp, mã CAPTCHA chính xác.
  - [ ] Mật khẩu được băm bằng `argon2id` hoặc `bcrypt` trên server trước khi lưu CSDL; tài khoản mới mặc định có `role = "user"` và `membership = "standard"`.
  - [ ] Sau khi đăng ký thành công, cấp độ toàn cục `selectedLevel` tự động đặt bằng mục tiêu JLPT vừa chọn.

#### US-04: Đăng nhập an toàn & Phân luồng phiên theo RBAC
> **Là một** Học viên hoặc Quản trị viên (`ACT-02..05`), **tôi muốn** đăng nhập bằng tài khoản của mình và được giữ phiên an toàn, **để** truy cập đúng không gian làm việc và dữ liệu cá nhân.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Xác thực qua `POST /api/auth/login` kiểm tra mật khẩu băm trên server và phát hành Access/Refresh Token qua `HttpOnly` Cookie.
  - [ ] Gỡ bỏ hoàn toàn dữ liệu mật khẩu plaintext trên frontend và thông báo gợi ý mật khẩu test cũ.
  - [ ] Tài khoản ở trạng thái `banned` bị từ chối đăng nhập (`403`) kèm thông báo rõ ràng.
  - [ ] Nhập sai mật khẩu quá 5 lần/15 phút bị giới hạn tốc độ (Rate Limit) và ghi nhận vào nhật ký bảo mật `SecurityReport`.

#### US-05: Quên mật khẩu & Đặt lại mật khẩu qua mã OTP 6 chữ số (SMTP)
> **Là một** Học viên (`ACT-02..04`), **tôi muốn** khôi phục mật khẩu bằng mã OTP 6 chữ số gửi về email, **để** lấy lại quyền truy cập an toàn khi quên mật khẩu.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Quy trình 3 bước rõ ràng (`Bước 1/3: Nhập email` → `Bước 2/3: Nhập 6 ô OTP` hỗ trợ tự nhảy ô & dán Ctrl+V → `Bước 3/3: Nhập mật khẩu mới`).
  - [ ] Mã OTP được **sinh ngẫu nhiên an toàn ở Backend**, lưu dạng băm có thời hạn `TTL = 5 phút`, tối đa 5 lần nhập sai và cooldown gửi lại 60 giây.
  - [ ] Email gửi qua `Nodemailer` sử dụng mẫu thương hiệu **ShiroKoto — Nihongo Academy** (hỗ trợ SMTP thực và Ethereal fallback ở môi trường dev).
  - [ ] Sau khi đặt lại mật khẩu thành công, toàn bộ phiên đăng nhập cũ bị thu hồi và mã OTP bị hủy ngay lập tức.

#### US-06: Quản lý hồ sơ cá nhân & Mật khẩu
> **Là một** Học viên (`ACT-02..04`), **tôi muốn** cập nhật tên hiển thị, ảnh đại diện, mục tiêu JLPT mặc định và đổi mật khẩu, **để** cá nhân hóa tài khoản và giữ an toàn thông tin.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Học viên thay đổi được `displayName`, `avatarUrl` (upload ảnh giới hạn `<= 2MB`), `targetLevel` và lưu trực tiếp lên CSDL.
  - [ ] Chức năng đổi mật khẩu yêu cầu nhập đúng mật khẩu hiện tại trước khi lưu mật khẩu mới dạng băm.
  - [ ] Có nút Đăng xuất thu hồi Refresh Token trên server và quay về `GuestLandingView`.

---

### EP-02: Điều hướng, Đồng bộ khóa học JLPT N5–N1 & Bảng điều khiển tiến độ

#### US-07: Bộ chuyển đổi cấp độ khóa học JLPT toàn cục (Global Level Switcher)
> **Là một** Học viên (`ACT-02..04`), **tôi muốn** chọn cấp độ khóa học (`N5`–`N1`) tại một vị trí duy nhất trên thanh điều hướng và thấy mọi phân hệ tự động cập nhật theo, **để** tập trung đúng lộ trình thi JLPT mà không phải lọc lại nhiều lần.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Bộ chọn `N5 | N4 | N3 | N2 | N1` hiển thị cố định trên thanh điều hướng chính ở mọi màn hình trong Workspace.
  - [ ] Khi thay đổi `selectedLevel`, tất cả các phân hệ (Dashboard, Từ vựng, Kanji, Ngữ pháp, SRS, Luyện đề JLPT, Kaiwa, Tài liệu, Companion Pet Kuri) đồng bộ dữ liệu ngay lập tức.
  - [ ] Các bộ lọc con theo bài học (`selectedVocabLesson`, `selectedGrammarLesson`) tự động reset hợp lệ theo dải bài của cấp độ mới (`N5: 1-25`, `N4: 26-50`, `N3: 51-75`, `N2: 76-100`, `N1: 101-125`).
  - [ ] Nếu đang trong bài thi thử tính giờ, hệ thống bật hộp thoại xác nhận trước khi đổi cấp độ.

#### US-08: Bảng điều khiển Tổng quan tiến độ học tập (Dashboard)
> **Là một** Học viên (`ACT-02..04`), **tôi muốn** xem bức tranh tổng thể về tiến độ học Từ vựng, Kanji, Ngữ pháp, số thẻ SRS đến hạn, chuỗi ngày học (Streak) và lịch sử học trong tuần, **để** biết mình cần ôn gì ngay hôm nay.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Hiển thị chính xác % hoàn thành Từ vựng, Kanji, Ngữ pháp theo đúng `selectedLevel` hiện tại.
  - [ ] Hiển thị thẻ hành động nhanh: *"Ôn ngay X thẻ SRS đến hạn"*, *"Tiếp tục Swipe từ vựng"*, *"Làm nhanh Mini Test JLPT"*.
  - [ ] Hiển thị biểu đồ thời lượng/XP học tập 7 ngày gần nhất từ dữ liệu `daily_study_logs` thực trong CSDL.

#### US-09: Giao diện sáng đồng nhất Oasis Light Theme & Hỗ trợ thiết bị di động
> **Là một** Học viên (`ACT-02..04`), **tôi muốn** toàn bộ các màn hình học tập bên trong có giao diện sáng dịu mắt, chữ Nhật sắc nét và hiển thị tốt trên cả máy tính lẫn điện thoại, **để** học liên tục nhiều giờ mà không mỏi mắt.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Đồng bộ phong cách **Oasis Light Theme** sang tất cả component hiện đang còn nền tối lệch tông (`StudyMaterials.tsx`, `KaiwaPractice.tsx`, `QuickReviewModal.tsx`).
  - [ ] Đảm bảo tương phản màu chữ đạt chuẩn WCAG 2.1 AA (`>= 4.5:1`), hỗ trợ đầy đủ font chữ Nhật UTF-8 (Hiragana, Katakana, Kanji, Furigana).
  - [ ] Layout responsive không tràn ngang trên viewport từ `375px` (mobile) đến `1440px+` (desktop).

#### US-10: Hỗ trợ phím tắt học nhanh & Tải dữ liệu phân trang mượt mà
> **Là một** Học viên học tập chuyên sâu (`ACT-02..04`), **tôi muốn** thao tác lật thẻ/chấm điểm bằng bàn phím và chuyển tab không bị giật lag khi kho từ có hàng nghìn mục, **để** duy trì tốc độ ôn tập cao.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Hỗ trợ phím tắt chuẩn hóa (`Space`: lật thẻ, `←/→`: quẹt trái/phải, `1-4`: chấm SRS Again/Hard/Good/Easy, `R`: phát âm lại).
  - [ ] Các API danh sách Từ vựng, Kanji, Ngữ pháp hỗ trợ phân trang (`page`, `limit`), lọc server-side theo `level`, `lesson`, `search` thay vì tải nguyên mảng lớn vào bộ nhớ một lần.

---

### EP-03: Học Từ vựng Kéo thả (Swipe Deck) & Nhập liệu nhanh đa nguồn

#### US-11: Học Từ vựng bằng Bộ thẻ kéo thả vật lý (Vocab Swipe Deck)
> **Là một** Học viên (`ACT-02..04`), **tôi muốn** nhấn giữ và kéo thẻ từ vựng sang phải khi đã thuộc hoặc sang trái khi chưa thuộc, **để** phân loại nhanh vốn từ một cách trực quan và tạo hứng thú học tập.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Hỗ trợ đầy đủ thao tác giữ-kéo bằng chuột (Mouse/Pointer) và cảm ứng (Touch) với hiệu ứng xoay nghiêng mượt theo độ lệch `deltaX`.
  - [ ] Khi kéo vượt ngưỡng phải (`>= +90px`) hiển thị nhãn xanh **"Đã thuộc"**; thả tay đánh dấu từ `mastered`, cộng `+10 XP` và chuyển thẻ kế tiếp.
  - [ ] Khi kéo vượt ngưỡng trái (`<= -90px`) hiển thị nhãn cam/đỏ **"Chưa thuộc → SRS"**; thả tay đánh dấu `learning` và **tự động đưa vào hàng đợi SM-2 SRS** đến hạn ôn ngay.
  - [ ] Thả tay khi chưa đạt ngưỡng thì thẻ đàn hồi về giữa; có nút bấm thay thế và nút **Hoàn tác (Undo)** trong 5 giây.

#### US-12: Lật thẻ chi tiết, Phát âm TTS & Chế độ xem Danh sách Từ vựng
> **Là một** Học viên (`ACT-02..04`), **tôi muốn** xem chi tiết cách đọc Hiragana, nghĩa Việt/Anh, ví dụ, đồng nghĩa/trái nghĩa và nghe phát âm chuẩn Nhật của mỗi từ, **để** hiểu sâu ngữ cảnh dùng từ.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Cho phép chuyển đổi linh hoạt giữa chế độ **Swipe Deck** và chế độ **Danh sách / Lưới tra cứu** trong cùng phân hệ Từ vựng.
  - [ ] Nhấn biểu tượng loa phát âm từ và câu ví dụ bằng Web Speech API (`ja-JP`) hoặc `audioUrl` nếu có.
  - [ ] Tìm kiếm tức thì theo Kanji, Hiragana, nghĩa tiếng Việt, nghĩa tiếng Anh, lọc theo Bài học (`lesson`) và trạng thái (*Tất cả / Chưa học / Đã thuộc / Cần ôn*).

#### US-13: Nhập nhanh Từ vựng & Kanji từ tệp Excel / CSV kèm file mẫu
> **Là một** Học viên hoặc Quản trị viên (`ACT-02..05`), **tôi muốn** nạp hàng trăm từ vựng hoặc chữ Kanji từ file Excel (`.xlsx`) hoặc CSV (`.csv`) chỉ với vài cú nhấp chuột, **để** đưa giáo trình riêng (Minna, Soumatome, Shinkanzen...) vào học ngay.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Cung cấp nút tải tệp mẫu `.xlsx` và `.csv` (UTF-8 BOM) có sẵn các cột chuẩn.
  - [ ] Hỗ trợ kéo thả file, tự động ánh xạ cột và phân tích dữ liệu (xử lý chuẩn tiếng Nhật/tiếng Việt không lỗi font).
  - [ ] Hiển thị bảng xem trước (Preview) chỉ rõ số dòng hợp lệ, số dòng trùng lặp và số dòng lỗi trước khi nhấn Xác nhận lưu.

#### US-14: Nhập nhanh Từ vựng bằng JSON & Dán danh sách văn bản (Quick Paste)
> **Là một** Học viên (`ACT-02..04`), **tôi muốn** dán trực tiếp danh sách từ vựng dạng văn bản ngăn cách bằng dấu hai chấm/tab/phẩy hoặc dán mảng JSON, **để** tạo nhanh bộ thẻ từ ghi chú cá nhân mà không cần mở Excel.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Hỗ trợ cú pháp dán nhanh đa dạng (`食べる : たべる : Ăn` hoặc `食べる(たべる) - Ăn` hoặc tab từ Google Sheets).
  - [ ] Cho phép chọn hàng loạt Cấp độ JLPT mặc định, Bài học và tùy chọn *"Đưa ngay vào SM-2 SRS"* cho lô từ vừa nhập.
  - [ ] Cho phép sửa inline hoặc xóa từng dòng trên bảng Preview trước khi lưu hàng loạt qua API bulk transaction.

#### US-15: Quét ảnh Từ vựng bằng AI OCR (Scan Vocab)
> **Là một** Học viên (`ACT-02..04`), **tôi muốn** chụp hoặc tải ảnh trang sách/bảng từ vựng tiếng Nhật để AI tự động nhận diện, phiên âm Hiragana, dịch nghĩa và tạo ví dụ, **để** tiết kiệm thời gian gõ tay.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Tải ảnh (`.png`, `.jpg`, `.webp`, tối đa 10MB) gọi `POST /api/gemini/scan-vocab` trả về mảng đối tượng từ vựng đầy đủ (`word`, `hiragana`, `meaning_vi`, `meaning_en`, `example_sentence`, `example_sentence_reading`, `example_sentence_vi`, `jlpt_level`, `tags`).
  - [ ] Hiển thị bảng kiểm duyệt cho phép học viên chỉnh sửa từng trường hoặc xóa từ nhận diện sai trước khi lưu.
  - [ ] Áp dụng kiểm soát hạn mức lượt quét OCR theo gói thành viên trên server.

#### US-16: Xuất bộ Từ vựng cá nhân ra CSV & Quản lý Từ vựng tự thêm
> **Là một** Học viên (`ACT-02..04`), **tôi muốn** chỉnh sửa, xóa các từ vựng cá nhân mình đã nhập và xuất danh sách ra file CSV chuẩn UTF-8, **để** dễ dàng sao lưu hoặc chia sẻ ghi chú học tập.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Học viên chỉ sửa/xóa được từ vựng thuộc quyền sở hữu cá nhân (`owner_user_id = currentUser.id`), không thể sửa/xóa từ vựng chuẩn của hệ thống.
  - [ ] File CSV xuất ra có UTF-8 BOM (`\uFEFF`) mở trực tiếp trên Microsoft Excel không bị lỗi font tiếng Nhật và tiếng Việt.

---

### EP-04: Thư viện Kanji (N5–N1), Tập viết Canvas, Ngữ pháp & Thuật toán SM-2 SRS

#### US-17: Thư viện Kanji toàn diện N5–N1 với Tra cứu Bộ thủ & Số nét
> **Là một** Học viên (`ACT-02..04`), **tôi muốn** tra cứu đầy đủ chữ Kanji theo từng cấp độ N5–N1 kèm âm On/Kun, âm Hán Việt, bộ thủ và từ ghép thực tế, **để** ghi nhớ chữ Hán có hệ thống.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Hỗ trợ tìm kiếm theo mặt chữ Kanji, âm Onyomi/Kunyomi, nghĩa tiếng Việt/Anh, Bộ thủ (`radicals`) và lọc theo Số nét (`stroke_count`).
  - [ ] Trang chi tiết Kanji hiển thị đầy đủ từ ghép ví dụ (`examples`) kèm phát âm TTS và nút *"Thêm vào SM-2 SRS"*.
  - [ ] Cho phép đánh dấu *"Đã thuộc Kanji"* để cập nhật thanh tiến độ và cộng `+15 XP` (một lần duy nhất mỗi chữ).

#### US-18: Hoạt ảnh thứ tự nét & Bảng tập viết Kanji trên Canvas (Desktop & Mobile)
> **Là một** Học viên (`ACT-02..04`), **tôi muốn** xem thứ tự nét vẽ chữ Kanji và tự luyện viết trực tiếp trên lưới ô vuông chuẩn Nhật bằng chuột hoặc màn hình cảm ứng, **để** nhớ mặt chữ sâu và viết đúng bút thuận.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Hỗ trợ phát hoạt ảnh từng nét theo `strokes_path` (có nút Phát/Dừng/Phát lại); nếu chữ chưa có `strokes_path` thì hiển thị nền chữ mờ hướng dẫn.
  - [ ] Canvas tập viết hiệu chỉnh chính xác tọa độ theo `devicePixelRatio` và `getBoundingClientRect()` trên cả chuột và cảm ứng di động (sửa lỗi lệch nét di động).
  - [ ] Cung cấp các nút: Bật/tắt chữ mờ mẫu, Hoàn tác nét vẽ trước, Xóa toàn bộ bảng.

#### US-19: Kho Ngữ pháp JLPT N5–N1 kèm So sánh cấu trúc dễ nhầm
> **Là một** Học viên (`ACT-02..04`), **tôi muốn** học từng mẫu ngữ pháp với công thức kết hợp, giải thích sắc thái tiếng Việt, câu ví dụ song ngữ và bảng so sánh mẫu tương tự, **để** tránh nhầm lẫn khi làm bài thi JLPT.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Danh sách ngữ pháp đồng bộ theo `selectedLevel`, hỗ trợ tìm kiếm và lọc (*Chưa học / Đã học / Yêu thích*).
  - [ ] Mỗi mẫu hiển thị đầy đủ `usage`, `explanation`, danh sách `examples` (có nút nghe TTS), và mục `comparisons` phân biệt với các mẫu dễ nhầm.
  - [ ] Cho phép đánh dấu Đã học (`+25 XP`, chỉ cộng 1 lần), Bookmark yêu thích và nút *"Hỏi AI Sensei thêm về mẫu này"*.

#### US-20: Lịch ôn tập thông minh theo Thuật toán SM-2 SRS
> **Là một** Học viên (`ACT-02..04`), **tôi muốn** ôn lại các thẻ Từ vựng và Kanji đến hạn theo thuật toán lặp lại ngắt quãng SM-2, **để** chuyển kiến thức vào trí nhớ dài hạn với ít thời gian nhất.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Tự động nạp các thẻ từ thao tác kéo trái ở Swipe Deck (`UC-06`), nút *"Thêm vào SRS"* ở Từ vựng/Kanji, và câu sai từ luyện đề JLPT.
  - [ ] Hiển thị 4 mức đánh giá (`Again`, `Hard`, `Good`, `Easy`) kèm dự báo khoảng thời gian ôn tiếp theo ngay trên mỗi nút (ví dụ `1 ngày`, `6 ngày`, `15 ngày`).
  - [ ] Tính toán đúng công thức SM-2 (`efactor >= 1.30`, `interval`, `repetition`, `next_review_date`) ở phía server và ghi log lịch sử ôn tập.
  - [ ] Đảm bảo ràng buộc duy nhất `(user_id, item_type, item_id)` không sinh thẻ trùng.

#### US-21: Thống kê hàng đợi SRS & Tạo thẻ Flashcard tùy chỉnh (Custom SRS Card)
> **Là một** Học viên (`ACT-02..04`), **tôi muốn** xem dự báo số thẻ cần ôn trong 7 ngày tới và tự tạo thẻ Flashcard riêng cho những cụm từ gặp ngoài giáo trình, **để** chủ động sắp xếp thời gian ôn tập mỗi ngày.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Hiển thị số thẻ *Đến hạn hôm nay*, *Đang học (interval < 7 ngày)*, *Đã nhớ sâu (interval >= 21 ngày)* và biểu đồ dự báo 7 ngày tới.
  - [ ] Cho phép tạo, sửa, xóa thẻ loại `custom` (Mặt trước, Cách đọc, Mặt sau, Cấp độ).

#### US-22: Ôn tập phản xạ nhanh tùy biến (Quick Review Modal)
> **Là một** Học viên (`ACT-02..04`), **tôi muốn** chọn nhanh 5–30 từ theo Cấp độ, Bài học và Nguồn từ để lật thẻ kiểm tra trí nhớ trong vài phút rảnh, **để** củng cố phản xạ trước khi thi.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Cho phép cấu hình: Cấp độ `N5`–`N1`, Bài học cụ thể hoặc Toàn cấp độ, Nguồn (*Tất cả / Từ quét AI / Hệ thống*), Giới hạn (`5/10/15/20/30` từ).
  - [ ] Hỗ trợ lật thẻ 3D mượt, tùy chọn tự động phát âm khi lật, tổng kết tỷ lệ thuộc (%) và nút *"Đẩy các từ Chưa thuộc vào SM-2 SRS"*.

---

### EP-05: Trung tâm Ôn luyện & Thi thử JLPT Chuẩn hóa Đủ dạng bài

#### US-23: Luyện tập chuyên đề Từ vựng (Goi) & Kanji chuẩn dạng đề JLPT
> **Là một** Học viên (`ACT-02..04`), **tôi muốn** luyện riêng các dạng bài Từ vựng và Kanji đúng cấu trúc đề JLPT (đọc Kanji, viết Kanji, chọn từ theo ngữ cảnh, đồng nghĩa, cách dùng từ), **để** khắc phục điểm yếu từng Mondai.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Phân loại rõ các Mondai thuộc phần Kiến thức ngôn ngữ (Chữ Hán — Từ vựng) theo từng cấp độ `N5`–`N1`.
  - [ ] Hỗ trợ gạch chân từ khóa mục tiêu trong câu hỏi đúng chuẩn đề thi JLPT.
  - [ ] Sau khi trả lời, hiển thị giải thích tiếng Việt chi tiết cho phương án đúng và lý do loại trừ 3 phương án nhiễu.

#### US-24: Luyện tập Ngữ pháp JLPT & Dạng bài Sắp xếp câu Dấu sao (★)
> **Là một** Học viên (`ACT-02..04`), **tôi muốn** luyện dạng bài chọn ngữ pháp điền trống và đặc biệt là dạng bài sắp xếp trật tự câu có dấu sao (`★`), **để** thành thạo phần thi khó ăn điểm nhất của JLPT.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Giao diện dạng bài `★` hiển thị 4 ô trống `___ ___ ★ ___` tương tác: học viên có thể bấm hoặc kéo-thả 4 mảnh ghép vào đúng vị trí để nhìn thấy câu hoàn chỉnh.
  - [ ] Hệ thống xác định đáp án tại vị trí dấu `★` để chấm điểm, đồng thời hiển thị toàn bộ câu đúng thứ tự kèm dịch nghĩa và giải thích cấu trúc ngữ pháp.

#### US-25: Luyện Đọc hiểu & Dịch song ngữ từng câu (Dokkai)
> **Là một** Học viên (`ACT-02..04`), **tôi muốn** làm bài đọc hiểu tiếng Nhật ở chế độ chia đôi màn hình và xem bản dịch song ngữ đối chiếu từng câu sau khi nộp bài, **để** nâng cao kỹ năng đọc hiểu và mở rộng vốn từ học thuật.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Bố cục Split View (đoạn văn bên trái cuộn độc lập với câu hỏi bên phải trên desktop; tab chuyển đổi gọn trên mobile).
  - [ ] Hỗ trợ phân loại Đoạn ngắn / Đoạn trung / Đoạn dài / Tìm kiếm thông tin theo cấp độ `N5`–`N1`.
  - [ ] Có chế độ bật/tắt Furigana; sau khi nộp bài mở chế độ **Dịch song ngữ Nhật–Việt** kèm tô sáng câu dẫn chứng đáp án và nút lưu từ mới vào SRS.

#### US-26: Luyện Nghe hiểu (Choukai) với Trình phát âm thanh & Kịch bản song ngữ
> **Là một** Học viên (`ACT-02..04`), **tôi muốn** nghe hội thoại chuẩn JLPT, tùy chỉnh tốc độ nghe và xem kịch bản hội thoại kèm bản dịch sau khi trả lời, **để** rèn tai nghe và bắt từ khóa bẫy trong đề thi.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Trình phát âm thanh hỗ trợ Phát/Tạm dừng, chọn tốc độ (`0.8x`, `1.0x`, `1.2x`), tua 5 giây (ở chế độ luyện tập) và fallback sang Web Speech TTS (`ja-JP`) nếu câu chưa có tệp audio.
  - [ ] Ẩn kịch bản (Audio Script) trong lúc làm bài; sau khi nộp bài cho phép bật kịch bản song ngữ Nhật–Việt và tô sáng câu chứa đáp án.

#### US-27: Thi thử JLPT Tổng hợp tính giờ (Full Timed Mock Exam N5–N1)
> **Là một** Học viên (`ACT-02..04`), **tôi muốn** làm bài thi thử tổng hợp có đồng hồ đếm ngược, bản đồ câu hỏi và chấm điểm theo thang chuẩn JLPT 180 điểm, **để** đánh giá chính xác khả năng đỗ kỳ thi thật.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Kiểm tra quyền truy cập cấp độ trên server theo gói thành viên (Standard: N5; Plus: N5–N3; Pro: N5–N1).
  - [ ] Có đồng hồ đếm ngược thời gian thực, thanh điều hướng câu hỏi (Đã làm / Chưa làm / Gắn cờ xem lại) và tự động lưu nháp tránh mất bài.
  - [ ] Chấm điểm hoàn toàn trên server sau khi nộp bài (không gửi `correctIndex` xuống client khi đang thi), hiển thị điểm từng phần, kiểm tra điểm liệt và kết luận Đạt/Chưa đạt.

#### US-28: Xem Lịch sử thi thử & Phân tích điểm yếu theo kỹ năng
> **Là một** Học viên (`ACT-02..04`), **tôi muốn** xem lại toàn bộ lịch sử các lần thi thử và biểu đồ tiến bộ theo từng kỹ năng (Từ vựng, Kanji, Ngữ pháp, Đọc, Nghe), **để** biết kỹ năng nào cần tập trung ôn trước ngày thi.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Lưu bền vững toàn bộ `ExamAttempt` trên CSDL (thay cho chỉ lưu `localStorage` `tuni_exam_history`).
  - [ ] Hiển thị bảng lịch sử gồm tên đề, cấp độ, điểm số, thời gian làm, ngày thi, tỷ lệ chính xác theo từng kỹ năng.

#### US-29: Ôn lại câu làm sai (Wrong-Answer Review) & Đồng bộ sang SRS
> **Là một** Học viên (`ACT-02..04`), **tôi muốn** xem tập trung danh sách các câu đã làm sai trong các bài luyện/thi thử và làm lại riêng nhóm câu sai đó, **để** không lặp lại cùng một lỗi trong kỳ thi thật.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Hiển thị rõ phương án học viên đã chọn (đỏ) so với đáp án đúng (xanh) kèm giải thích chi tiết.
  - [ ] Cung cấp chế độ **"Làm lại các câu sai"** và nút **"Chuyển kiến thức câu sai vào SM-2 SRS"**.

---

### EP-06: Trợ lý AI Sensei 24/7 & Luyện phản xạ Hội thoại Kaiwa

#### US-30: Hội thoại hỏi đáp, Giải thích ngữ pháp & Sửa câu cùng AI Sensei
> **Là một** Học viên (`ACT-02..04`), **tôi muốn** đặt câu hỏi bất kỳ về tiếng Nhật và nhận giải thích chi tiết, có ví dụ kèm Hiragana từ AI Sensei, **để** có người thầy giải đáp mọi thắc mắc 24/7.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Giao diện chat hỗ trợ định dạng Markdown chuẩn (tiêu đề, danh sách, bảng so sánh ngữ pháp), nút sao chép và nút nghe phát âm TTS cho ví dụ tiếng Nhật.
  - [ ] Tự động đính kèm ngữ cảnh `selectedLevel` của học viên để AI giải thích phù hợp trình độ.
  - [ ] Hệ thống tự động thử chuỗi model Gemini fallback khi model chính quá tải và báo lỗi thân thiện nếu dịch vụ gián đoạn.

#### US-31: Lưu trữ lịch sử trò chuyện AI Sensei & Kiểm soát hạn mức server-side
> **Là một** Học viên (`ACT-02..04`), **tôi muốn** xem lại các cuộc hội thoại cũ với AI Sensei và thấy rõ số lượt hỏi còn lại trong ngày, **để** tra cứu lại kiến thức đã hỏi và quản lý hạn mức gói học.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Cho phép tạo phiên chat mới, đặt tiêu đề tự động, xem lại và xóa các phiên chat cũ lưu trên CSDL.
  - [ ] Kiểm soát hạn mức lượt hỏi theo ngày ở phía server (Standard: 3/ngày, Plus: 20/ngày, Pro: Không giới hạn); hiển thị bộ đếm minh bạch trên UI.

#### US-32: Luyện phản xạ hội thoại Kaiwa theo tình huống chuẩn JLPT N5–N1
> **Là một** Học viên (`ACT-02..04`), **tôi muốn** thực hành đối thoại tình huống đời sống & công sở Nhật Bản đồng bộ với cấp độ JLPT của mình, **để** hình thành phản xạ giao tiếp tự nhiên.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Danh sách kịch bản Kaiwa được nạp từ CSDL và lọc đồng bộ theo `selectedLevel` (`N5`–`N1`).
  - [ ] Gỡ bỏ hoàn toàn tab sinh mã SQL Server (`db_sync` / `mssql`) khỏi giao diện học viên trong `KaiwaPractice.tsx`.
  - [ ] Đo chính xác tốc độ phản xạ (`0.1s`), hỗ trợ 3 sắc thái câu gợi ý (*Thân mật / Lịch sự / Trang trọng*) và chế độ nghe lại Shadowing.

#### US-33: Ghi âm nhận diện giọng nói thực (Web Speech STT) & Đánh giá câu tự do bằng AI
> **Là một** Học viên Plus/Pro (`ACT-03`, `ACT-04`), **tôi muốn** nói trực tiếp câu tiếng Nhật vào micro hoặc tự gõ câu trả lời để hệ thống nhận diện và góp ý độ tự nhiên, **để** luyện nói gần giống giao tiếp thực tế.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Thay thế cơ chế giả lập `setTimeout` 2 giây trong `KaiwaPractice.tsx` bằng Web Speech `SpeechRecognition` (`lang = "ja-JP"`) thực tế (có fallback gõ văn bản khi trình duyệt không hỗ trợ).
  - [ ] Với câu tự nói/tự gõ, gửi sang Gemini AI chấm điểm ngữ pháp, sắc thái lịch sự và gợi ý cách nói tự nhiên hơn của người bản xứ.

#### US-34: Bóc tách Giáo trình / Bài đọc thành Học liệu & Câu hỏi bằng AI Parser
> **Là một** Học viên hoặc Quản trị viên (`ACT-02..05`), **tôi muốn** tải lên tài liệu PDF/DOCX/XLSX hoặc dán đoạn văn tiếng Nhật để AI bóc tách thành danh sách Từ vựng, Ngữ pháp hoặc Câu hỏi trắc nghiệm, **để** biến mọi tài liệu sẵn có thành bài luyện tập tương tác.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Hỗ trợ đầu vào `.pdf`, `.docx`, `.xlsx`, `.xls`, `.txt` và văn bản dán trực tiếp (cắt ngưỡng an toàn 30.000 ký tự).
  - [ ] Cho phép chọn loại trích xuất (`vocab` / `grammar` / `quiz`), xem trước kết quả và lưu vào kho tương ứng.
  - [ ] Khi Gemini AI không khả dụng, tự động kích hoạt `localHeuristicParser` kèm nhãn cảnh báo rõ ràng cho người dùng.

---

### EP-07: Kho Tài liệu Học tập Thực tế (Upload/Download/Trích xuất) & Cộng đồng

#### US-35: Lưu trữ & Tải lên Tài liệu thực tế trên Server Storage (Thay thế Base64 localStorage)
> **Là một** Quản trị viên hoặc Học viên (`ACT-05`, `ACT-02..04`), **tôi muốn** tải lên tệp PDF, Excel, Word, Audio, Hình ảnh thực tế lên máy chủ kèm phân loại JLPT và chuyên mục, **để** tệp được lưu an toàn, không làm đầy bộ nhớ trình duyệt và chia sẻ được trên mọi thiết bị.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Upload sử dụng `multipart/form-data` lên API server, lưu tệp vật lý vào Storage (Local Disk/S3) với tên tệp UUID; **loại bỏ hoàn toàn lưu Base64 trong `localStorage`**.
  - [ ] Kiểm tra định dạng hợp lệ (allowlist MIME + extension) và dung lượng chuẩn hóa ở cả client & server (**Tài liệu ≤ 25 MB**, **Ảnh OCR ≤ 10 MB**, **Audio ≤ 50 MB** theo `FR-34`/`NFR-07`, thay cho giới hạn 10MB Base64 cũ).
  - [ ] Admin có quyền đăng/sửa/xóa tài liệu công khai toàn hệ thống; Học viên có thể tải lên tài liệu cá nhân phục vụ tự học và trích xuất.

#### US-36: Tìm kiếm, Xem trước & Tải xuống Tệp gốc thực tế từ Kho Tài liệu
> **Là một** Học viên (`ACT-02..04`), **tôi muốn** lọc tài liệu theo cấp độ JLPT, chuyên mục, xem trước nội dung và tải đúng tệp PDF/Excel gốc về máy, **để** in ấn hoặc tự học ngoại tuyến.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Bộ lọc cấp độ mặc định đồng bộ với `selectedLevel` (có tùy chọn xem `ALL`), hỗ trợ tìm kiếm theo tiêu đề, mô tả, tên file và danh mục.
  - [ ] Nhấn Tải xuống tải đúng tệp gốc nhị phân từ Storage (loại bỏ fallback sinh file `.txt` giả lập) và tăng `download_count` nguyên tử trong CSDL.
  - [ ] Cập nhật giao diện `StudyMaterials` sang thương hiệu **ShiroKoto — Nihongo Academy** (gỡ bỏ toàn bộ chuỗi cứng *"học viện của sếp Tứ"* / *"Tu Nihongo Master"*).

#### US-37: Trích xuất Từ vựng trực tiếp từ Kho Tài liệu vào Bộ thẻ học & SRS
> **Là một** Học viên (`ACT-02..04`), **tôi muốn** nhấn một nút trên tài liệu PDF/Excel/Word trong kho để trích xuất các từ vựng quan trọng và nạp thẳng vào bộ thẻ Swipe/SRS, **để** kết nối liền mạch giữa đọc giáo trình và ghi nhớ từ mới.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Tích hợp nút *"Trích xuất từ vựng"* trực tiếp trên từng thẻ tài liệu hợp lệ (PDF, DOCX, XLSX, CSV).
  - [ ] Mở bảng Preview kết quả trích xuất cho phép chọn lọc từ cần nạp và thêm thẳng vào Từ vựng cá nhân + hàng đợi SM-2 SRS.

#### US-38: Diễn đàn Cộng đồng Học viên ShiroKoto
> **Là một** Học viên (`ACT-02..04`), **tôi muốn** đăng bài hỏi đáp ngữ pháp, chia sẻ kinh nghiệm thi JLPT, bình luận và thả thích bài viết của các học viên khác, **để** có động lực học tập cùng cộng đồng.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Bài viết, bình luận và lượt thích lưu bền vững trên CSDL, hỗ trợ tìm kiếm và lọc theo thẻ (`tags`).
  - [ ] Ràng buộc mỗi tài khoản chỉ thích tối đa 1 lần/bài viết (toggle Like/Unlike); tác giả và Admin có quyền xóa bài/bình luận.
  - [ ] Lọc/escape đầu vào chống XSS và giới hạn tốc độ đăng bài chống spam.

#### US-39: Gửi Phản hồi, Báo lỗi & Đóng góp học liệu
> **Là một** Học viên hoặc Khách vãng lai (`ACT-01..04`), **tôi muốn** gửi góp ý, báo lỗi kỹ thuật, đóng góp bổ sung từ vựng/Kanji hoặc báo cáo vấn đề bảo mật, **để** đội ngũ vận hành kịp thời cải thiện hệ thống.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Biểu mẫu hỗ trợ 4 phân loại: `feedback`, `bug`, `contribution`, `security_question` và lưu trực tiếp vào bảng `feedback_reports` trên CSDL.
  - [ ] Bảo vệ endpoint bằng rate-limit và cơ chế chống CSRF.
  - [ ] Học viên đã đăng nhập có thể theo dõi trạng thái phiếu góp ý của mình (`received` / `in_progress` / `done`).

---

### EP-08: Mô hình Thành viên Premium, Gamification & Bạn đồng hành Kuri

#### US-40: So sánh & Nâng cấp gói thành viên (Standard / Plus / Pro) có đối soát Server
> **Là một** Học viên (`ACT-02..04`), **tôi muốn** so sánh rõ ràng quyền lợi giữa 3 gói Standard, Star Plus, Pro VIP và thực hiện nâng cấp minh bạch, **để** mở khóa đầy đủ đề thi N4–N1 và AI Sensei không giới hạn.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Bảng giá và quyền lợi nhất quán 100% giữa giao diện và logic phân quyền Backend (chỉ dùng 3 mã chuẩn `standard`, `plus`, `pro` — sửa dứt điểm lỗi `"gold"` trong `dbController.ts`).
  - [ ] Quy trình tạo đơn hàng, xác nhận giao dịch và cập nhật `membership` thực hiện hoàn toàn trên Backend kèm ghi bảng `subscription_transactions`.
  - [ ] Hiển thị lịch sử thanh toán, ngày hết hạn gói và tùy chọn hủy gia hạn.

#### US-41: Hệ thống Điểm kinh nghiệm (XP), Cấp bậc, Chuỗi ngày học (Streak) & Huy hiệu
> **Là một** Học viên (`ACT-02..04`), **tôi muốn** tích lũy XP, duy trì chuỗi ngày học liên tục và mở khóa huy hiệu thành tích khi hoàn thành mục tiêu, **để** duy trì thói quen tự học tiếng Nhật mỗi ngày.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Tự động cộng XP hợp lệ từ phía server khi hoàn thành Swipe từ vựng, ôn SRS, thuộc Kanji/Ngữ pháp, nộp đề JLPT, hoàn thành bài Kaiwa.
  - [ ] Tính chuỗi `streak` chuẩn theo múi giờ người dùng (`Asia/Ho_Chi_Minh`), ghi nhận vào `daily_study_logs` theo ngày.
  - [ ] Tự động mở khóa và lưu thời điểm đạt huy hiệu (`user_badges`) khi thỏa điều kiện mốc (ví dụ: Streak 7 ngày, 100 từ đầu tiên, Đỗ Mock Exam N5).

#### US-42: Bạn đồng hành Kuri (Companion Pet) đồng bộ tiến độ & Thương hiệu ShiroKoto
> **Là một** Học viên (`ACT-02..04`), **tôi muốn** tương tác với bạn đồng hành Kuri để nhận lời nhắc tiến độ và chơi đố vui tiếng Nhật theo đúng cấp độ đang học, **để** việc tự học bớt nhàm chán.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Kuri hiển thị lời khích lệ phản ánh đúng `overallPercent`, `streakCount`, `selectedLevel` và phụ kiện theo gói thành viên (`⚪`, `⭐`, `👑`).
  - [ ] Mở khóa tương tác đúng theo gói (`study`/`sleep` cho Standard, thêm `pet` cho Plus, thêm `feed` & `quiz` cho Pro).
  - [ ] Gỡ bỏ toàn bộ câu thoại nhắc tên cá nhân cũ (như *"Tứ-kun"*) thay bằng câu thoại chuẩn thương hiệu **ShiroKoto — Kuri**, và cho phép thu nhỏ gọn không che nội dung học trên mobile.

---

### EP-09: Quản trị hệ thống, Tái cấu trúc MVC & Chuyển đổi CSDL Chuẩn hóa

#### US-43: Quản trị Người dùng, Phân quyền RBAC & Gói thành viên (Admin Panel)
> **Là một** Quản trị viên (`ACT-05`), **tôi muốn** quản lý danh sách học viên, khóa/mở khóa tài khoản vi phạm và điều chỉnh gói thành viên/vai trò từ bảng quản trị, **để** đảm bảo trật tự và hỗ trợ khách hàng kịp thời.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Bảng quản lý người dùng có tìm kiếm, lọc theo `role`, `membership`, `status` và phân trang từ CSDL.
  - [ ] Khóa tài khoản (`banned`) ngay lập tức vô hiệu hóa phiên đăng nhập hiện hành của người dùng đó.
  - [ ] Ngăn chặn Admin tự khóa chính mình; mọi hành động thay đổi quyền/trạng thái đều ghi hợp nhất vào bảng `system_audit_logs` (`log_category = 'admin_action'`).

#### US-44: Xử lý Phiếu Góp ý & Giám sát Cảnh báo Bảo mật
> **Là một** Quản trị viên (`ACT-05`), **tôi muốn** duyệt xử lý các báo lỗi/góp ý của học viên và theo dõi cảnh báo bảo mật thực tế từ hệ thống, **để** kịp thời khắc phục sự cố và ngăn chặn tấn công.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Cập nhật trạng thái phiếu góp ý (`received` → `in_progress` → `done`) lưu trên CSDL.
  - [ ] Bảng `SecurityReport` ghi nhận tự động các sự kiện bảo mật thực tế từ middleware Backend (đăng nhập sai liên tiếp, rate limit, upload bị từ chối, truy cập trái phép API Admin) thay vì chỉ dữ liệu giả lập tĩnh.

#### US-45: Quản trị Ngân hàng Học liệu & Đề thi JLPT (CRUD Tập trung)
> **Là một** Quản trị viên (`ACT-05`), **tôi muốn** thêm, sửa, xóa và nhập hàng loạt Từ vựng, Kanji, Ngữ pháp, Kịch bản Kaiwa và Câu hỏi JLPT (đủ 5 dạng Goi/Kanji/Bunpou ★/Dokkai/Choukai), **để** liên tục làm giàu và chuẩn hóa kho học liệu ShiroKoto.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Cung cấp giao diện CRUD + Bulk Import (Excel/CSV/JSON) cho toàn bộ kho học liệu chuẩn của hệ thống.
  - [ ] Hỗ trợ soạn thảo đầy đủ dạng câu hỏi `★` (lưu mảng thứ tự & vị trí dấu sao), bài đọc `Dokkai` (đoạn văn + bản dịch từng câu), bài nghe `Choukai` (upload tệp audio + audio script).
  - [ ] Xuất bản thay đổi hiển thị ngay cho học viên mà không cần build lại mã nguồn.

#### US-46: Chế độ Bảo trì Server-side & Bảng giám sát Sức khỏe Hệ thống
> **Là một** Quản trị viên (`ACT-05`), **tôi muốn** bật/tắt chế độ bảo trì có hiệu lực toàn cục và xem thông số thật về kết nối CSDL, Storage, AI API, **để** vận hành bảo trì an toàn mà không làm mất dữ liệu học viên.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Trạng thái `maintenanceMode` lưu ở server (CSDL/Redis); khi bật, middleware trả mã `503` cho các endpoint học viên nhưng vẫn cho phép Admin đăng nhập và thao tác.
  - [ ] Màn hình giám sát đo độ trễ ping CSDL thực tế, đếm bản ghi chính xác từng bảng và hiển thị nhật ký bảo trì/kiểm toán từ bảng `system_audit_logs` (`log_category = 'maintenance' | 'security'`).

#### US-47: Tái cấu trúc Kiến trúc Fullstack theo Mô hình MVC Chuẩn (Tech Enabler)
> **Là một** Nhóm kỹ thuật / Quản trị viên (`ACT-05`), **tôi muốn** tách rời tệp nguyên khối `src/App.tsx` (~8.389 dòng) và chuẩn hóa Backend theo kiến trúc MVC phân lớp rõ ràng (Routes → Middlewares → Controllers → Services → Repositories/Models), **để** dễ dàng bảo trì, kiểm thử tự động và phát triển tính năng mới không xung đột.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Frontend được tách sạch theo mô hình MVC/Feature-based (`models/`, `services/api/`, `controllers/` hoặc custom hooks, `views/` theo từng phân hệ + routing chuẩn).
  - [ ] Backend chuẩn hóa đầy đủ phân lớp: `routes/` → `middlewares/` (auth, RBAC, validation, rateLimit, errorHandler) → `controllers/` → `services/` → `repositories/` → `models/`.
  - [ ] Thay thế hoàn toàn endpoint bulk `POST /api/db/sync-all` & `GET /api/db/load-all` bằng hệ thống RESTful API theo từng tài nguyên (`/api/v1/auth`, `/api/v1/vocab`, `/api/v1/kanji`, `/api/v1/grammar`, `/api/v1/srs`, `/api/v1/jlpt`, `/api/v1/materials`, `/api/v1/ai`, `/api/v1/kaiwa`, `/api/v1/community`, `/api/v1/admin`).
  - [ ] Không còn lỗi build TypeScript, có bộ kiểm thử đơn vị (Unit Test) cho các quy tắc nghiệp vụ lõi (SM-2, chấm điểm JLPT, xác thực OTP).

#### US-48: Thiết kế & Chuyển đổi CSDL Chuẩn hóa Không Mất Dữ liệu (Tech Enabler)
> **Là một** Nhóm kỹ thuật / Quản trị viên (`ACT-05`), **tôi muốn** chuyển đổi từ 7 bảng sơ khai (`database-mysql/schema.sql`) sang lược đồ CSDL chuẩn hóa đầy đủ (**30 bảng 3NF + JSONB**, khuyến nghị **PostgreSQL 16/17 + Redis + Object Storage** hoặc phương án kế thừa **MySQL 8.4** theo `04-database-design-and-dbms.md`) kèm chỉ mục tối ưu và kịch bản di trú an toàn, **để** lưu trữ nhất quán toàn bộ nghiệp vụ ShiroKoto ở quy mô lớn.
- **Tiêu chí chấp nhận (AC):**
  - [ ] Triển khai đầy đủ 30 bảng thuộc 4 nhóm miền: Identity/Auth/Subscription (`users`, `user_sessions`, `otp_verifications`, `subscription_transactions`), Curriculum/Kaiwa/Progress/SRS (`courses`, `lessons`, `vocabulary`, `tags`, `vocabulary_tags`, `kanji`, `grammar_points`, `kaiwa_scenarios`, `kaiwa_turns`, `srs_reviews`, `user_learning_progress`, `daily_study_logs`, `badges`, `user_badges`), JLPT Practice & Mock Exams (`jlpt_exams`, `jlpt_questions`, `exam_attempts`, `exam_attempt_answers`), và AI/Materials/Community/Admin (`ai_chat_sessions`, `ai_chat_messages`, `study_materials`, `community_posts`, `community_comments`, `community_post_likes`, `feedback_reports`, `system_audit_logs`).
  - [ ] Đánh chỉ mục (Index) tối ưu cho các truy vấn nóng (SRS đến hạn `user_id + next_review_date`, tìm kiếm Full-Text Nhật–Việt Từ vựng/Kanji, lọc câu hỏi JLPT theo `level + mondai_type`).
  - [ ] Có kịch bản Migration + Seed dữ liệu chuẩn N5–N1 và kịch bản Rollback kiểm thử thành công, đảm bảo bảo toàn 100% dữ liệu từ 7 bảng cũ.

---

## 5. Product Backlog & Lộ trình Phát hành (Sprint / Release Roadmap)

### 5.1. Bảng Product Backlog Chi tiết (48 Hạng mục)

> **Quy ước:**
> - **Ưu tiên MoSCoW:** `Must` (Bắt buộc có), `Should` (Nên có), `Could` (Có thể có).
> - **Độ phức tạp (Story Points — SP):** Thang Fibonacci (`1, 2, 3, 5, 8, 13`).
> - **Trạng thái hiện tại** (đối chiếu trực tiếp mã nguồn thực tế):
>   - `Đã có`: Đã triển khai tương đối hoàn chỉnh trên codebase, cần chuẩn hóa nhẹ khi ghép MVC.
>   - `Cần nâng cấp`: Đã có bản mẫu/client-side trong `src/App.tsx` hoặc `src/components/*`, cần chuyển sang server-side/CSDL thực/đồng bộ thương hiệu & bảo mật.
>   - `Mới`: Chưa có trong mã nguồn hiện tại, cần thiết kế và xây dựng mới hoàn toàn.

| Mã BL | Epic | Mã US | Tóm tắt User Story / Hạng mục Backlog | Liên kết UC | Liên kết FR / NFR | Ưu tiên | SP | Trạng thái hiện tại | Sprint đề xuất |
| :--- | :---: | :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **BL-01** | EP-09 | US-48 | Thiết kế & Di trú CSDL chuẩn hóa (30 bảng PostgreSQL/MySQL + Index + Seed N5–N1) | UC-20 | FR-40, NFR-11, NFR-19 | Must | 13 | Mới | Sprint 1 |
| **BL-02** | EP-09 | US-47 | Tái cấu trúc Fullstack MVC (tách `App.tsx` + RESTful API v1 thay `sync-all`) | UC-20 | NFR-15, NFR-16, NFR-18 | Must | 13 | Mới | Sprint 1 |
| **BL-03** | EP-01 | US-01 | Guest Landing Page thương hiệu ShiroKoto & Quick Jump N5–N1 | UC-01 | FR-01, FR-03 | Must | 3 | Đã có | Sprint 1 |
| **BL-04** | EP-01 | US-02 | Chế độ Học thử Guest Preview có chặn thao tác ghi & mời Auth | UC-01 | FR-02 | Must | 3 | Cần nâng cấp | Sprint 1 |
| **BL-05** | EP-01 | US-03 | Đăng ký tài khoản server-side (hash mật khẩu, CAPTCHA, mục tiêu JLPT) | UC-02 | FR-04, NFR-04 | Must | 5 | Cần nâng cấp | Sprint 1 |
| **BL-06** | EP-01 | US-04 | Đăng nhập JWT/Session Cookie, RBAC middleware & chống brute-force | UC-03 | FR-05, FR-08, NFR-06 | Must | 5 | Cần nâng cấp | Sprint 1 |
| **BL-07** | EP-01 | US-05 | Quên mật khẩu OTP 6 số sinh & xác thực server-side + Email mẫu ShiroKoto | UC-04 | FR-06, NFR-06 | Must | 5 | Cần nâng cấp | Sprint 1 |
| **BL-08** | EP-01 | US-06 | Quản lý hồ sơ cá nhân, đổi mật khẩu & đăng xuất thu hồi phiên | UC-03 | FR-07, FR-05 | Should | 3 | Mới | Sprint 1 |
| **BL-09** | EP-02 | US-07 | Bộ chuyển đổi cấp độ JLPT (N5–N1) đồng bộ toàn cục mọi phân hệ | UC-05 | FR-09 | Must | 5 | Cần nâng cấp | Sprint 2 |
| **BL-10** | EP-02 | US-08 | Dashboard tổng quan tiến độ học tập, SRS đến hạn & biểu đồ 7 ngày | UC-05 | FR-10 | Must | 5 | Cần nâng cấp | Sprint 2 |
| **BL-11** | EP-02 | US-09 | Đồng bộ Oasis Light Theme toàn ứng dụng & Responsive chuẩn WCAG 2.1 AA | UC-05 | NFR-12, NFR-13, NFR-20 | Should | 5 | Cần nâng cấp | Sprint 2 |
| **BL-12** | EP-02 | US-10 | Phím tắt học nhanh toàn cục & API phân trang/lọc server-side | UC-05, UC-10 | FR-12, NFR-01, NFR-19 | Should | 3 | Cần nâng cấp | Sprint 2 |
| **BL-13** | EP-03 | US-11 | Vocab Swipe Deck (giữ-kéo phải = Đã thuộc, kéo trái → SM-2 SRS + Undo) | UC-06 | FR-13, FR-22, NFR-02 | Must | 8 | Mới | Sprint 2 |
| **BL-14** | EP-03 | US-12 | Lật thẻ Từ vựng chi tiết, phát âm TTS & Chế độ Danh sách tra cứu | UC-06 | FR-12, FR-16, NFR-21 | Must | 3 | Đã có | Sprint 2 |
| **BL-15** | EP-03 | US-13 | Nhập nhanh Từ vựng/Kanji qua tệp Excel (`.xlsx`) & CSV kèm file mẫu | UC-07 | FR-14 | Must | 5 | Cần nâng cấp | Sprint 2 |
| **BL-16** | EP-03 | US-14 | Nhập nhanh Từ vựng bằng JSON & Quick Paste kèm bảng Preview sửa inline | UC-07 | FR-14 | Must | 5 | Cần nâng cấp | Sprint 2 |
| **BL-17** | EP-03 | US-15 | Quét ảnh Từ vựng bằng AI OCR (`/api/gemini/scan-vocab`) + kiểm duyệt | UC-07 | FR-31, NFR-03 | Should | 5 | Cần nâng cấp | Sprint 2 |
| **BL-18** | EP-03 | US-16 | Quản lý Từ vựng cá nhân, Xuất CSV UTF-8 BOM & In phiếu học | UC-07 | FR-15 | Could | 2 | Đã có | Sprint 2 |
| **BL-19** | EP-04 | US-17 | Thư viện Kanji toàn diện N5–N1, lọc Bộ thủ, Số nét & Từ ghép | UC-08 | FR-17, FR-19 | Must | 5 | Cần nâng cấp | Sprint 2 |
| **BL-20** | EP-04 | US-18 | Hoạt ảnh thứ tự nét SVG & Bảng tập viết Canvas chuẩn hóa Mobile/Desktop | UC-08 | FR-18, NFR-02 | Must | 5 | Cần nâng cấp | Sprint 2 |
| **BL-21** | EP-04 | US-19 | Kho Ngữ pháp N5–N1 kèm So sánh cấu trúc dễ nhầm, Bookmark & Chống farm XP | UC-09 | FR-20, FR-21 | Must | 5 | Cần nâng cấp | Sprint 2 |
| **BL-22** | EP-04 | US-20 | Ôn tập SM-2 SRS lưu CSDL, tính lịch server-side & chặn trùng khóa duy nhất | UC-10 | FR-22 | Must | 5 | Cần nâng cấp | Sprint 2 |
| **BL-23** | EP-04 | US-21 | Thống kê hàng đợi SRS 7 ngày & Tạo thẻ Flashcard tùy chỉnh (`custom`) | UC-10 | FR-23 | Should | 3 | Mới | Sprint 3 |
| **BL-24** | EP-04 | US-22 | Ôn tập phản xạ nhanh Quick Review Modal (đồng bộ Oasis Theme & đẩy SRS) | UC-10 | FR-24 | Should | 3 | Cần nâng cấp | Sprint 3 |
| **BL-25** | EP-05 | US-23 | Luyện kỹ năng Từ vựng (Goi) & Kanji chuẩn các dạng Mondai JLPT N5–N1 | UC-11 | FR-25 | Must | 8 | Mới | Sprint 3 |
| **BL-26** | EP-05 | US-24 | Luyện Ngữ pháp JLPT & Dạng bài Sắp xếp câu Dấu sao (`★`) tương tác | UC-11 | FR-26 | Must | 8 | Mới | Sprint 3 |
| **BL-27** | EP-05 | US-25 | Luyện Đọc hiểu (Dokkai) Split View, bật/tắt Furigana & Dịch song ngữ | UC-12 | FR-27 | Must | 8 | Mới | Sprint 3 |
| **BL-28** | EP-05 | US-26 | Luyện Nghe hiểu (Choukai) với Audio Player, tốc độ phát & Script song ngữ | UC-12 | FR-28, NFR-21 | Must | 8 | Mới | Sprint 3 |
| **BL-29** | EP-05 | US-27 | Thi thử JLPT Tổng hợp tính giờ (Full Mock Exam N5–N1) chấm điểm server-side | UC-13 | FR-29, FR-08 | Must | 8 | Cần nâng cấp | Sprint 3 |
| **BL-30** | EP-05 | US-28 | Lịch sử thi thử `ExamAttempt` trên CSDL & Biểu đồ năng lực 5 kỹ năng | UC-13 | FR-29 | Must | 5 | Cần nâng cấp | Sprint 3 |
| **BL-31** | EP-05 | US-29 | Chế độ Ôn lại câu làm sai (Wrong-Answer Review) & Đẩy kiến thức sang SRS | UC-13 | FR-29, FR-22 | Must | 5 | Cần nâng cấp | Sprint 3 |
| **BL-32** | EP-06 | US-30 | Gia sư AI Sensei 24/7 ngữ cảnh JLPT + Markdown + phát âm ví dụ TTS | UC-14 | FR-30, NFR-10 | Must | 5 | Cần nâng cấp | Sprint 4 |
| **BL-33** | EP-06 | US-31 | Lưu lịch sử phiên chat AI Sensei trên CSDL & Kiểm soát hạn mức server-side | UC-14 | FR-30, FR-08 | Must | 5 | Mới | Sprint 4 |
| **BL-34** | EP-06 | US-32 | Luyện Kaiwa theo kịch bản CSDL đồng bộ N5–N1 (gỡ tab SQL Server thừa) | UC-15 | FR-33 | Should | 5 | Cần nâng cấp | Sprint 4 |
| **BL-35** | EP-06 | US-33 | Tích hợp Web Speech STT thực tế & AI chấm điểm câu phản xạ tự do Kaiwa | UC-15 | FR-33, NFR-21 | Should | 8 | Mới | Sprint 4 |
| **BL-36** | EP-06 | US-34 | Bóc tách PDF/DOCX/XLSX thành Từ vựng/Ngữ pháp/Câu hỏi qua AI + Fallback | UC-07, UC-16 | FR-32, NFR-10 | Should | 5 | Cần nâng cấp | Sprint 4 |
| **BL-37** | EP-07 | US-35 | Upload tài liệu thực tế lên Server Storage (gỡ bỏ Base64 `localStorage`) | UC-16 | FR-34, NFR-07 | Must | 8 | Cần nâng cấp | Sprint 4 |
| **BL-38** | EP-07 | US-36 | Tìm kiếm, Xem trước & Tải đúng tệp gốc Storage + đếm lượt tải nguyên tử | UC-16 | FR-34 | Must | 5 | Cần nâng cấp | Sprint 4 |
| **BL-39** | EP-07 | US-37 | Trích xuất Từ vựng trực tiếp từ Kho Tài liệu vào Bộ thẻ Swipe & SM-2 SRS | UC-16 | FR-35, FR-32 | Should | 5 | Mới | Sprint 4 |
| **BL-40** | EP-07 | US-38 | Diễn đàn Cộng đồng học viên (Bài viết, Bình luận, Like) lưu CSDL & chống XSS | UC-17 | FR-36, NFR-05 | Should | 5 | Cần nâng cấp | Sprint 5 |
| **BL-41** | EP-07 | US-39 | Biểu mẫu Phản hồi / Báo lỗi / Bảo mật lưu CSDL + theo dõi trạng thái | UC-17 | FR-39, NFR-05 | Should | 3 | Cần nâng cấp | Sprint 5 |
| **BL-42** | EP-08 | US-40 | Nâng cấp gói Premium (Standard/Plus/Pro) đối soát server + lịch sử giao dịch | UC-18 | FR-37, FR-08 | Should | 8 | Cần nâng cấp | Sprint 5 |
| **BL-43** | EP-08 | US-41 | Hệ thống XP, Cấp bậc, Chuỗi ngày học Streak & Mở khóa Huy hiệu server-side | UC-18 | FR-11, FR-10 | Should | 5 | Cần nâng cấp | Sprint 5 |
| **BL-44** | EP-08 | US-42 | Chuẩn hóa Bạn đồng hành Kuri (đồng bộ tiến độ, thương hiệu ShiroKoto, gói) | UC-18 | FR-11 | Could | 3 | Cần nâng cấp | Sprint 5 |
| **BL-45** | EP-09 | US-43 | Admin Panel: Quản lý Người dùng, Khóa tài khoản, Đổi vai trò/gói & Audit Log | UC-19 | FR-38, FR-08 | Must | 5 | Cần nâng cấp | Sprint 6 |
| **BL-46** | EP-09 | US-44 | Admin Panel: Xử lý Phiếu Góp ý & Ghi nhận Cảnh báo Bảo mật thực từ server | UC-19 | FR-39, FR-40 | Must | 5 | Cần nâng cấp | Sprint 6 |
| **BL-47** | EP-09 | US-45 | Admin Panel: Quản trị CRUD & Bulk Import Ngân hàng Học liệu + Đề thi JLPT | UC-20 | FR-14, FR-25..29 | Must | 8 | Mới | Sprint 6 |
| **BL-48** | EP-09 | US-46 | Admin Panel: Chế độ Bảo trì server-side & Giám sát sức khỏe CSDL/Storage/AI | UC-20 | FR-40, NFR-17 | Should | 5 | Cần nâng cấp | Sprint 6 |

---

### 5.2. Thống kê Tổng hợp Product Backlog

| Phân loại | Số lượng Hạng mục | Tổng Story Points (SP) | Tỷ trọng SP |
| :--- | :---: | :---: | :---: |
| **Theo Ưu tiên MoSCoW** | | | |
| — Must Have | 31 | 189 SP | 71.3% |
| — Should Have | 15 | 71 SP | 26.8% |
| — Could Have | 2 | 5 SP | 1.9% |
| **Theo Trạng thái hiện tại (so với mã nguồn thực)** | | | |
| — Đã có (bảo trì / ghép MVC) | 3 | 8 SP | 3.0% |
| — Cần nâng cấp (chuyển server-side / CSDL / UI) | 32 | 159 SP | 60.0% |
| — Mới (thiết kế & xây mới hoàn toàn) | 13 | 98 SP | 37.0% |
| **TỔNG CỘNG (9 Epics, 48 User Stories)** | **48** | **265 SP** | **100%** |

---

### 5.3. Đề xuất Chia Sprint & Lộ trình Phát hành (Release Roadmap)

Kế hoạch triển khai gồm **6 Sprint (mỗi Sprint 2 tuần — tổng 12 tuần)**, tổ chức theo nguyên tắc ưu tiên **Nền tảng CSDL & Tái cấu trúc MVC trước** để tránh nợ kỹ thuật khi xây dựng các phân hệ mới (Vocab Swipe Deck, Trung tâm JLPT đủ dạng bài, Server Storage).

```mermaid
flowchart LR
    S1["Sprint 1 (Tuần 1-2) — CSDL mới, MVC & Auth/OTP (50 SP)"]
    S2["Sprint 2 (Tuần 3-4) — Đồng bộ N5-N1, Swipe Deck, Import, Kanji/SRS (66 SP)"]
    S3["Sprint 3 (Tuần 5-6) — Trung tâm JLPT đủ form ★/Dokkai/Choukai (56 SP)"]
    S4["Sprint 4 (Tuần 7-8) — AI Sensei, Kaiwa STT & Kho Tài liệu Storage (46 SP)"]
    S5["Sprint 5 (Tuần 9-10) — Cộng đồng, Premium đối soát & Gamification (24 SP)"]
    S6["Sprint 6 (Tuần 11-12) — Admin Panel, Bảo mật OWASP & Golive (23 SP)"]

    S1 -->|"Release 0.9: Foundation"| S2
    S2 -->|"Release 1.0: Core Learning"| S3
    S3 -->|"Release 1.1: JLPT Center"| S4
    S4 -->|"Release 1.2: AI & Library"| S5
    S5 -->|"Release 1.3: Community & Pro"| S6
    S6 -->|"Release 1.4: Production"| PROD["Vận hành Chính thức ShiroKoto"]
```

| Sprint | Thời gian | Tên Giai đoạn / Release | Trọng tâm bàn giao (Deliverables) | Hạng mục Backlog chính | Tổng SP |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **Sprint 1** | Tuần 1–2 | **Release 0.9 — Nền tảng CSDL, MVC & Xác thực** | Áp dụng lược đồ CSDL mới (từ `04-database-design-and-dbms.md`), chạy migration an toàn từ 7 bảng cũ; tái cấu trúc toàn bộ `src/App.tsx` và Backend sang mô hình MVC RESTful; hoàn thiện Auth server-side (hash mật khẩu, Cookie JWT, OTP server-side TTL 5 phút, Guest Landing & Preview). | BL-01 → BL-08 | **50 SP** |
| **Sprint 2** | Tuần 3–4 | **Release 1.0 — Lõi Học tập & Đồng bộ N5–N1** | Đồng bộ khóa học N5–N1 toàn cục; xây dựng **Vocab Swipe Deck** kéo phải/trái tự động đẩy SM-2 SRS; Nhập nhanh Excel/CSV/JSON/Paste/AI OCR; nâng cấp Thư viện Kanji (sửa lỗi lệch Canvas mobile), Ngữ pháp so sánh & SM-2 SRS server-side; thống nhất Oasis Light Theme. | BL-09 → BL-22 | **66 SP** |
| **Sprint 3** | Tuần 5–6 | **Release 1.1 — Trung tâm Ôn luyện & Thi thử JLPT** | Ra mắt Phòng luyện đề JLPT chuẩn hóa đủ dạng bài: Từ vựng Goi, Kanji, Ngữ pháp + **dạng sắp xếp dấu sao ★**, **Đọc hiểu song ngữ Dokkai**, **Nghe hiểu Choukai**; **Full Timed Mock Exam N5–N1** chấm điểm server-side thang 180 + điểm liệt; Lịch sử thi & Ôn câu sai. | BL-23 → BL-31 | **56 SP** |
| **Sprint 4** | Tuần 7–8 | **Release 1.2 — AI Sensei, Kaiwa & Kho Tài liệu thực** | Chuyển Kho Tài liệu sang lưu tệp vật lý thực tế trên Server Storage (gỡ Base64 `localStorage`), tải đúng file gốc và trích xuất từ vựng thẳng vào SRS; lưu lịch sử chat AI Sensei + hạn mức server-side; nâng cấp Kaiwa đồng bộ N5–N1 kèm Web Speech STT thực và AI chấm câu. | BL-32 → BL-39 | **46 SP** |
| **Sprint 5** | Tuần 9–10 | **Release 1.3 — Cộng đồng, Premium & Gamification** | Diễn đàn Cộng đồng & Phiếu góp ý lưu CSDL thực có chống XSS/CSRF; quy trình nâng cấp gói `Standard`/`Plus`/`Pro` đối soát server-side (sửa triệt để lỗi `"gold"`); chuẩn hóa hệ thống XP, Streak, Huy hiệu và Bạn đồng hành Kuri theo thương hiệu ShiroKoto. | BL-40 → BL-44 | **24 SP** |
| **Sprint 6** | Tuần 11–12 | **Release 1.4 — Quản trị, Bảo mật & Golive** | Hoàn thiện Admin Panel (Quản lý User/RBAC, Ngân hàng Học liệu & Câu hỏi JLPT, Xử lý Góp ý, Nhật ký Bảo mật thực, Chế độ Bảo trì server-side & Giám sát sức khỏe CSDL/Storage); kiểm thử tải, bảo mật OWASP, WCAG 2.1 AA và phát hành chính thức. | BL-45 → BL-48 | **23 SP** |

---

### 5.4. Tiêu chí Hoàn thành Chung của Mỗi Sprint (Definition of Done — DoD)

1. **Tuân thủ Kiến trúc MVC & CSDL:** Không có logic nghiệp vụ hay truy vấn dữ liệu nằm trực tiếp trong View; không dùng `localStorage` để lưu trữ dữ liệu cốt lõi hay tệp Base64.
2. **Đồng bộ thương hiệu & Cấp độ:** Toàn bộ giao diện và email sử dụng thống nhất **ShiroKoto — Nihongo Academy**; mọi phân hệ học tập phản hồi tức thì khi đổi cấp độ `N5`–`N1`.
3. **Bảo mật & Phân quyền:** Mọi API ghi/quản trị/trả phí đều kiểm tra xác thực, RBAC và hạn mức gói thành viên trên Backend.
4. **Kiểm thử & Chất lượng:** Đạt 100% Acceptance Criteria của từng User Story trong Sprint, không lỗi biên dịch TypeScript và đã qua kiểm thử hồi quy các luồng lõi (Auth/OTP, Swipe → SM-2 SRS, Thi thử JLPT, Upload/Download tài liệu).
