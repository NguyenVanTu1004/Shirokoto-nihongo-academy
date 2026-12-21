# KIẾN TRÚC PHẦN MỀM ĐA GÓC NHÌN — SHIROKOTO — NIHONGO ACADEMY

> **Dự án:** ShiroKoto — Nihongo Academy (Nền tảng tự học tiếng Nhật toàn diện JLPT N5–N1)  
> **Phạm vi tài liệu:** Đặc tả kiến trúc theo chuẩn **ISO/IEC/IEEE 42010** & mô hình **4+1 / Views and Beyond** (System Context, Module View — Fullstack MVC, Component & Connector View, Allocation View & ADRs)  
> **Phiên bản:** 2.0 (Kiến trúc mục tiêu Fullstack MVC & Nâng cấp toàn diện)  
> **Ngôn ngữ & Stack nền tảng:** TypeScript 5.8, React 19, Vite 6, Tailwind CSS v4, Node.js/Express 4, Google Gemini SDK (`@google/genai`), Nodemailer, Relational DBMS (PostgreSQL 16/17 khuyến nghị / MySQL 8.4 kế thừa), Redis, Object Storage (S3/R2/GCS).

---

## Mục lục

1. [Tổng quan Kiến trúc & Mục tiêu Chất lượng](#1-tổng-quan-kiến-trúc--mục-tiêu-chất-lượng)
2. [System Context View (Góc nhìn Khung cảnh Hệ thống)](#2-system-context-view-góc-nhìn-khung-cảnh-hệ-thống)
3. [Module View (Góc nhìn Mô-đun — Kiến trúc Fullstack MVC)](#3-module-view-góc-nhìn-mô-đun--kiến-trúc-fullstack-mvc)
4. [Component & Connector (C&C) View (Góc nhìn Thành phần & Kết nối lúc thực thi)](#4-component--connector-cc-view-góc-nhìn-thành-phần--kết-nối-lúc-thực-thi)
5. [Allocation View (Góc nhìn Phân bổ — Triển khai, Phân công & ADRs)](#5-allocation-view-góc-nhìn-phân-bổ--triển-khai-phân-công--adrs)

---

## 1. Tổng quan Kiến trúc & Mục tiêu Chất lượng

### 1.1. Đánh giá hiện trạng kiến trúc từ mã nguồn thực tế (As-Is Assessment)

Qua rà soát trực tiếp mã nguồn dự án, phiên bản hiện tại của **ShiroKoto — Nihongo Academy** đã chứng minh được tính khả thi về mặt sản phẩm (MVP giàu tính năng), nhưng tồn tại **7 nút thắt kiến trúc nghiêm trọng** cản trở khả năng mở rộng, bảo mật và bảo trì dài hạn:

| # | Tệp tin hiện trạng | Vấn đề kiến trúc được ghi nhận | Tác động kỹ thuật & nghiệp vụ |
|---|---|---|---|
| 1 | `src/App.tsx` (8.389 dòng, ~448 KB) | **Frontend Monolith ("God Component"):** Gom chung toàn bộ state, dữ liệu giả lập, gọi API, xử lý Auth/OTP, thuật toán SRS, chấm thi và **13 màn hình nghiệp vụ** (`dashboard`, `vocab`, `kanji`, `grammar`, `srs`, `exams`, `ai-sensei`, `kaiwa`, `materials`, `community`, `subscription`, `specs`, `admin-panel`) trong một file duy nhất. Chỉ có 7 module nhỏ được tách (`GuestLandingView`, `AuthModal`, `ShiroKotoLogo`, `CompanionPet`, `KaiwaPractice`, `QuickReviewModal`, `StudyMaterials`). | Mọi thay đổi nhỏ gây re-render diện rộng; xung đột merge Git liên tục; khó viết Unit Test; không thể lazy-load bundle theo tuyến đường. |
| 2 | `server/routes/apiRoutes.ts`, `server/controllers/dbController.ts`, `server/services/dbService.ts` | **Backend MVC nửa vời:** `dbService.ts` được viết sẵn nhưng **không được import ở bất kỳ đâu**; `dbController.ts` viết câu lệnh SQL thô trực tiếp trong Controller; thiếu hoàn toàn tầng `middlewares/`, `validators/`, `repositories/`; toàn bộ dữ liệu đồng bộ qua 2 endpoint "đổ toàn bộ" `GET /api/db/load-all` và `POST /api/db/sync-all`. | Vi phạm Single Responsibility; nguy cơ ghi đè mất dữ liệu khi nhiều học viên dùng đồng thời; rò rỉ dữ liệu người dùng khác khi `load-all`; sai lệch schema (`gold` trong `dbController.ts` vs `plus`/`pro` trong `src/types.ts`). |
| 3 | `src/App.tsx` (L2602, L3020) vs `server/routes/apiRoutes.ts` | **Endpoint gọi bị đứt gãy (Broken API Contracts):** Frontend gọi `/api/notifications/notify-comment` và `/api/notifications/notify-streak`, nhưng `apiRoutes.ts` chỉ khai báo **8 route** thuộc 4 nhóm (`/health`, 3 route `/db/*`, `/auth/send-otp`, 3 route `/gemini/*`), không tồn tại nhóm `/api/notifications/*`. | Các tính năng thông báo cộng đồng và nhắc chuỗi học (streak) bị lỗi `404` ngầm phía client. |
| 4 | `src/views/components/AuthModal.tsx`, `src/App.tsx` (L7701), `server/controllers/authController.ts` | **Xác thực & OTP phía Client (Insecure Client-side Auth):** Đăng nhập/đăng ký, kiểm tra mật khẩu và sinh mã OTP 6 số đang xử lý ở trình duyệt rồi gửi `{ email, otp }` lên `/api/auth/send-otp`; không có mật khẩu băm chuẩn server-side, không có JWT/Session HttpOnly, không giới hạn số lần nhập sai OTP. | Lỗ hổng bảo mật nghiêm trọng (OWASP A01/A07): kẻ tấn công có thể bypass đăng nhập, đọc OTP trên client, leo thang quyền `admin` qua sửa `localStorage`. |
| 5 | `src/components/StudyMaterials.tsx`, `src/types.ts` | **Lưu tệp nhị phân bằng Base64 trong `localStorage`:** Thuộc tính `fileDataUrl` nhúng nội dung file PDF/Excel/Word thành chuỗi Base64 và ghi vào `localStorage` (giới hạn cứng ~5 MB/origin). | Tràn `QuotaExceededError` ngay khi tải 1–2 giáo trình thật; người dùng trên thiết bị khác không tải được tài liệu; phình bộ nhớ trình duyệt. |
| 6 | `database-mysql/db-connection.ts`, `database-mysql/jsonDbHelper.ts` | **Fallback một chiều & giả lập SQL sơ khai:** Khi MySQL từ chối kết nối, cờ `useLocalFallback = true` chuyển vĩnh viễn sang đọc/ghi `local_database.json` bằng bộ parse chuỗi SQL thủ công (chỉ hỗ trợ 6 bảng, bỏ qua `exam_results`, không hỗ trợ transaction thật hay `WHERE`/`JOIN` phức tạp). | Không đồng bộ ngược lại DBMS khi DB phục hồi; dễ hỏng file JSON khi ghi đồng thời (race condition). |
| 7 | `server/controllers/aiController.ts` (680 dòng) | **Trộn lẫn điều phối HTTP, xử lý tệp và gọi AI:** Một controller duy nhất kiêm giải mã PDF/DOCX/XLSX, cắt ngắn văn bản 30.000 ký tự, định nghĩa Prompt/Schema, vòng lặp fallback 6 model Gemini và bộ `localHeuristicParser`. | Khó kiểm thử riêng lẻ từng bộ trích xuất; không có cache, không có rate-limit theo gói cước (Standard/Plus/Pro) hay audit chi phí token. |

### 1.2. Tầm nhìn Kiến trúc Mục tiêu (To-Be Architecture Vision)

Kiến trúc mục tiêu nâng cấp **ShiroKoto — Nihongo Academy** thành hệ thống web **Fullstack MVC phân tầng chặt chẽ (Strict Layered Fullstack MVC + Modular Monolith)** sẵn sàng vận hành thực tế cho hàng chục nghìn học viên:

- **Frontend MVC sạch:** Tách triệt để `Models` (Domain Types, DTOs, Validators), `Controllers` (API Services, Custom Hooks, Global State Stores — nổi bật là **Global JLPT Level Store** đồng bộ cấp độ N5–N1 xuyên suốt mọi màn hình), và `Views` (Lazy-loaded Pages + Reusable UI Components theo hệ thiết kế Oasis sáng).
- **Backend MVC chuẩn hóa:** Áp dụng chuỗi xử lý nhất quán `Route → Middleware (Auth/RBAC/RateLimit/Upload) → Validator (Zod) → Controller → Domain Service → Repository → DBMS / Storage / External Integration`.
- **Giao tiếp RESTful chuẩn tài nguyên:** Loại bỏ hoàn toàn `load-all`/`sync-all`; thay bằng các API tài nguyên phân trang, lọc theo cấp độ JLPT, giao dịch nguyên tử (atomic) cho Swipe Từ vựng → SM-2 SRS, Luyện đề JLPT đầy đủ dạng bài (Goi, Kanji, Bunpou ★, Dokkai song ngữ, Choukai audio), Upload/Trích xuất tài liệu thật trên server.
- **Bảo mật theo chiều sâu (Defense-in-Depth):** Toàn bộ Auth, JWT Access + Refresh Token (HttpOnly Cookie), RBAC (`guest`, `learner`, `admin`), gói thành viên (`standard`, `plus`, `pro`) và OTP 6 số có TTL + chống brute-force đều được thực thi và kiểm chứng ở Server.

### 1.3. Mục tiêu Chất lượng (Quality Attribute Scenarios — Chuẩn SEI/Bass)

Bảng dưới đây định lượng 5 thuộc tính chất lượng cốt lõi chi phối toàn bộ quyết định kiến trúc trong tài liệu này:

| Mã QA | Thuộc tính chất lượng | Nguồn kích thích (Source) | Kích thích (Stimulus) | Thành phần chịu tác động (Artifact) | Môi trường (Environment) | Phản hồi hệ thống (Response) | Thước đo kiểm chứng (Response Measure) |
|---|---|---|---|---|---|---|---|
| **QA-01** | **Maintainability** (Khả năng bảo trì) | Lập trình viên Frontend / Backend | Bổ sung dạng bài mới trong Trung tâm JLPT (ví dụ: dạng ghép sao ★) hoặc sửa công thức SM-2 | Frontend MVC Modules & Backend Service/Repository | Giai đoạn phát triển / bảo trì | Thay đổi chỉ khu trú trong đúng module nghiệp vụ (`exams/` hoặc `srs/`), không phá vỡ các màn hình khác; kiểm thử tự động xác nhận không hồi quy | Kích thước mỗi file View/Controller $\le 400$ dòng; thời gian thêm 1 sub-module $\le 2$ ngày công; độ phủ Unit Test tầng Service $\ge 80\%$ |
| **QA-02** | **Performance** (Hiệu năng) | Học viên (SPA Client) | Thực hiện thao tác kéo thẻ Từ vựng (Swipe trái/phải), chuyển đổi cấp độ N5–N1, hoặc tra cứu từ điển 5.000+ từ | Frontend Store, REST API, Redis Cache, DB Indexes | Vận hành bình thường (500 người dùng đồng thời) | Giao diện phản hồi tức thì (Optimistic UI) cho thao tác Swipe; API trả danh sách lọc theo cấp độ và phân trang từ DB có chỉ mục hoặc Cache | Thời gian phản hồi API đọc (p95) $\le 200\text{ ms}$; API ghi Swipe/SRS (p95) $\le 250\text{ ms}$; First Contentful Paint (FCP) $\le 1.8\text{ s}$; tải trang đầu JS bundle giảm $\ge 55\%$ nhờ Code Splitting |
| **QA-03** | **Security** (Bảo mật) | Người dùng chưa xác thực hoặc kẻ tấn công | Tấn công dò mã OTP quên mật khẩu, giả mạo quyền `admin`, tải lên file độc hại, hoặc SQL Injection / XSS | Auth Middleware, OTP Service, Upload Validator, Repository Layer | Môi trường Production công khai Internet | Chặn request vượt ngưỡng Rate Limit; xác thực chữ ký JWT & vai trò RBAC trên server; kiểm tra Magic Bytes file upload; truy vấn 100% Parameterized SQL | Khóa tạm OTP sau tối đa 5 lần nhập sai / 15 phút; OTP hết hạn cứng sau 5 phút; 0 mật khẩu plaintext (Argon2id/Bcrypt cost $\ge 12$); 0 lỗ hổng Critical/High theo OWASP Top 10 |
| **QA-04** | **Availability & Resilience** (Tính sẵn sàng & Phục hồi) | Hệ thống bên ngoài (Gemini API, SMTP) hoặc sự cố mạng cục bộ | Gemini API trả lỗi `429 Quota Exceeded` / timeout, hoặc SMTP thật chưa cấu hình trong môi trường Dev | AI Orchestrator, Mail Service, DB Connection Pool | Vận hành Production hoặc Dev cục bộ | AI Orchestrator tự động chuyển tiếp qua chuỗi model dự phòng và cuối cùng kích hoạt Offline Heuristic Parser; Mail Service fallback sang Ethereal ở Dev; DB Pool tự kết nối lại | Uptime dịch vụ lõi (Auth, Học tập, Thi JLPT) $\ge 99.5\%$/tháng; tỷ lệ trích xuất tài liệu không sập ứng dụng đạt $100\%$ nhờ tầng dự phòng; RPO $\le 15$ phút, RTO $\le 30$ phút |
| **QA-05** | **Extensibility** (Khả năng mở rộng) | Đội ngũ phát triển sản phẩm | Tích hợp thêm nhà cung cấp AI khác (ví dụ OpenAI/Claude), cổng thanh toán (VNPay/MoMo/Stripe), hoặc chuyển đổi từ Local Disk sang Cloudflare R2/S3 | Adapter Interfaces (`StorageProvider`, `AiProvider`, `MailProvider`, `Repository`) | Khi nâng cấp phiên bản hoặc tăng quy mô | Chỉ cần viết lớp triển khai (Adapter) mới theo Interface đã định nghĩa và đổi biến cấu hình môi trường, không sửa tầng Controller/Domain Service | Thời gian hoán đổi Storage/Mail/AI provider $\le 1$ ngày công; 0 dòng thay đổi trong Business Logic tầng Domain Service |

---

## 2. System Context View (Góc nhìn Khung cảnh Hệ thống)

### 2.1. Sơ đồ Khung cảnh Hệ thống (System Context Diagram)

Góc nhìn Khung cảnh xác định ranh giới rõ ràng giữa **Hệ thống ShiroKoto — Nihongo Academy** (hộp trung tâm) với toàn bộ tác nhân con người và các hệ thống phần mềm/hạ tầng bên ngoài.

```mermaid
flowchart TB
    %% Actors
    Guest["Khách vãng lai (Guest)\nXem Landing Page, dùng thử giới hạn"]
    Learner["Học viên (Standard / Plus / Pro)\nHọc N5-N1, Swipe SRS, Thi JLPT, AI, Kaiwa"]
    Admin["Quản trị viên (Admin)\nQuản trị học liệu, đề thi, người dùng, bảo mật"]

    %% Core System Boundary
    subgraph SystemBoundary["Ranh giới Hệ thống: ShiroKoto — Nihongo Academy"]
        CoreSystem["ShiroKoto Fullstack Platform\n(SPA React 19 + Express REST API\n+ Domain Services + File Pipeline)"]
    end

    %% External Systems
    Gemini["Google Gemini API\n(AI Sensei, OCR Ảnh, Trích xuất tài liệu)"]
    SMTP["SMTP Server / Ethereal Mail\n(Gửi OTP, Cảnh báo bảo mật, Nhắc Streak)"]
    WebSpeech["Trình duyệt Web Speech API\n(TTS phát âm ja-JP & STT luyện Kaiwa)"]
    Storage["Hệ thống Lưu trữ Tệp\n(Local Disk Dev / S3, R2, GCS Prod)"]
    DBMS["Hệ quản trị CSDL & Cache\n(PostgreSQL 16/17 hoặc MySQL 8.4 + Redis)"]
    ImportSources["Nguồn nhập liệu bên ngoài\n(GitHub Raw, Google Drive, JTest, Excel/CSV/PDF)"]

    %% Interactions - Users
    Guest -->|"HTTPS / Trình duyệt Web"| CoreSystem
    Learner -->|"HTTPS / REST JSON + Multipart"| CoreSystem
    Admin -->|"HTTPS / Admin REST API (RBAC)"| CoreSystem

    %% Interactions - External Systems
    CoreSystem <-->|"HTTPS / JSON SDK (@google/genai)"| Gemini
    CoreSystem -->|"SMTP / STARTTLS (Nodemailer)"| SMTP
    CoreSystem <-->|"Browser Runtime API (Client-side)"| WebSpeech
    CoreSystem <-->|"S3 API / File Stream (Multipart)"| Storage
    CoreSystem <-->|"TCP TLS / SQL Pool + Redis RESP"| DBMS
    ImportSources -->|"File Upload / HTTPS Fetch (JSON, XLSX, CSV, PDF)"| CoreSystem
```

### 2.2. Đặc tả Ranh giới Hệ thống, Tác nhân & Tích hợp bên ngoài

#### A. Tác nhân con người (Human Actors)

| Tác nhân | Vai trò & Quyền hạn (RBAC) | Dữ liệu đầu vào (Inbound) | Dữ liệu đầu ra (Outbound) |
|---|---|---|---|
| **Khách vãng lai (Guest)** | Truy cập công khai chưa đăng nhập; xem `GuestLandingView`, giáo trình mẫu giới hạn, đăng ký tài khoản hoặc yêu cầu khôi phục mật khẩu. | Thông tin đăng ký, thông tin đăng nhập, email yêu cầu OTP. | Trang giới thiệu sản phẩm, giáo trình mẫu công khai, phiên đăng nhập (JWT/Cookie). |
| **Học viên (Standard / Plus / Pro)** | Học toàn bộ phân hệ đồng bộ theo cấp độ N5–N1: Từ vựng (Swipe Deck), Kanji (tập viết Canvas), Ngữ pháp, SM-2 SRS, Trung tâm luyện thi JLPT đầy đủ dạng bài, AI Sensei, Kaiwa, Tài liệu học tập, Cộng đồng, Gói thành viên. Hạn mức AI/tài liệu tuân theo cấp gói cước. | Thao tác Swipe thẻ, bài làm trắc nghiệm/thi thử, câu hỏi chat AI, ảnh chụp OCR, tệp tải lên (nếu được phép), bài viết/bình luận cộng đồng, phản hồi hệ thống. | Lộ trình & thống kê tiến độ, lịch ôn SM-2 SRS, kết quả chấm điểm & phân tích lỗi sai JLPT, lời giải thích từ AI Sensei, tệp tài liệu tải xuống, âm thanh phát âm tiếng Nhật. |
| **Quản trị viên (Admin)** | Toàn quyền quản trị nội dung (CRUD Từ vựng, Kanji, Ngữ pháp, Ngân hàng đề thi JLPT, Tài liệu chính thức), nhập liệu hàng loạt (Bulk Import), quản lý người dùng/khóa tài khoản, xử lý phản hồi, theo dõi Nhật ký bảo mật & bảo trì. | Bộ học liệu hàng loạt (Excel/CSV/JSON/PDF), tệp đề thi/audio nghe hiểu, cấu hình người dùng/phân quyền, thao tác duyệt/xóa nội dung. | Bảng điều khiển thống kê hệ thống, trạng thái kết nối DBMS/Storage, báo cáo sự cố bảo mật, nhật ký bảo trì (Audit Logs). |

#### B. Hệ thống bên ngoài (External Systems & Infrastructure)

| Hệ thống ngoài | Vai trò trong kiến trúc | Giao thức & Cơ chế kết nối | Luồng dữ liệu Vào / Ra | Cơ chế chịu lỗi (Fallback / Resilience) |
|---|---|---|---|---|
| **Google Gemini API** | Cung cấp năng lực AI đa phương thức: Gia sư AI Sensei hội thoại nhiều lượt, quét OCR từ vựng từ ảnh, và bóc tách học liệu (Từ vựng/Ngữ pháp/Câu hỏi) từ PDF/DOCX/XLSX. | HTTPS (TLS 1.3), JSON Payload & Structured JSON Schema thông qua SDK `@google/genai`. | **Out:** Prompt hệ thống, lịch sử chat, ảnh Base64 hoặc văn bản trích xuất ($\le 30.000$ ký tự).<br>**In:** Văn bản Markdown (Tutor) hoặc mảng JSON đúng Schema (OCR/Parser). | Chuỗi fallback đa model (`gemini-2.5-flash` → `1.5-flash` → `2.0-flash` → `2.5-pro`); nếu toàn bộ API lỗi/hết quota thì chuyển sang **Offline Heuristic Parser** cục bộ cho luồng trích xuất tài liệu. |
| **SMTP Server / Ethereal Mail** | Gửi email giao dịch thực tế: mã OTP 6 số đặt lại mật khẩu, thông báo bình luận mới, nhắc duy trì chuỗi học (Streak), cảnh báo bảo mật. | SMTP / STARTTLS (cổng 587 hoặc 465) qua thư viện `nodemailer`. | **Out:** Email đích, tiêu đề, mẫu HTML thương hiệu ShiroKoto, mã OTP/nội dung thông báo.<br>**In:** `messageId`, trạng thái chấp nhận từ máy chủ SMTP (`previewUrl` nếu dùng Ethereal). | Tự động dùng Ethereal Test Account khi thiếu biến môi trường SMTP ở Dev; hỗ trợ hàng đợi retry ở Production để không nghẽn luồng HTTP chính. |
| **Web Speech API (Browser)** | Cung cấp tổng hợp giọng nói tiếng Nhật (`speechSynthesis`, giọng `ja-JP`) cho từ vựng/ví dụ/nghe hiểu và nhận diện giọng nói (`SpeechRecognition`) cho luyện phản xạ Kaiwa. | Browser Native Runtime API (chạy trực tiếp trên máy khách, không tốn băng thông server). | **Out:** Chuỗi chữ Nhật (Kanji/Hiragana), tốc độ đọc (`rate`), luồng micro người dùng.<br>**In:** Âm thanh phát ra loa; văn bản nhận diện (transcript) tiếng Nhật. | Khi trình duyệt không hỗ trợ `SpeechRecognition` (ví dụ Firefox), giao diện tự động hạ cấp êm sang chế độ chọn đáp án gợi ý & nhập văn bản Kaiwa; với bài nghe JLPT ưu tiên file Audio tĩnh lưu trên Storage. |
| **Object Storage / Local Disk** | Lưu trữ tệp nhị phân thực tế cho phân hệ Tài liệu học tập (PDF, DOCX, XLSX, MP3 nghe hiểu JLPT, ảnh đại diện) thay cho Base64 trong `localStorage`. | Local Filesystem Stream (Dev) hoặc S3-Compatible HTTPS API — AWS S3 / Cloudflare R2 / GCS (Prod) dùng Presigned URL / Stream. | **Out:** Luồng tệp nhị phân đã kiểm duyệt MIME/dung lượng + khóa đối tượng (`storage_key`).<br>**In:** Stream tải xuống (`Content-Disposition: attachment`) hoặc Presigned Download URL có thời hạn. | Trừu tượng hóa sau `IStorageProvider`; kiểm tra checksum & giới hạn dung lượng (Tài liệu ≤ 25 MB, Ảnh OCR ≤ 10 MB, Audio Choukai ≤ 50 MB) trước khi ghi. |
| **Hệ quản trị CSDL (DBMS) & Redis** | Lưu trữ bền vững toàn bộ thực thể nghiệp vụ (người dùng, học liệu N5–N1, tiến độ Swipe, SRS, ngân hàng câu hỏi & kết quả thi JLPT, cộng đồng, nhật ký). Redis đảm nhận lưu OTP có TTL, cache truy vấn đọc nhiều và bộ đếm Rate Limit. | TCP/TLS qua Connection Pool (`pg` cho PostgreSQL 16/17 khuyến nghị hoặc `mysql2` cho MySQL 8.4) và giao thức Redis RESP. | **Out:** Parameterized SQL / Transaction ACID; lệnh `SETEX`/`INCR` (Redis).<br>**In:** Tập bản ghi có phân trang, kết quả thống kê tổng hợp, trạng thái khóa/OTP. | Connection Pool tự động reconnect; ở môi trường Dev cục bộ nếu chưa bật Redis có thể dùng `InMemoryStore` tương thích giao diện; sao lưu định kỳ + PITR ở Production. |
| **Nguồn nhập liệu bên ngoài** | Cung cấp bộ từ vựng, Kanji, ngữ pháp, đề thi từ kho cộng đồng (GitHub Raw JSON/CSV), Google Drive/Sheets export, hoặc tệp đề JTest/JLPT do giáo viên/Admin chuẩn bị. | File Upload Multipart (`.xlsx`, `.csv`, `.json`, `.pdf`, `.docx`, `.txt`) hoặc HTTPS Fetch được xác thực tên miền hợp lệ (SSRF allowlist). | **Out:** Yêu cầu tải tệp dữ liệu nguồn (nếu nhập từ URL cho phép).<br>**In:** Dữ liệu thô cần chuẩn hóa, khử trùng lặp và xem trước trước khi ghi vào CSDL. | Sanitize toàn bộ dữ liệu đầu vào; giới hạn tên miền allowlist khi fetch URL; hiển thị màn hình Preview để người dùng xác nhận trước khi commit DB. |

---

## 3. Module View (Góc nhìn Mô-đun — Kiến trúc Fullstack MVC)

### 3.1. Sơ đồ Phân tầng & Phân rã Mô-đun Fullstack MVC

Kiến trúc áp dụng mẫu **Fullstack MVC phân tầng chặt chẽ** ở cả hai phía Frontend (`src/`) và Backend (`server/`), giao tiếp qua hợp đồng API thống nhất (`shared/` types & DTOs).

```mermaid
flowchart TB
    subgraph FE["Frontend — Client-side MVC (React 19 + TypeScript + Vite)"]
        direction TB
        FE_Views["Views Layer (src/views/)\nPages theo 13 phân hệ + Shared UI Components\n(GuestLanding, VocabSwipe, KanjiPad, ExamCenter...)"]
        FE_Controllers["Controllers Layer (src/controllers/)\nCustom Hooks, Global Stores (Auth, Global JLPT Level)\n& Typed API Clients"]
        FE_Models["Models Layer (src/models/)\nDomain Interfaces, DTOs, Form Schemas\n& Pure Domain Helpers (SM-2 preview, Lesson mapper)"]
        FE_Utils["Frontend Utilities (src/utils/)\nWeb Speech TTS/STT Wrapper, Audio Player, Formatters"]

        FE_Views --> FE_Controllers
        FE_Views --> FE_Models
        FE_Views --> FE_Utils
        FE_Controllers --> FE_Models
        FE_Controllers --> FE_Utils
    end

    subgraph SharedContract["Hợp đồng giao tiếp (HTTPS / REST JSON + Multipart)"]
        API_Contract["REST API v1 (/api/v1/*)\nJSON Envelope + Error Codes + JWT/HttpOnly Cookie"]
    end

    subgraph BE["Backend — Server-side Layered MVC (Node.js + Express + TypeScript)"]
        direction TB
        BE_Routes["Routes Layer (server/routes/)\nĐịnh tuyến phân hệ (/auth, /vocab, /srs, /exams, /ai, /materials...)"]
        BE_Middlewares["Middlewares Layer (server/middlewares/)\nJWT Auth, RBAC Guard, Subscription Quota, Rate Limit, Multer Upload, Error Handler"]
        BE_Validators["Validators Layer (server/validators/)\nKiểm tra & làm sạch Request Body/Query/Params (Zod)"]
        BE_Controllers["Controllers Layer (server/controllers/)\nĐiều phối HTTP Request/Response — Không chứa SQL"]
        BE_Services["Services Layer (server/services/)\nNghiệp vụ cốt lõi: Auth/OTP, SM-2 Engine, Exam Grader,\nAI Orchestrator, Document Parser, Notification Dispatcher"]
        BE_Repositories["Repositories Layer (server/repositories/)\nTruy vấn Parameterized SQL / Transaction ACID theo thực thể"]
        BE_Models["Models & Entities (server/models/)\nSchema Mapping, Domain Entities & DB Driver Abstraction"]
        BE_Infra["Config & Integrations (server/config/, server/integrations/)\nDB Pool, Redis Client, Storage Provider, Gemini Client, SMTP Mailer"]

        BE_Routes --> BE_Middlewares
        BE_Middlewares --> BE_Validators
        BE_Validators --> BE_Controllers
        BE_Controllers --> BE_Services
        BE_Services --> BE_Repositories
        BE_Services --> BE_Infra
        BE_Repositories --> BE_Models
        BE_Repositories --> BE_Infra
    end

    FE_Controllers <-->|"HTTPS / JSON & Multipart"| API_Contract
    API_Contract <-->|"Express Router"| BE_Routes
```

### 3.2. Cây Thư mục Chuẩn Đề xuất (Fullstack MVC Project Layout)

```text
WebTuHocTiengNhat/
├── server.ts                          # Entry point khởi tạo Express, gắn Vite HMR (Dev) / Static (Prod)
├── shared/                            # Hợp đồng dùng chung FE & BE (tránh lệch kiểu như 'gold' vs 'pro')
│   ├── constants/                     # JLPT levels, roles, subscription tiers, error codes
│   └── types/                         # API Response Envelope, DTO interfaces
├── server/                            # === BACKEND MVC ===
│   ├── app.ts                         # Cấu hình Express app, CORS, Helmet, CookieParser, ErrorHandler
│   ├── config/                        # Quản lý cấu hình & biến môi trường đã validate
│   │   ├── env.ts                     # Validate .env (DB, JWT, SMTP, GEMINI, STORAGE, REDIS)
│   │   ├── database.ts                # Khởi tạo DB Connection Pool (PostgreSQL/MySQL)
│   │   ├── redis.ts                   # Kết nối Redis (fallback InMemory cho Dev)
│   │   └── storage.ts                 # Factory chọn LocalDiskStorage hoặc S3/R2Storage
│   ├── routes/                        # Định tuyến tách theo từng miền nghiệp vụ
│   │   ├── index.ts                   # Gom toàn bộ routes dưới tiền tố /api/v1
│   │   ├── auth.routes.ts             # /auth (register, login, refresh, logout, forgot-otp, verify-otp, reset)
│   │   ├── learning.routes.ts         # /vocab, /kanji, /grammar (hỗ trợ filter ?level=N5..N1)
│   │   ├── srs.routes.ts              # /srs (due cards, swipe-action, submit-review, stats)
│   │   ├── exam.routes.ts             # /exams (list, start-attempt, autosave, submit, history, mistakes)
│   │   ├── ai.routes.ts               # /ai (tutor, scan-vocab, parse-document, chat-sessions)
│   │   ├── kaiwa.routes.ts            # /kaiwa (scenarios, evaluate-turn)
│   │   ├── material.routes.ts         # /materials (multipart upload, download stream, extract-vocab)
│   │   ├── community.routes.ts        # /community (posts, comments, likes, reports)
│   │   ├── notification.routes.ts     # /notifications (notify-comment, notify-streak, inbox)
│   │   └── admin.routes.ts            # /admin (users, bulk-import, security-logs, maintenance, health)
│   ├── middlewares/                   # Lớp lọc & bảo vệ request
│   │   ├── auth.middleware.ts         # Xác thực Access Token JWT
│   │   ├── rbac.middleware.ts         # Kiểm tra vai trò (admin/learner) & gói cước (standard/plus/pro)
│   │   ├── rateLimit.middleware.ts    # Giới hạn tần suất cho Auth/OTP/AI/Upload
│   │   ├── upload.middleware.ts       # Multer streaming + kiểm tra MIME/Magic-Bytes/Size
│   │   └── error.middleware.ts        # Chuẩn hóa lỗi toàn cục (AppError -> JSON chuẩn)
│   ├── validators/                    # Schema kiểm tra đầu vào bằng Zod cho từng route
│   │   ├── auth.validator.ts
│   │   ├── learning.validator.ts
│   │   ├── exam.validator.ts
│   │   └── material.validator.ts
│   ├── controllers/                   # Tầng Controller mỏng: nhận req, gọi Service, trả res
│   │   ├── auth.controller.ts
│   │   ├── vocab.controller.ts
│   │   ├── kanji.controller.ts
│   │   ├── grammar.controller.ts
│   │   ├── srs.controller.ts
│   │   ├── exam.controller.ts
│   │   ├── ai.controller.ts
│   │   ├── material.controller.ts
│   │   ├── community.controller.ts
│   │   ├── notification.controller.ts
│   │   └── admin.controller.ts
│   ├── services/                      # Tầng Nghiệp vụ lõi (Business Logic)
│   │   ├── auth.service.ts            # Argon2id/Bcrypt, JWT Issue/Rotate, Server-side OTP
│   │   ├── vocab.service.ts           # CRUD, đồng bộ cấp độ, nhập hàng loạt, tách Excel/CSV
│   │   ├── srs.service.ts             # Thuật toán SM-2 thuần, xử lý Swipe trái/phải -> hàng đợi SRS
│   │   ├── exam.service.ts            # Tạo phiên thi, chống gian lận thời gian, chấm điểm theo Mondai
│   │   ├── aiOrchestrator.service.ts  # Quản lý Prompt, chuỗi fallback model Gemini, Heuristic fallback
│   │   ├── documentParser.service.ts  # Bóc tách PDF/DOCX/XLSX/CSV/TXT độc lập khỏi Controller
│   │   ├── material.service.ts        # Lưu trữ file qua StorageProvider, kiểm quyền tải & trích xuất
│   │   ├── notification.service.ts    # Điều phối thông báo bình luận, nhắc chuỗi học & email
│   │   └── admin.service.ts           # Audit bảo mật, quản lý người dùng, thống kê hệ thống
│   ├── repositories/                  # Tầng Truy cập dữ liệu (100% Parameterized SQL / Query Builder)
│   │   ├── base.repository.ts         # Hỗ trợ Transaction Unit-of-Work & phân trang
│   │   ├── user.repository.ts
│   │   ├── otpSession.repository.ts
│   │   ├── vocab.repository.ts
│   │   ├── kanji.repository.ts
│   │   ├── grammar.repository.ts
│   │   ├── srs.repository.ts
│   │   ├── exam.repository.ts
│   │   ├── material.repository.ts
│   │   ├── community.repository.ts
│   │   └── auditLog.repository.ts
│   ├── models/                        # Định nghĩa Entity nội bộ & ánh xạ cột DB <-> Domain Object
│   │   ├── user.model.ts
│   │   ├── learning.model.ts
│   │   ├── srs.model.ts
│   │   ├── exam.model.ts
│   │   └── material.model.ts
│   └── integrations/                  # Lớp Adapter giao tiếp dịch vụ bên ngoài
│       ├── gemini.client.ts           # Bao bọc @google/genai (kế thừa cải tiến từ aiModel.ts)
│       ├── smtp.mailer.ts             # Nodemailer + Ethereal Dev Fallback
│       └── storage.adapter.ts         # IStorageProvider -> LocalDiskAdapter / S3R2Adapter
└── src/                               # === FRONTEND MVC ===
    ├── main.tsx                       # Khởi tạo React Root, ErrorBoundary, Providers
    ├── App.tsx                        # Chỉ còn Router & Layout Shell (< 150 dòng)
    ├── models/                        # Frontend Models: domain types, state shapes, validators
    │   ├── auth.model.ts
    │   ├── curriculum.model.ts        # Vocab, Kanji, Grammar, Global JLPT Level
    │   ├── srs.model.ts
    │   ├── exam.model.ts              # Đầy đủ cấu trúc Mondai (Goi/Kanji/★/Dokkai/Choukai)
    │   ├── material.model.ts
    │   └── community.model.ts
    ├── controllers/                   # Frontend Controllers: API Clients, Stores & Custom Hooks
    │   ├── api/                       # Fetch/Axios wrapper tự gắn Bearer Token & auto-refresh 401
    │   │   ├── httpClient.ts
    │   │   ├── auth.api.ts
    │   │   ├── learning.api.ts
    │   │   ├── srs.api.ts
    │   │   ├── exam.api.ts
    │   │   ├── ai.api.ts
    │   │   ├── material.api.ts
    │   │   └── admin.api.ts
    │   ├── stores/                    # Global State Management (Zustand / Context tách miền)
    │   │   ├── useAuthStore.ts        # Phiên đăng nhập, RBAC, gói cước
    │   │   ├── useCourseLevelStore.ts # Nguồn chân lý duy nhất đồng bộ JLPT N5-N1 toàn ứng dụng
    │   │   └── useNotificationStore.ts
    │   └── hooks/                     # Controller hooks cho từng màn hình
    │       ├── useAuthController.ts
    │       ├── useVocabSwipeController.ts
    │       ├── useKanjiCanvasController.ts
    │       ├── useSrsController.ts
    │       ├── useExamController.ts
    │       ├── useAiSenseiController.ts
    │       └── useMaterialsController.ts
    ├── views/                         # Frontend Views: thuần trình bày (Presentation)
    │   ├── layouts/                   # MainAppLayout (Sidebar + Topbar Level Switcher), GuestLayout
    │   ├── pages/                     # 13 trang tách biệt, hỗ trợ React.lazy()
    │   │   ├── GuestLandingView.tsx
    │   │   ├── DashboardView.tsx
    │   │   ├── VocabHubView.tsx       # Chứa SwipeDeck + BulkImportDrawer + LessonFilter
    │   │   ├── KanjiLibraryView.tsx   # Chứa StrokeAnimator + WritingCanvas + RadicalSearch
    │   │   ├── GrammarHubView.tsx
    │   │   ├── SrsReviewView.tsx
    │   │   ├── JlptExamCenterView.tsx # Chứa các tab Goi/Kanji/Bunpou ★/Dokkai/Choukai/Mock/History
    │   │   ├── AiSenseiView.tsx
    │   │   ├── KaiwaPracticeView.tsx
    │   │   ├── StudyMaterialsView.tsx
    │   │   ├── CommunityView.tsx
    │   │   ├── SubscriptionView.tsx
    │   │   └── AdminPanelView.tsx
    │   └── components/                # UI tái sử dụng (ShiroKotoLogo, AuthModal, CompanionPet, QuickReviewModal, LevelBadge, AudioPlayer, Pagination)
    └── utils/                         # Hàm tiện ích thuần (Web Speech TTS/STT, định dạng ngày, CSV parser client)
```

### 3.3. Bảng Trách nhiệm từng Mô-đun (Module Responsibilities)

| Lớp / Mô-đun | Phạm vi | Trách nhiệm chính | Điều KHÔNG được làm (Boundary Guard) |
|---|---|---|---|
| **FE `views/`** | Frontend | Hiển thị giao diện Oasis, bắt sự kiện người dùng (kéo thẻ Swipe, nét vẽ Canvas, chọn đáp án thi), gọi hàm từ `controllers/hooks/`. | Không gọi `fetch()` trực tiếp; không chứa công thức SM-2 hay chấm điểm đề thi; không thao tác `localStorage` để lưu dữ liệu nghiệp vụ lớn. |
| **FE `controllers/stores/`** | Frontend | Duy trì trạng thái chia sẻ toàn cục: `useAuthStore` (người dùng, vai trò) và đặc biệt `useCourseLevelStore` (khi đổi N5→N4, tự động phát sự kiện/cập nhật query key khiến Dashboard, Từ vựng, Kanji, Ngữ pháp, SRS, Đề thi, Tài liệu, Kaiwa đồng bộ lập tức). | Không render JSX; không chứa logic nghiệp vụ nhạy cảm phía server (như xác thực OTP hay cấp quyền admin). |
| **FE `controllers/api/`** | Frontend | Đóng gói HTTP client (`httpClient.ts`), tự động đính kèm Access Token, bắt lỗi `401` để gọi `/api/v1/auth/refresh` một lần duy nhất (token refresh queue), chuẩn hóa thông điệp lỗi tiếng Việt. | Không giữ UI state hay gọi `alert()`/`toast()` trực tiếp. |
| **BE `routes/` & `middlewares/`** | Backend | Ánh xạ URL + HTTP Method tới Controller; kiểm chứng JWT, RBAC (`requireRole`), hạn mức gói cước (`requireQuota`), giới hạn tốc độ (`rateLimit`), và kiểm duyệt tệp upload Multipart. | Không truy vấn bảng dữ liệu nghiệp vụ (trừ kiểm tra trạng thái tài khoản/session qua Auth/Cache). |
| **BE `validators/`** | Backend | Xác thực kiểu dữ liệu, độ dài chuỗi, giá trị enum (`N5..N1`, `vocab/kanji/...`), định dạng email và cấu trúc payload bằng Zod trước khi vào Controller. | Không gọi DB hay xử lý logic nghiệp vụ. |
| **BE `controllers/`** | Backend | Trích xuất dữ liệu đã xác thực từ `req`, gọi đúng phương thức của `Service`, ánh xạ kết quả sang HTTP Status (`200/201/204/4xx`) và JSON Envelope chuẩn. | **Tuyệt đối không viết SQL**, không gọi trực tiếp `pool.execute`, không chứa vòng lặp fallback AI hay xử lý file nhị phân (khắc phục lỗi ở `dbController.ts` & `aiController.ts`). |
| **BE `services/`** | Backend | Thực thi toàn bộ quy tắc nghiệp vụ: thuật toán SM-2 (`srs.service.ts`), chấm điểm JLPT & phân loại lỗi sai (`exam.service.ts`), băm mật khẩu & OTP (`auth.service.ts`), điều phối AI đa model + Heuristic (`aiOrchestrator.service.ts`), trích xuất PDF/DOCX/XLSX (`documentParser.service.ts`). | Không phụ thuộc vào đối tượng `req`/`res` của Express để dễ tái sử dụng cho CLI/Cronjob và dễ viết Unit Test. |
| **BE `repositories/`** | Backend | Đóng gói toàn bộ truy vấn SQL có tham số hóa (Parameterized Queries), quản lý Transaction ACID, phân trang, sắp xếp và ánh xạ giữa hàng CSDL với Domain Model. | Không chứa logic nghiệp vụ (như công thức tính điểm hay quy tắc giới hạn gói Plus/Pro). |
| **BE `integrations/`** | Backend | Bao bọc các SDK bên ngoài (`@google/genai`, `nodemailer`, S3/R2/LocalDisk) sau các Interface chuẩn để cô lập thay đổi nhà cung cấp. | Không biết về quy tắc nghiệp vụ học tập hay cấu trúc HTTP API. |

### 3.4. Ma trận Phụ thuộc (Allowed-to-Use Dependency Matrix)

Nguyên tắc vàng: **Phụ thuộc một chiều từ trên xuống dưới (Acyclic Layered Dependency)** — lớp dưới không bao giờ được `import` lớp trên.

| Mô-đun sử dụng (Caller) ↓ \ Được phép gọi (Callee) → | FE Views | FE Controllers | FE Models/Utils | BE Routes/MW | BE Validators | BE Controllers | BE Services | BE Repositories | BE Models/Config | BE Integrations |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **FE Views** | — | **Có** | **Có** | Không | Không | Không | Không | Không | Không | Không |
| **FE Controllers (Hooks/Stores/API)** | Không | Cùng lớp (Store/API) | **Có** | Qua HTTP | Không | Không | Không | Không | Không | Không |
| **FE Models & Utils** | Không | Không | — | Không | Không | Không | Không | Không | Không | Không |
| **BE Routes & Middlewares** | Không | Không | Không | — | **Có** | **Có** | Chỉ Auth/Cache | Không | **Có** | Không |
| **BE Validators** | Không | Không | Không | Không | — | Không | Không | Không | **Có** (Shared) | Không |
| **BE Controllers** | Không | Không | Không | Không | **Có** | — | **Có** | **CẤM** | **Có** | **CẤM** |
| **BE Services** | Không | Không | Không | Không | Không | Không | Liên Service | **Có** | **Có** | **Có** |
| **BE Repositories** | Không | Không | Không | Không | Không | Không | Không | — | **Có** | Không |
| **BE Integrations** | Không | Không | Không | Không | Không | Không | Không | Không | **Có** (Env) | — |

### 3.5. Lộ trình Tách Refactor An toàn từ `src/App.tsx` (8.389 dòng) Hiện tại

Để tránh rủi ro "đập đi xây lại" gây gián đoạn sản phẩm, quá trình chuyển đổi sang Fullstack MVC áp dụng mẫu **Strangler Fig (Tách dần theo lát cắt dọc)** trong 5 pha kiểm soát chặt bằng `npm run lint` (`tsc --noEmit`) và kiểm thử hồi quy ở mỗi pha:

| Pha | Tên pha refactor | Phạm vi tách từ mã nguồn hiện tại | Kết quả kiểm chứng (Definition of Done) |
|---|---|---|---|
| **Pha 0** | **Chuẩn hóa Hợp đồng & Nền tảng** | Tạo `shared/types/`, chuẩn hóa `server/app.ts`, `error.middleware.ts`, `httpClient.ts`, sửa lệch kiểu `gold` → `pro`, bổ sung khung `/api/v1/notifications/*` khắc phục lỗi 404 ở `App.tsx` (L2602, L3020). | `tsc --noEmit` sạch lỗi; toàn bộ tính năng cũ vẫn chạy bình thường. |
| **Pha 1** | **Tách Auth, RBAC & Global JLPT Level Store** | Đưa state đăng nhập và luồng `AuthModal` (hiện trộn trong `App.tsx` L599, L7701) sang `useAuthStore` + `auth.controller.ts`/`auth.service.ts` phía server; tạo `useCourseLevelStore` và `MainAppLayout` (Sidebar + Topbar). | Đăng nhập/OTP chạy 100% ở server; đổi cấp độ N5–N1 trên Topbar cập nhật đồng bộ state toàn cục. |
| **Pha 2** | **Tách 4 Phân hệ Học tập Lõi** | Trích xuất lần lượt 4 nhánh `activeTab` lớn khỏi `App.tsx`: `vocab` (L3500 → `VocabHubView` + Swipe Deck), `kanji` (L3784 → `KanjiLibraryView` + Canvas), `grammar` (L4136 → `GrammarHubView`), `srs` (L4288 → `SrsReviewView`), kèm API Backend `/vocab`, `/kanji`, `/grammar`, `/srs`. | `src/App.tsx` giảm xuống dưới ~4.500 dòng; thao tác Swipe và ôn SM-2 lưu nguyên tử vào DBMS thay vì `sync-all`. |
| **Pha 3** | **Tách Trung tâm Thi JLPT, AI Sensei & Tài liệu** | Trích xuất `exams` (L4434 → `JlptExamCenterView` nâng cấp đủ Goi/Kanji/★/Dokkai/Choukai/Mock), `ai-sensei` (L4961 → `AiSenseiView`), refactor `StudyMaterials.tsx` bỏ `localStorage` Base64 sang Multipart Upload + Server Storage; tách `aiController.ts` thành `aiOrchestrator.service.ts` + `documentParser.service.ts`. | Tải lên/tải xuống file 15–25 MB mượt mà; chấm thi JLPT diễn ra ở server; trích xuất từ vựng có Fallback an toàn. |
| **Pha 4** | **Tách Dashboard, Cộng đồng, Gói cước & Quản trị** | Trích xuất `dashboard` (L3138), `community` (L5111), `subscription` (L5359), `specs` (L5648), `admin-panel` (L5774); gọt `src/App.tsx` về đúng vai trò Router & Lazy-load Shell ($\le 150$ dòng); gỡ bỏ hoàn toàn `load-all`/`sync-all` và `dbService.ts` dư thừa cũ. | 100% phân hệ chạy trên kiến trúc Fullstack MVC mới; giảm kích thước bundle khởi đầu $\ge 55\%$. |

---

## 4. Component & Connector (C&C) View (Góc nhìn Thành phần & Kết nối lúc thực thi)

### 4.1. Sơ đồ Thành phần & Kết nối lúc Thực thi (Runtime C&C Architecture)

Sơ đồ dưới đây mô tả các tiến trình/thành phần đang chạy lúc thực thi (Runtime Components) và các kênh giao tiếp (Connectors) giữa chúng.

```mermaid
flowchart LR
    subgraph ClientRuntime["Browser Runtime (SPA Client)"]
        SPA["React 19 SPA\n(Pages + Global Level Store\n+ Swipe Gesture + Kanji Canvas)"]
        BrowserSpeech["Web Speech Engine\n(TTS ja-JP & STT Kaiwa)"]
        SPA <-->|"Browser API"| BrowserSpeech
    end

    subgraph EdgeLayer["Edge / Gateway"]
        Proxy["Reverse Proxy / API Gateway\n(TLS 1.3, Gzip/Brotli, Rate Limit)"]
    end

    subgraph AppServer["Node.js / Express Runtime (Stateless API Server)"]
        direction TB
        MW["Security & Input Pipeline\n(JWT Auth + RBAC + Quota\n+ Zod Validator + Multer Stream)"]
        Controllers["REST API Controllers\n(Auth, Vocab/SRS, Kanji, Grammar,\nExam, AI, Materials, Community, Admin)"]

        subgraph CoreServices["Domain Services Runtime"]
            AuthSvc["Auth & OTP Service\n(Argon2id/Bcrypt + CSPRNG OTP)"]
            SrsSvc["SM-2 SRS & Progress Engine"]
            ExamSvc["JLPT Exam & Grading Engine"]
            NotifySvc["Notification Dispatcher"]
            FileEngine["File Processing & Storage Engine\n(MIME Check + pdf-parse/mammoth/xlsx)"]
            AiOrch["AI Orchestrator\n(Multi-Model Fallback +\nOffline Heuristic Parser)"]
        end

        DataAccess["Repository & Data Access Layer\n(SQL Pool Manager + Cache Client)"]

        MW --> Controllers
        Controllers --> AuthSvc
        Controllers --> SrsSvc
        Controllers --> ExamSvc
        Controllers --> NotifySvc
        Controllers --> FileEngine
        Controllers --> AiOrch
        FileEngine --> AiOrch
        AuthSvc --> DataAccess
        SrsSvc --> DataAccess
        ExamSvc --> DataAccess
        NotifySvc --> DataAccess
        FileEngine --> DataAccess
        AiOrch --> DataAccess
    end

    subgraph DataAndExt["Persistence, Storage & External Services"]
        DB[("Relational DBMS\nPostgreSQL 16/17\nhoặc MySQL 8.4")]
        Redis[("Redis Cache\n(OTP TTL, Rate Limit,\nHot Vocab/Kanji Cache)")]
        ObjStore[("Object Storage\n(S3 / R2 / GCS\nhoặc Local Disk Dev)")]
        GeminiExt["Google Gemini API\n(HTTPS REST / SDK)"]
        SmtpExt["SMTP Mail Server\n(Real SMTP / Ethereal)"]
    end

    SPA <-->|"HTTPS / REST JSON\n+ Multipart FormData"| Proxy
    Proxy <-->|"HTTP/1.1 Keep-Alive"| MW
    DataAccess <-->|"SQL Connection Pool (TLS)"| DB
    DataAccess <-->|"Redis RESP Protocol"| Redis
    FileEngine <-->|"Stream / S3 API"| ObjStore
    AiOrch <-->|"HTTPS JSON (Timeout + Retry)"| GeminiExt
    AuthSvc -->|"SMTP / STARTTLS"| SmtpExt
    NotifySvc -->|"SMTP / STARTTLS"| SmtpExt
```

### 4.2. Đặc tả Các Kênh Kết nối (Connectors Specification)

| Tên Connector | Đầu nối (Từ → Đến) | Giao thức & Định dạng | Đặc tính chất lượng & Kiểm soát vận hành |
|---|---|---|---|
| **C1: REST API JSON** | SPA Client ↔ API Gateway ↔ Express Server | HTTPS (TLS 1.3), `application/json`, UTF-8 | Chuẩn bao thư `{ success, data, meta, error }`; đính kèm `Authorization: Bearer <accessToken>` và `HttpOnly; Secure; SameSite=Lax` cookie cho Refresh Token; nén Gzip/Brotli. |
| **C2: Multipart File Stream** | SPA Client ↔ Express (`Multer`) ↔ File Engine | HTTPS `multipart/form-data` & `application/octet-stream` | Streaming trực tiếp không đọc trọn tệp vào JSON Base64; giới hạn cứng theo loại tệp (**Tài liệu ≤ 25 MB**, **Ảnh OCR ≤ 10 MB**, **Audio Choukai ≤ 50 MB**); kiểm tra Magic Bytes tránh giả mạo đuôi file; tải xuống trả `Content-Disposition` hoặc Presigned URL hết hạn sau 5 phút. |
| **C3: SQL Connection Pool** | Repository Layer ↔ Relational DBMS | TCP/TLS (PostgreSQL wire protocol hoặc MySQL protocol) | Bể kết nối giới hạn (`min: 2, max: 20`), `statement_timeout` 10 giây chống truy vấn treo, 100% Prepared/Parameterized Statements, hỗ trợ ACID Transaction cho các luồng đa bảng (Swipe→SRS, Nộp bài thi). |
| **C4: Cache & Ephemeral Store** | Auth/RateLimit/Repository ↔ Redis | TCP (RESP3) | Lưu mã OTP băm với `EX 300` (5 phút), bộ đếm số lần thử sai OTP/Login, cache danh mục Từ vựng/Kanji/Ngữ pháp theo cấp độ `N5..N1` (TTL 10 phút, xóa cache khi Admin cập nhật). |
| **C5: External AI HTTPS** | AI Orchestrator ↔ Google Gemini API | HTTPS REST/JSON qua `@google/genai` | Timeout mỗi lượt gọi model 20 giây; chuỗi fallback tuần tự giữa các phiên bản Flash/Pro; tự động hạ cấp sang `Offline Heuristic Parser` khi mất mạng hoặc hết quota. |
| **C6: Transactional SMTP** | Auth/Notification Service ↔ SMTP Server / Ethereal | SMTP over STARTTLS (port 587/465) | Bật xác thực TLS chuẩn ở Production (`rejectUnauthorized: true`, khắc phục cờ `false` hiện tại trong `authController.ts`); tự động fallback sang Ethereal chỉ khi `NODE_ENV !== 'production'`. |

### 4.3. Biểu đồ Tuần tự cho 4 Luồng Nghiệp vụ Trọng tâm (Sequence Diagrams)

#### (a) Luồng Đăng nhập & Quên mật khẩu OTP bảo mật phía Server

Khắc phục hoàn toàn điểm yếu sinh OTP phía trình duyệt hiện tại: toàn bộ tạo mã, băm, kiểm tra hết hạn, chống brute-force và cấp token đặt lại mật khẩu đều nằm trên Server.

```mermaid
sequenceDiagram
    autonumber
    actor User as Học viên (SPA)
    participant AuthCtrl as AuthController
    participant AuthSvc as AuthService
    participant Redis as Redis / OTP Store
    participant DB as DBMS (users, user_sessions)
    participant SMTP as SMTP / Ethereal Mailer

    rect rgb(238, 246, 255)
        Note over User,DB: Nhánh 1: Đăng nhập bảo mật (JWT Access + HttpOnly Refresh Cookie)
        User->>AuthCtrl: POST /api/v1/auth/login { identifier, password }
        AuthCtrl->>AuthSvc: authenticate(identifier, password, ip)
        AuthSvc->>Redis: Kiểm tra giới hạn đăng nhập sai theo IP/Email
        AuthSvc->>DB: SELECT user FROM users WHERE email = ? OR username = ?
        DB-->>AuthSvc: Bản ghi user (chứa password_hash, role, membership, status)
        AuthSvc->>AuthSvc: So khớp mật khẩu bằng Argon2id / Bcrypt
        alt Sai mật khẩu hoặc tài khoản bị khóa
            AuthSvc->>Redis: Tăng bộ đếm lỗi (INCR fail_count)
            AuthSvc->>DB: Ghi system_audit_logs (log_category="security", action="LOGIN_FAILED")
            AuthCtrl-->>User: 401 Unauthorized (Thông báo chung, không lộ tài khoản tồn tại)
        else Hợp lệ
            AuthSvc->>DB: INSERT user_sessions (hashed refreshToken, expiresAt, device)
            AuthSvc-->>AuthCtrl: { accessToken (15m), refreshToken (7d), userProfile }
            AuthCtrl-->>User: 200 OK + Set-Cookie(refreshToken, HttpOnly, Secure, SameSite=Lax)
        end
    end

    rect rgb(255, 247, 237)
        Note over User,SMTP: Nhánh 2: Quên mật khẩu & Xác thực OTP phía Server
        User->>AuthCtrl: POST /api/v1/auth/forgot-password { email }
        AuthCtrl->>AuthSvc: requestPasswordResetOtp(email, ip)
        AuthSvc->>Redis: Kiểm tra Rate Limit (tối đa 3 lần / 15 phút & 5 lần / giờ)
        AuthSvc->>DB: Kiểm tra email tồn tại trong users
        AuthSvc->>AuthSvc: Sinh OTP 6 chữ số bằng crypto.randomInt (CSPRNG) & băm SHA-256
        AuthSvc->>Redis: Lưu otp_hash + attempts=0 với TTL = 300s (và ghi otp_verifications)
        AuthSvc->>SMTP: Gửi email HTML ShiroKoto chứa mã OTP thật
        SMTP-->>AuthSvc: Đã gửi (messageId / previewUrl ở Dev)
        AuthCtrl-->>User: 200 OK { message: "Nếu email hợp lệ, mã OTP đã được gửi" }

        User->>AuthCtrl: POST /api/v1/auth/verify-otp { email, otp }
        AuthCtrl->>AuthSvc: verifyOtp(email, otp)
        AuthSvc->>Redis: Lấy otp_hash, attempts (kiểm tra TTL & attempts < 5)
        AuthSvc->>AuthSvc: So sánh timingSafeEqual(hash(otp), otp_hash)
        alt OTP sai hoặc hết hạn
            AuthSvc->>Redis: Tăng attempts (khóa nếu >= 5)
            AuthCtrl-->>User: 400 Bad Request { error: "OTP không hợp lệ hoặc đã hết hạn" }
        else OTP khớp
            AuthSvc->>Redis: Xóa OTP đã dùng & tạo reset_token dùng 1 lần (TTL 10 phút)
            AuthCtrl-->>User: 200 OK { resetToken }
        end

        User->>AuthCtrl: POST /api/v1/auth/reset-password { resetToken, newPassword }
        AuthCtrl->>AuthSvc: resetPassword(resetToken, newPassword)
        AuthSvc->>Redis: Xác thực & thu hồi ngay resetToken
        AuthSvc->>DB: UPDATE users SET password_hash = Argon2id(newPassword)
        AuthSvc->>DB: REVOKE toàn bộ user_sessions cũ & ghi system_audit_logs (log_category="security")
        AuthCtrl-->>User: 200 OK { message: "Đổi mật khẩu thành công, vui lòng đăng nhập lại" }
    end
```

#### (b) Luồng Kéo thẻ Từ vựng (Swipe trái/phải) → Cập nhật SM-2 SRS → Lưu DB

Thể hiện tương tác cốt lõi của phân hệ Từ vựng (Vocabulary Swipe Deck): kéo phải = Đã nhớ (Mastered), kéo trái = Chưa nhớ (Needs Review → tự động đưa vào hàng đợi ôn tập SM-2 SRS) kèm Optimistic UI và đảm bảo nhất quán giao dịch (Transaction).

```mermaid
sequenceDiagram
    autonumber
    actor Learner as Học viên (VocabSwipeView)
    participant Hook as useVocabSwipeController
    participant API as SrsController (/api/v1/srs/swipe)
    participant SrsSvc as SrsService (SM-2 Engine)
    participant Repo as Vocab & Srs Repositories
    participant DB as Relational DBMS

    Learner->>Hook: Giữ & kéo thẻ từ vựng >= 90px (direction: "right" | "left", vocabId, level)
    Hook->>Hook: Optimistic UI: trượt thẻ ra khỏi deck, cập nhật bộ đếm phiên học tức thì
    Hook->>API: POST /api/v1/srs/swipe { vocabId, direction, responseTimeMs }
    API->>SrsSvc: processVocabSwipe(userId, vocabId, direction)

    SrsSvc->>Repo: BEGIN TRANSACTION
    SrsSvc->>Repo: Lấy bản ghi user_learning_progress (item_type="vocab") & srs_reviews hiện tại
    Repo->>DB: SELECT ... FOR UPDATE (tránh race condition khi bấm nhanh)
    DB-->>Repo: Trạng thái hiện tại (interval, repetition, efactor)

    alt Kéo PHẢI (direction = "right" — Đã nhớ / Mastered)
        SrsSvc->>SrsSvc: Gán chất lượng nhớ SM-2 q = 4 (Good)
        SrsSvc->>SrsSvc: Tính interval mới (1 -> 6 -> round(I * EF)), repetition + 1, EF mới >= 1.3
        SrsSvc->>Repo: UPSERT user_learning_progress (item_type="vocab", status="mastered", swipe_known_count + 1)
        SrsSvc->>Repo: UPSERT srs_reviews (last_grade=4, next_review_date = now + interval ngày)
        SrsSvc->>Repo: Cộng +10 XP & cập nhật daily_study_logs (users)
    else Kéo TRÁI (direction = "left" — Chưa nhớ / Needs Review)
        SrsSvc->>SrsSvc: Gán chất lượng nhớ SM-2 q = 1 (Again/Forgot)
        SrsSvc->>SrsSvc: Reset repetition = 0, interval = 0 (ôn lại ngay trong phiên/hôm nay), giảm EF (min 1.3)
        SrsSvc->>Repo: UPSERT user_learning_progress (item_type="vocab", status="learning", swipe_unknown_count + 1)
        SrsSvc->>Repo: UPSERT srs_reviews (item_type="vocab", last_grade=1, next_review_date = NOW())
    end

    Repo->>DB: COMMIT TRANSACTION
    DB-->>Repo: Xác nhận lưu thành công
    SrsSvc-->>API: { vocabStatus, srsCard, dueCount, xpGained, streakUpdated }
    API-->>Hook: 200 OK (JSON dữ liệu cập nhật)

    alt Thành công
        Hook->>Learner: Cập nhật badge số thẻ SRS đến hạn & thanh XP
    else Lỗi mạng / Server 5xx
        Hook->>Learner: Rollback thẻ về đầu bộ deck + hiện thông báo thử lại
    end
```

#### (c) Luồng Upload tài liệu → Lưu file server → Trích xuất từ vựng (Structured / AI)

Giải quyết triệt để giới hạn 5 MB của `localStorage`: tệp nhị phân được truyền bằng Multipart Stream lên server, kiểm duyệt an toàn, lưu vào Object Storage / Disk, và bóc tách từ vựng bằng nhánh tốc độ cao (Excel/CSV) hoặc nhánh AI Orchestrator kèm Heuristic Fallback (PDF/DOCX/TXT).

```mermaid
sequenceDiagram
    autonumber
    actor User as Admin / Học viên (StudyMaterialsView)
    participant UploadMW as Multer & MIME Validator
    participant MatCtrl as MaterialController
    participant MatSvc as MaterialService
    participant Storage as StorageAdapter (S3/R2 hoặc Disk)
    participant Parser as DocumentParserService
    participant AiOrch as AiOrchestratorService
    participant Gemini as Google Gemini API
    participant DB as DBMS (study_materials, vocabulary)

    User->>UploadMW: POST /api/v1/materials/upload (Multipart: file + metadata N5..N1)
    UploadMW->>UploadMW: Kiểm tra dung lượng (Tài liệu <= 25MB, Ảnh OCR <= 10MB, Audio <= 50MB) & Magic Bytes
    UploadMW->>MatCtrl: Chuyển tiếp tệp hợp lệ (file stream/buffer + metadata)
    MatCtrl->>MatSvc: uploadMaterial(userId, file, metadata)
    MatSvc->>Storage: putObject(storageKey, fileStream, mimeType)
    Storage-->>MatSvc: { storageKey, checksumSha256, fileSizeBytes }
    MatSvc->>DB: INSERT study_materials (id, uploaded_by, title, storage_key, mime_type, jlpt_level, status="ready")
    DB-->>MatSvc: Bản ghi material vừa tạo
    MatCtrl-->>User: 201 Created { materialId, downloadEndpoint, fileSize }

    Note over User,DB: Bước tiếp theo: Người dùng nhấn "Trích xuất từ vựng từ tài liệu"
    User->>MatCtrl: POST /api/v1/materials/:id/extract { targetType: "vocab", defaultLevel }
    MatCtrl->>MatSvc: extractVocabularyFromMaterial(materialId, userId, options)
    MatSvc->>DB: SELECT metadata & storage_key FROM study_materials WHERE id = ?
    MatSvc->>Storage: getObjectStream(storageKey)
    Storage-->>MatSvc: Luồng dữ liệu tệp gốc

    alt Tệp có cấu trúc bảng (Excel .xlsx / .csv)
        MatSvc->>Parser: parseStructuredSheet(buffer)
        Parser-->>MatSvc: Danh sách từ vựng chuẩn hóa trực tiếp (0 chi phí AI)
    else Tệp phi cấu trúc (PDF / DOCX / TXT)
        MatSvc->>Parser: extractRawText(buffer, mimeType) (pdf-parse / mammoth)
        Parser-->>MatSvc: Văn bản thô (cắt chunk an toàn <= 30.000 ký tự)
        MatSvc->>AiOrch: extractEntities(rawText, "vocab", defaultLevel)
        AiOrch->>Gemini: generateContent(responseSchema JSON, chuỗi model Flash/Pro)
        alt Gemini phản hồi hợp lệ
            Gemini-->>AiOrch: Mảng JSON từ vựng chuẩn hóa
        else Toàn bộ model Gemini lỗi / 429 Quota
            AiOrch->>AiOrch: Kích hoạt Offline Local Heuristic Parser (regex Nhật-Việt)
        end
        AiOrch-->>MatSvc: Danh sách từ vựng ứng viên + cờ extractionMode ("ai" | "heuristic")
    end

    MatSvc->>DB: UPDATE study_materials SET extracted_text = ..., extraction_status = "completed"
    MatCtrl-->>User: 200 OK { previewItems, extractionMode, duplicateWarnings }
    User->>MatCtrl: POST /api/v1/vocab/bulk-confirm { materialId, confirmedItems }
    MatCtrl->>DB: INSERT ... ON CONFLICT/DUPLICATE UPDATE vào bảng vocabulary
    MatCtrl-->>User: 201 Created { importedCount }
```

#### (d) Luồng Làm & Chấm bài Thi Thử JLPT Tổng hợp

Hỗ trợ đầy đủ cấu trúc đề thi JLPT thực tế (Goi, Kanji, Bunpou gồm dạng ghép sao ★, Dokkai đọc hiểu song ngữ, Choukai nghe hiểu có audio) với cơ chế bảo mật đáp án và chấm điểm hoàn toàn phía Server.

```mermaid
sequenceDiagram
    autonumber
    actor Learner as Học viên (JlptExamCenterView)
    participant ExamCtrl as ExamController
    participant ExamSvc as ExamService
    participant DB as DBMS (jlpt_exams, jlpt_questions, exam_attempts)
    participant Storage as Object Storage (Audio MP3)

    Learner->>ExamCtrl: GET /api/v1/exams?level=N3&mode=mock
    ExamCtrl->>DB: Truy vấn danh sách đề thi theo Global JLPT Level (N3)
    DB-->>ExamCtrl: Danh sách đề thi + thống kê điểm cao nhất của học viên
    ExamCtrl-->>Learner: 200 OK { exams }

    Learner->>ExamCtrl: POST /api/v1/exams/:examId/attempts/start
    ExamCtrl->>ExamSvc: startExamAttempt(userId, examId)
    ExamSvc->>DB: INSERT exam_attempts (status="in_progress", started_at=NOW(), expires_at=NOW()+duration)
    ExamSvc->>DB: SELECT câu hỏi theo nhóm Mondai (Goi, Kanji, Bunpou ★, Dokkai, Choukai)
    ExamSvc->>ExamSvc: LOẠI BỎ trường correct_index & explanation trước khi trả về client
    ExamSvc->>Storage: Tạo Signed Audio URL (nếu có phần Nghe hiểu Choukai)
    ExamCtrl-->>Learner: 201 Created { attemptId, serverDeadline, sections, audioUrls }

    loop Trong thời gian làm bài (tự động lưu mỗi 30 giây hoặc khi chuyển phần)
        Learner->>ExamCtrl: PATCH /api/v1/exams/attempts/:attemptId/autosave { answers }
        ExamCtrl->>DB: UPSERT câu trả lời nháp vào exam_attempt_answers
        ExamCtrl-->>Learner: 200 OK { savedAt }
    end

    Learner->>ExamCtrl: POST /api/v1/exams/attempts/:attemptId/submit { finalAnswers }
    ExamCtrl->>ExamSvc: submitAndGradeAttempt(userId, attemptId, finalAnswers)
    ExamSvc->>DB: BEGIN TRANSACTION
    ExamSvc->>DB: Kiểm tra attempt thuộc userId, chưa nộp, kiểm tra thời gian (cộng grace period 15s)
    ExamSvc->>DB: Tải đáp án chuẩn (correct_index, explanation, section_weight) từ jlpt_questions
    ExamSvc->>ExamSvc: Chấm điểm từng phần (Kiến thức ngôn ngữ / Đọc hiểu / Nghe hiểu), xét điểm liệt & Đạt/Không đạt
    ExamSvc->>DB: Lưu từng câu trả lời & is_correct vào exam_attempt_answers
    ExamSvc->>DB: UPDATE exam_attempts (status="submitted", scaled_score, section_scores_json, is_passed, time_spent_seconds)
    ExamSvc->>DB: Cộng XP, cập nhật streak & đánh dấu các câu sai để ôn lại (Mistake Bank)
    ExamSvc->>DB: COMMIT TRANSACTION
    ExamSvc-->>ExamCtrl: Báo cáo điểm chi tiết + lời giải thích song ngữ từng câu sai
    ExamCtrl-->>Learner: 200 OK { scoreReport, sectionBreakdown, wrongQuestionsWithExplanation, xpGained }
```

---

## 5. Allocation View (Góc nhìn Phân bổ — Triển khai, Phân công & ADRs)

### 5.1. Deployment View — Môi trường Phát triển (Development Environment)

Trong môi trường Development, dự án kế thừa ưu thế khởi chạy 1 lệnh (`npm run dev` chạy `tsx server.ts`) tích hợp Vite HMR Middleware trên cùng cổng `3000`, đồng thời bổ sung Docker Compose tùy chọn cho DBMS và Redis để môi trường lập trình sát với Production.

```mermaid
flowchart TB
    subgraph DevMachine["Máy trạm Lập trình viên (Windows / macOS / Linux)"]
        Browser["Trình duyệt Dev\n(Chrome / Edge + DevTools\n+ Web Speech API)"]

        subgraph NodeProc["Tiến trình Node.js (tsx server.ts — Port 3000)"]
            ViteMW["Vite 6 HMR Middleware\n(Biên dịch React 19 + Tailwind v4 tức thì)"]
            ExpressAPI["Express REST API v1\n(Fullstack MVC Backend)"]
        end

        subgraph LocalInfra["Hạ tầng cục bộ (Docker Compose hoặc Native)"]
            LocalDB[("Local DBMS\nPostgreSQL 16 (5432)\nhoặc MySQL 8.4 (3307)")]
            LocalRedis[("Local Redis (6379)\nhoặc InMemory Fallback")]
            LocalDisk[("Local Filesystem\n./storage/uploads/")]
        end

        Browser <-->|"HTTP / WebSocket HMR (:3000)"| ViteMW
        Browser <-->|"HTTP / REST JSON & Multipart (:3000/api/v1)"| ExpressAPI
        ExpressAPI <-->|"TCP SQL Pool"| LocalDB
        ExpressAPI <-->|"RESP / In-Memory"| LocalRedis
        ExpressAPI <-->|"Node fs Stream"| LocalDisk
    end

    subgraph CloudDevExt["Dịch vụ ngoài (Dev / Sandbox)"]
        GeminiDev["Google Gemini API\n(API Key Dev)"]
        Ethereal["Ethereal Test SMTP\n(Tự khởi tạo khi chưa cấu hình SMTP thật)"]
    end

    ExpressAPI <-->|"HTTPS"| GeminiDev
    ExpressAPI -->|"SMTP STARTTLS"| Ethereal
```

### 5.2. Deployment View — Môi trường Sản phẩm (Production Environment)

Trong môi trường Production, hệ thống tách biệt hoàn toàn lớp tĩnh (Frontend CDN), lớp ứng dụng không trạng thái (Stateless Backend Containers dễ nhân bản ngang), lớp dữ liệu có sao lưu tự động, lớp Cache/OTP chuyên dụng và lớp lưu trữ tệp đối tượng (Object Storage).

```mermaid
flowchart TB
    Users["Người dùng Internet\n(Desktop / Tablet / Mobile Browser)"]

    subgraph EdgeCDN["Edge Network (Cloudflare / CDN + WAF)"]
        WAF["WAF, DDoS Protection\n& TLS 1.3 Termination"]
        StaticCDN["Static Assets CDN\n(React SPA dist/, JS/CSS Chunks, Fonts)"]
    end

    subgraph AppCluster["Application Tier (Cloud Run / Kubernetes / VPS Docker)"]
        Nginx["Reverse Proxy / Load Balancer\n(Nginx / Envoy — Routing /api/*)"]
        Node1["ShiroKoto API Instance #1\n(Node.js 22 LTS + Express Stateless)"]
        Node2["ShiroKoto API Instance #2\n(Node.js 22 LTS + Express Stateless)"]
        Worker["Background Worker / Cron\n(Nhắc Streak, Dọn OTP hết hạn, Backup Audit)"]
    end

    subgraph DataTier["Managed Data & Storage Tier (Private VPC)"]
        DBPrimary[("Managed DBMS Primary\nPostgreSQL 16/17 (hoặc MySQL 8.4)\nUTF-8mb4 / ACID")]
        DBBackup[("Automated Backups\nDaily Snapshot + PITR WAL/Binlog")]
        RedisProd[("Managed Redis\nOTP TTL, Rate-Limit,\nCurriculum Cache")]
        ObjStoreProd[("Object Storage\nCloudflare R2 / AWS S3 / GCS\nPDF, DOCX, XLSX, Audio MP3")]
    end

    subgraph ExternalProd["External SaaS & Observability"]
        GeminiProd["Google Gemini API\n(Production Quota & Key)"]
        SmtpProd["Transactional SMTP\n(Resend / AWS SES / SendGrid)"]
        Monitor["Observability Stack\n(Structured Logs + Metrics + Alerts)"]
    end

    Users <-->|"HTTPS (TLS 1.3)"| WAF
    WAF -->|"Static SPA Requests"| StaticCDN
    WAF -->|"API Requests (/api/v1/*)"| Nginx
    Nginx --> Node1
    Nginx --> Node2

    Node1 <-->|"Private TLS SQL Pool"| DBPrimary
    Node2 <-->|"Private TLS SQL Pool"| DBPrimary
    Worker <-->|"Private TLS SQL Pool"| DBPrimary
    DBPrimary -.->|"Continuous Replication / Snapshot"| DBBackup

    Node1 <-->|"Private TLS RESP"| RedisProd
    Node2 <-->|"Private TLS RESP"| RedisProd
    Worker <-->|"Private TLS RESP"| RedisProd

    Node1 <-->|"S3 HTTPS API"| ObjStoreProd
    Node2 <-->|"S3 HTTPS API"| ObjStoreProd
    StaticCDN -.->|"Presigned / Public Audio CDN"| ObjStoreProd

    Node1 <-->|"HTTPS"| GeminiProd
    Node2 <-->|"HTTPS"| GeminiProd
    Node1 -->|"SMTP TLS / API"| SmtpProd
    Worker -->|"SMTP TLS / API"| SmtpProd

    Node1 -.->|"JSON Logs & Metrics"| Monitor
    Node2 -.->|"JSON Logs & Metrics"| Monitor
```

### 5.3. So sánh Cấu hình Hạ tầng giữa các Môi trường

| Hạng mục | Development (Cục bộ) | Staging (Kiểm thử tích hợp) | Production (Vận hành chính thức) |
|---|---|---|---|
| **Frontend Serving** | Vite 6 HMR Middleware nhúng trong Express (`:3000`) | Static build phục vụ qua Nginx | Build tĩnh phân phối qua CDN (Cloudflare/Vercel/S3+CF) |
| **Backend Runtime** | 1 tiến trình `tsx server.ts` | 1 Container Node 22 LTS (`dist/server.cjs`) | $\ge 2$ Container Node 22 LTS Stateless sau Load Balancer |
| **Database** | Local PostgreSQL 16 hoặc MySQL 8.4 (Docker) | Managed DB cỡ nhỏ (dữ liệu ẩn danh) | Managed PostgreSQL 16/17 (hoặc MySQL 8.4) + Auto Snapshot + PITR |
| **Cache & OTP Store** | Local Redis hoặc `InMemoryAdapter` | Managed Redis đơn nút | Managed Redis có persistence/HA |
| **File Storage** | Thư mục cục bộ `./storage/uploads/` | Bucket Staging (R2/S3) | Bucket Production (R2/S3/GCS) + Presigned Download URL |
| **Email / SMTP** | Ethereal Test Account tự động | Sandbox SMTP (Mailtrap / Domain test) | Transactional SMTP chuẩn có SPF/DKIM/DMARC (`rejectUnauthorized: true`) |
| **Bí mật (Secrets)** | Tệp `.env` cục bộ (nằm trong `.gitignore`) | Secret Manager / CI Variables | Cloud Secret Manager + luân chuyển khóa định kỳ |

### 5.4. Work Assignment View (Góc nhìn Phân công Mô-đun theo Nhóm/Vai trò)

Góc nhìn phân công ánh xạ các module trong cây thư mục MVC tới các vai trò phát triển rõ ràng nhằm triệt tiêu xung đột mã nguồn (đặc biệt thay thế tình trạng mọi thành viên cùng sửa `src/App.tsx`):

| Vai trò / Nhóm phát triển | Mô-đun sở hữu độc quyền (Code Ownership) | Điểm giao tiếp bắt buộc (Interface Contract) |
|---|---|---|
| **Frontend Core & UI Systems Lead** | `src/views/layouts/`, `src/views/components/`, `src/controllers/stores/` (`useAuthStore`, `useCourseLevelStore`), `src/controllers/api/httpClient.ts`, `src/index.css` | Chuẩn hóa hệ thiết kế Oasis, Global Level Sync contract, cơ chế tự động làm mới JWT. |
| **Frontend Learning & Exam Engineer** | `src/views/pages/` (`VocabHubView`, `KanjiLibraryView`, `GrammarHubView`, `SrsReviewView`, `JlptExamCenterView`, `KaiwaPracticeView`) và các `use*Controller.ts` tương ứng | Chỉ tiêu thụ DTO trong `shared/types/` và API trong `src/controllers/api/`. |
| **Backend Core & Security Engineer** | `server/routes/`, `server/middlewares/`, `server/validators/`, `server/services/auth.service.ts`, `srs.service.ts`, `exam.service.ts`, `notification.service.ts` | Xuất bản đặc tả OpenAPI/REST cho Frontend; kiểm soát RBAC và quy tắc chấm điểm/SM-2. |
| **AI & Document Pipeline Engineer** | `server/services/aiOrchestrator.service.ts`, `documentParser.service.ts`, `material.service.ts`, `server/integrations/gemini.client.ts`, `storage.adapter.ts` | Đảm bảo JSON Schema đầu ra khớp `shared/types/` và cơ chế fallback không bao giờ trả lỗi 500 trắng. |
| **Database & DevOps Engineer** | `server/repositories/`, `server/config/`, kịch bản migration CSDL, `Dockerfile`, CI/CD pipeline, cấu hình Nginx/Redis/Backup | Cung cấp interface Repository sạch cho tầng Service; quản lý chỉ mục (indexing) và kế hoạch di trú không mất dữ liệu. |
| **QA & Security Reviewer** | Bộ kiểm thử tự động (`tests/unit/`, `tests/integration/`, `tests/e2e/`), kiểm tra OWASP, kiểm tra hồi quy đa cấp độ N5–N1 | Ký duyệt Quality Gates (QA-01..QA-05) trước mỗi bản phát hành. |

### 5.5. Các Quyết định Kiến trúc Quan trọng (Architecture Decision Records — ADRs)

| Mã ADR | Tiêu đề quyết định | Bối cảnh & Vấn đề | Quyết định kiến trúc | Hệ quả & Đánh đổi (Trade-offs) |
|---|---|---|---|---|
| **ADR-01** | **Áp dụng Kiến trúc Fullstack MVC (Modular Monolith) và phân rã `src/App.tsx`** | `src/App.tsx` dài 8.389 dòng gom 13 màn hình; `server/` mới có MVC nửa vời, `dbService.ts` bị bỏ trống. | Tổ chức mã nguồn theo Fullstack MVC phân tầng chặt (`Views ↔ Controllers ↔ Models` ở FE; `Routes → MW → Validators → Controllers → Services → Repositories` ở BE) trong một kho Modular Monolith triển khai thống nhất. | **Lợi ích:** Dễ bảo trì, tách công việc song song, hỗ trợ Code Splitting và Unit Test mà không gánh độ phức tạp vận hành của Microservices.<br>**Đánh đổi:** Tăng số lượng file/boilerplate ban đầu và cần kỷ luật review tuân thủ Ma trận phụ thuộc. |
| **ADR-02** | **Chuẩn hóa RESTful API theo tài nguyên (Loại bỏ `load-all` & `sync-all`)** | Cơ chế `GET /api/db/load-all` và `POST /api/db/sync-all` hiện tại tải toàn bộ CSDL xuống trình duyệt, gây rò rỉ dữ liệu liên người dùng, dễ ghi đè xung đột và lỗi bind tham số `undefined`. | Thiết kế bộ REST API `/api/v1/*` phân tách rõ theo tài nguyên (`/vocab`, `/kanji`, `/grammar`, `/srs`, `/exams`, `/materials`, `/community`, `/notifications`, `/admin`), có phân trang, lọc `?level=N5..N1`, và cập nhật nguyên tử theo từng hành động nghiệp vụ. | **Lợi ích:** Hiệu năng cao, bảo mật tách biệt theo từng `user_id`, loại bỏ hoàn toàn xung đột ghi đè.<br>**Đánh đổi:** Frontend cần chuyển từ đồng bộ cục bộ sang quản lý cache truy vấn theo màn hình (server-state). |
| **ADR-03** | **Tách lưu trữ tệp nhị phân khỏi `localStorage` và CSDL quan hệ** | `StudyMaterials.tsx` hiện mã hóa file PDF/Excel thành Base64 lưu vào `localStorage` (giới hạn ~5 MB), gây tràn bộ nhớ và không chia sẻ được giữa các thiết bị. | Lưu tệp thực tế trên Object Storage (Cloudflare R2 / AWS S3 / GCS ở Prod; Local Disk `./storage/uploads/` ở Dev) thông qua `IStorageProvider`; CSDL chỉ lưu metadata (`storage_key`, `mime_type`, `file_size`, `checksum`, `extracted_text`). Truyền tệp bằng `multipart/form-data` streaming. | **Lợi ích:** Hỗ trợ tải lên thực tế theo ngưỡng riêng (**Tài liệu ≤ 25 MB**, **Ảnh OCR ≤ 10 MB**, **Audio nghe hiểu JLPT ≤ 50 MB**), tải xuống trên mọi thiết bị, CSDL luôn gọn nhẹ.<br>**Đánh đổi:** Cần thiết lập bucket lưu trữ, kiểm duyệt Magic Bytes và quản lý dọn tệp mồ côi khi xóa bản ghi. |
| **ADR-04** | **Chuyển toàn bộ Xác thực, RBAC & OTP sang Server-side** | Hiện tại kiểm tra đăng nhập, phân quyền và tạo mã OTP 6 số đang chạy phía client (`App.tsx` / `AuthModal.tsx`), tạo rủi ro bypass và leo thang đặc quyền. | Chuyển 100% logic xác thực lên Server: mật khẩu băm Argon2id/Bcrypt; phát hành cặp JWT Access Token (15 phút) + Refresh Token xoay vòng trong `HttpOnly` Cookie (7 ngày); mã OTP sinh bằng CSPRNG trên server, lưu dạng băm trong Redis/DB với TTL 5 phút và khóa sau 5 lần nhập sai; mọi API Admin kiểm tra RBAC ở Middleware. | **Lợi ích:** Đạt chuẩn an toàn OWASP, bảo vệ tuyệt đối dữ liệu học viên và gói thành viên trả phí.<br>**Đánh đổi:** Cần cơ chế tự động gia hạn phiên (`refresh`) mượt mà trên `httpClient.ts` để người dùng không bị gián đoạn khi đang làm bài thi. |
| **ADR-05** | **Trừu tượng hóa tầng Repository & Chuỗi AI Fallback đa tầng** | Hiện tại `dbController.ts` gắn cứng cú pháp SQL MySQL và `db-connection.ts` fallback một chiều sang JSON; AI API dễ gặp giới hạn quota `429`. | Đóng gói mọi truy vấn sau tầng `Repositories` (hỗ trợ PostgreSQL 16/17 làm DBMS khuyến nghị chính và tương thích kế thừa MySQL 8.4), tách `AiOrchestratorService` chạy chuỗi fallback model Gemini kết hợp `Offline Heuristic Parser` và nhánh parse Excel/CSV trực tiếp không cần AI. | **Lợi ích:** Hệ thống vận hành bền bỉ ngay cả khi dịch vụ AI quá tải; dễ di trú DBMS mà không phải viết lại tầng Controller/Service.<br>**Đánh đổi:** Cần duy trì kiểm thử hợp đồng (Contract Tests) cho tầng Repository và bộ test cho Heuristic Parser. |

---

> **Ghi chú đồng bộ liên tài liệu:**  
> - Danh mục yêu cầu chức năng (`FR-*`) và phi chức năng (`NFR-*`) tương ứng được đặc tả chi tiết tại [01-requirements-srs.md](./01-requirements-srs.md).  
> - Các Use Case (`UC-*`), User Stories (`US-*`) và Product Backlog lộ trình Sprint được đặc tả tại [02-use-cases-user-stories-backlog.md](./02-use-cases-user-stories-backlog.md).  
> - Lựa chọn DBMS chi tiết, sơ đồ ERD đầy đủ, từ điển dữ liệu và kịch bản SQL DDL + di trú được đặc tả tại [04-database-design-and-dbms.md](./04-database-design-and-dbms.md).
