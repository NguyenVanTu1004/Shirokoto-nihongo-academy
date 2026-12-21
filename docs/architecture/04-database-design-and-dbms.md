# Thiết kế Cơ sở Dữ liệu & Lựa chọn Hệ quản trị CSDL (DBMS)
**Hệ thống:** ShiroKoto — Nihongo Academy  
**Phiên bản tài liệu:** 1.0.0  
**Trạng thái:** Đề xuất kiến trúc phục vụ Review (Chưa áp dụng migration lên mã nguồn hiện tại)  
**Phạm vi:** Đánh giá hiện trạng 7 bảng MySQL, phân tích & lựa chọn DBMS, thiết kế 3 mức (Khái niệm → Logic → Vật lý) gồm 30 bảng chuẩn 3NF + JSONB có kiểm soát, kịch bản SQL DDL chuẩn mẫu, chiến lược Indexing, bảo mật dữ liệu, sao lưu và lộ trình di trú an toàn.

> [!IMPORTANT]
> Tài liệu này chỉ đóng vai trò **thiết kế kiến trúc cơ sở dữ liệu** để đội ngũ thẩm định trước khi triển khai. Các tệp mã nguồn hiện có (`database-mysql/schema.sql`, `database-mysql/db-connection.ts`, `server/controllers/dbController.ts`, v.v.) được giữ nguyên trong giai đoạn thiết kế này.

---

## Mục lục
1. [Đánh giá Hiện trạng CSDL (As-Is) & Các Bài toán Dữ liệu Đặc thù của ShiroKoto](#1-đánh-giá-hiện-trạng-csdl-as-is--các-bài-toán-dữ-liệu-đặc-thù-của-shirokoto)
2. [Phân tích & Lựa chọn Hệ quản trị CSDL (DBMS Selection)](#2-phân-tích--lựa-chọn-hệ-quản-trị-csdl-dbms-selection)
3. [Thiết kế Cơ sở Dữ liệu Chi tiết (3 Mức: Khái niệm → Logic → Vật lý)](#3-thiết-kế-cơ-sở-dữ-liệu-chi-tiết-3-mức-khái-niệm--logic--vật-lý)
   - [3.1. Mô hình Khái niệm & Sơ đồ ERD Tổng quan](#31-mô-hình-khái-niệm--sơ-đồ-erd-tổng-quan)
   - [3.2. Sơ đồ ERD Chi tiết theo 4 Miền Nghiệp vụ](#32-sơ-đồ-erd-chi-tiết-theo-4-miền-nghiệp-vụ)
   - [3.3. Từ điển Dữ liệu Chi tiết (Data Dictionary — 30 Bảng)](#33-từ-điển-dữ-liệu-chi-tiết-data-dictionary--30-bảng)
4. [Kịch bản SQL DDL Chuẩn mẫu & Chiến lược Indexing](#4-kịch-bản-sql-ddl-chuẩn-mẫu--chiến-lược-indexing)
5. [Bảo mật Dữ liệu, Sao lưu & Lộ trình Di trú (Migration Plan)](#5-bảo-mật-dữ-liệu-sao-lưu--lộ-trình-di-trú-migration-plan)

---

## 1. Đánh giá Hiện trạng CSDL (As-Is) & Các Bài toán Dữ liệu Đặc thù của ShiroKoto

### 1.1. Kiểm kê Hiện trạng Lược đồ 7 Bảng (`database-mysql/schema.sql`)

Hiện tại, dự án sử dụng tệp `database-mysql/schema.sql` khởi tạo CSDL mang tên kế thừa `nihongo_master_db` (MySQL InnoDB, `utf8mb4_unicode_ci`) với **7 bảng cơ bản**:

| STT | Bảng hiện có | Mục đích hiện tại | Hạn chế cốt lõi so với nghiệp vụ thực tế trong `src/types.ts` & `src/` |
|---:|---|---|---|
| 1 | `users` | Lưu `id`, `email`, `password_hash`, `display_name`, `avatar_url`, `xp`, `level`, `streak` | Thiếu `username`, `role` (`admin`/`user`), `auth_provider` (`credentials`/`google`/`facebook`), `membership_tier` (`standard`/`plus`/`pro`), `status` (`active`/`banned`), `email_verified_at`, `updated_at`, `deleted_at`. |
| 2 | `vocabulary` | Lưu `word`, `hiragana`, `meaning_vi`, `meaning_en`, `jlpt_level`, ví dụ, `tags`/`synonyms`/`antonyms` (JSON) | Thiếu liên kết bài học (`lesson_id`), `audio_url`, `image_url`, `example_sentence_reading`, `example_sentence_en`, `notes`. Cột `tags` lưu mảng JSON chưa chuẩn hóa, không có index tra cứu đa ngôn ngữ. |
| 3 | `kanji` | Lưu `kanji`, `onyomi`/`kunyomi` (JSON), `meaning_vi`, `meaning_en`, `stroke_count`, `jlpt_level`, `radicals` | Thiếu hoàn toàn `examples` (từ ghép minh họa) và `strokes_path` (đường vẽ SVG animation) vốn đã khai báo trong `src/types.ts:36-37`. |
| 4 | `grammar` | Lưu `grammar_pattern`, `usage`, `explanation`, `jlpt_level`, `examples` (JSON) | Thiếu `meaning_vi`, `meaning_en`, `lesson_id` và `comparisons` (so sánh các mẫu ngữ pháp dễ nhầm lẫn ở `src/types.ts:54-57`). |
| 5 | `srs_reviews` | Lưu thông số SM-2 (`interval`, `repetition`, `efactor`, `next_review_date`) | `item_type` chỉ ghi chú `'vocab'`/`'kanji'`, thiếu `'grammar'` và `'custom'` (`src/types.ts:62`). Không có Composite Index `(user_id, next_review_date)` để lọc thẻ đến hạn. Thiếu lịch sử lần ôn gần nhất (`last_reviewed_at`, `last_grade`). |
| 6 | `exam_results` | Lưu kết quả tổng quan của 1 lần thi (`exam_title`, `score`, `total_questions`, `time_spent_seconds`) | **Hoàn toàn bị bỏ quên** trong `dbController.ts` và `jsonDbHelper.ts`. Không có bảng đề thi, ngân hàng câu hỏi theo Mondai, chi tiết câu trả lời hay nhật ký câu sai (`ExamAttempt.incorrectQuestions`). |
| 7 | `study_materials` | Lưu `filename`, `file_type`, `extracted_text` | Thiếu `title`, `description`, `file_size_bytes`, `jlpt_level`, `category`, `download_count`, `storage_key`, `mime_type`. File nhị phân thực tế đang bị nhét dạng **Base64 `fileDataUrl`** vào `localStorage` (`StudyMaterials.tsx:42`, `App.tsx:882`). |

### 1.2. Các Lỗ hổng Kiến trúc & Mã nguồn Tầng Dữ liệu Hiện hữu

Qua rà soát trực tiếp các tệp `database-mysql/db-connection.ts`, `database-mysql/jsonDbHelper.ts`, `server/controllers/dbController.ts`, `server/services/dbService.ts`, và `server/controllers/authController.ts`, ghi nhận **9 vấn đề nghiêm trọng**:

1. **Cơ chế đồng bộ thô `POST /api/db/sync-all` gây lỗi và ghi đè nguy hiểm (`server/controllers/dbController.ts:64-284`):**
   - Toàn bộ trạng thái Frontend (users, kanjis, vocabs, grammars, materials, srs) bị đẩy hàng loạt trong một transaction duy nhất bằng `ON DUPLICATE KEY UPDATE`.
   - Rủi ro lỗi runtime **`Bind parameters must not contain undefined`** của `mysql2` khi các trường như `k.kanji` (dòng 137), `v.word` (dòng 168), hoặc `g.grammar_pattern || g.pattern` (dòng 198) bị thiếu.
   - Bỏ mất dữ liệu `synonyms` và `antonyms` vì luôn chèn `JSON.stringify([])` (dòng 176–177) và không cập nhật trong nhánh `ON DUPLICATE KEY UPDATE`.
   - Gán cứng `user_id = "u_admin"` cho mọi tài liệu học tập (dòng 221) và dùng mật khẩu hash giả `"$2a$10$abcdefghijklmnopqrstuv"` (dòng 95, 113).
2. **Lệch mô hình dữ liệu (`gold` vs `pro`) và gán cứng quyền (`dbController.ts:301-304`):**
   - Hàm `loadAll` trả về `membership: u.id === "u_admin" ? "gold" : "standard"`, trong khi `src/types.ts:141` định nghĩa chuẩn `membership: "standard" | "plus" | "pro"`. Tương tự, `role` bị suy luận cứng theo `u.id === "u_admin"` thay vì lưu cột `role` trong CSDL.
3. **Xung đột cấu hình kết nối & hai Connection Pool song song:**
   - `schema.sql` ghi chú `DB_PORT=3306`, nhưng `db-connection.ts:21`, `dbController.ts:16`, và `dbService.ts:14` lại mặc định `3307`.
   - Hệ thống tồn tại hai pool độc lập: `database-mysql/db-connection.ts` (`connectionLimit: 10`, đang được `dbController.ts` gọi) và `server/services/dbService.ts` (`connectionLimit: 15`, chưa được route nào kết nối).
4. **Cơ chế Fallback sang JSON cục bộ không toàn vẹn (`jsonDbHelper.ts`):**
   - Khi MySQL mất kết nối, `db-connection.ts:70` âm thầm bật `useLocalFallback = true` vĩnh viễn cho tiến trình Node.js (không có cơ chế reconnect), giả lập SQL bằng `includes()` chuỗi đơn giản, không hỗ trợ Transaction/Rollback thực sự, không khóa đồng thời (race condition khi ghi file), và thiếu hẳn bảng `exam_results`.
5. **Lỗ hổng bảo mật xác thực & OTP phía Client (`server/controllers/authController.ts:16`):**
   - Endpoint `POST /api/auth/send-otp` nhận thẳng mã `otp` từ `req.body` do trình duyệt tự sinh ra; không hề có bảng lưu OTP phía server kèm thời hạn (TTL), mã hóa băm, hay giới hạn số lần nhập sai chống brute-force. Chưa có bảng quản lý phiên đăng nhập (`sessions` / `refresh_tokens`).
6. **Lưu tệp nhị phân Base64 trong `localStorage` (`src/components/StudyMaterials.tsx` & `src/App.tsx`):**
   - `localStorage` chỉ có hạn mức ~5MB/origin; mã hóa Base64 phình dung lượng thêm ~33%, khiến việc tải lên vài tài liệu PDF/Audio lập tức gây `QuotaExceededError` và không thể chia sẻ giữa nhiều người dùng.
7. **Thiếu hoàn toàn cấu trúc Chương trình học (Curriculum Hierarchy) & Hội thoại (Kaiwa):**
   - Dữ liệu `KaiwaPractice.tsx` (các kịch bản hội thoại theo cấp độ JLPT và từng lượt thoại kèm câu trả lời gợi ý theo sắc thái Polite/Casual/Formal) đang hardcode trên Frontend. Chưa có cấu trúc `courses → lessons → vocabulary/grammar/kanji`.
8. **Thiếu Ngân hàng Đề thi & Luyện tập JLPT theo chuẩn Mondai:**
   - Chưa lưu trữ được đầy đủ cấu trúc đề thi JLPT thực tế (Goi, Kanji, Bunpou điền khuyết, Bunpou sắp xếp dấu sao ★, đoạn văn Dokkai, audio & transcript Choukai), cũng như câu trả lời chi tiết từng câu của học viên và Sổ lỗi sai (Mistake Log).
9. **Thiếu toàn bộ các miền dữ liệu Tương tác, Gamification, AI Sensei, Cộng đồng & Quản trị:**
   - Không có bảng lưu tiến độ học tập/thao tác quẹt thẻ (`swipe logs`), nhật ký học theo ngày (`studyHistory` cho biểu đồ streak/heatmap), huy hiệu (`badges`), lịch sử hội thoại AI Sensei, bài viết/bình luận/lượt thích cộng đồng (`Post`/`Comment`), báo cáo phản hồi (`FeedbackReport`), nhật ký bảo mật (`SecurityReport`) và bảo trì (`MaintenanceLog`).

### 1.3. Năm Bài toán Dữ liệu Đặc thù của ShiroKoto — Nihongo Academy

Thiết kế CSDL cho ShiroKoto phải giải quyết đồng thời 5 đặc thù kỹ thuật:

| Bài toán đặc thù | Yêu cầu kỹ thuật cụ thể | Tác động đến kiến trúc CSDL |
|---|---|---|
| **1. Đa ngôn ngữ UTF-8 (Nhật – Việt – Anh)** | Lưu trữ chính xác Kanji (bao gồm chữ mở rộng CJK Extension B 4-byte UTF-8), Hiragana, Katakana, dấu thanh tiếng Việt và tiếng Anh. Chuẩn hóa chuỗi đầu vào (NFKC cho chữ full-width/half-width). | Bắt buộc dùng mã hóa `UTF8` (PostgreSQL) hoặc `utf8mb4` (MySQL); chuẩn hóa collation hỗ trợ sắp xếp và so khớp không phân biệt dấu tiếng Việt (`unaccent`). |
| **2. Tìm kiếm Full-Text & Prefix cho Từ điển Nhật–Việt** | Học viên tra cứu theo: mặt chữ Kanji (`食`), Hiragana (`たべる`), Katakana, Romaji (`taberu`), âm Hán Việt (`THỰC`), hoặc nghĩa tiếng Việt không dấu (`an uong`). | Cần chỉ mục Trigram (`pg_trgm`) / N-gram kết hợp Full-Text Search (hoặc PGroonga cho tiếng Nhật nâng cao), tránh `LIKE '%...%'` gây full table scan. |
| **3. Toàn vẹn Quan hệ & Giao dịch ACID chặt chẽ** | Cập nhật đồng bộ khi nộp bài thi JLPT (lưu điểm + đáp án từng câu + cộng XP + cập nhật streak + mở khóa badge), thanh toán nâng cấp gói `plus`/`pro`, xác thực OTP một lần dùng (atomic consume), và cập nhật lịch SRS SM-2. | RDBMS chuẩn ACID là bắt buộc; cần khóa ngoại (FK), ràng buộc `UNIQUE`, `CHECK`, và giao dịch có mức cô lập phù hợp (`READ COMMITTED` / row-level locking). |
| **4. Dữ liệu Bán cấu trúc (Semi-structured)** | Đường vẽ SVG `strokes_path` của Kanji, mảng đáp án & cấu hình từng phần đề JLPT, câu ví dụ ngữ pháp & so sánh sắc thái, gợi ý câu trả lời Kaiwa, metadata token/prompt của AI Sensei. | Kết hợp **3NF cho lõi quan hệ** với cột **`JSONB` có kiểm soát & kiểm chứng schema** để tránh JOIN quá sâu (10+ bảng) cho dữ liệu chỉ đọc theo cụm. |
| **5. Tài liệu Nhị phân Dung lượng lớn** | Giáo trình PDF, bảng từ vựng Excel (`.xlsx`), tài liệu Word (`.docx`), file âm thanh luyện nghe JLPT Choukai (`.mp3`/`.wav`), hình ảnh minh họa từ vựng và ảnh đại diện. | **Tuyệt đối không lưu BLOB/Base64 trong DB hay `localStorage`**. Lưu file vật lý trên Object Storage (S3/MinIO/R2) hoặc Local Storage tách biệt; DB chỉ lưu metadata, `storage_key`, `checksum_sha256`, và `extracted_text` để tìm kiếm. |

---

## 2. Phân tích & Lựa chọn Hệ quản trị CSDL (DBMS Selection)

### 2.1. Ma trận So sánh Định lượng Có Trọng số

Bốn hệ quản trị CSDL ứng viên được đánh giá theo **8 tiêu chí kỹ thuật** gắn sát với bài toán của ShiroKoto (thang điểm 1–10, tổng trọng số = 100%):

| Tiêu chí đánh giá | Trọng số | PostgreSQL 16/17 | MySQL 8.4 LTS | MongoDB 7/8 | SQLite 3 |
|---|---:|---:|---:|---:|---:|
| 1. Toàn vẹn quan hệ, ACID & truy vấn JOIN phức tạp (SRS, JLPT, Auth, Billing) | 22% | **10** (2.20) | **9** (1.98) | **5** (1.10) | **8** (1.76) |
| 2. Hỗ trợ dữ liệu bán cấu trúc (`JSONB`/JSON) & đánh chỉ mục bên trong JSON | 15% | **10** (1.50) | **7** (1.05) | **10** (1.50) | **6** (0.90) |
| 3. Tìm kiếm văn bản đa ngôn ngữ Nhật–Việt (Full-Text, Trigram/N-gram, Unaccent) | 15% | **9** (1.35) | **7** (1.05) | **7** (1.05) | **6** (0.90) |
| 4. Hiệu năng ghi/đọc đồng thời & cơ chế Indexing nâng cao (Partial, Composite, GIN) | 15% | **9.5** (1.43) | **8.5** (1.28) | **8.5** (1.28) | **4** (0.60) |
| 5. Kiểu dữ liệu phong phú (`UUID`, `TIMESTAMPTZ`, `TEXT[]`, `CHECK`, `ENUM`) | 10% | **10** (1.00) | **7** (0.70) | **7** (0.70) | **5** (0.50) |
| 6. Hệ sinh thái Node.js/TypeScript (Prisma/Drizzle/pg), Migration & Cloud Hosting | 10% | **10** (1.00) | **9** (0.90) | **9** (0.90) | **8** (0.80) |
| 7. Chi phí kế thừa từ hiện trạng dự án (`mysql2`, `schema.sql` sẵn có) | 8% | **6** (0.48) | **10** (0.80) | **4** (0.32) | **5** (0.40) |
| 8. Vận hành Backup/PITR, bảo mật (RLS, SCRAM-SHA-256) & mở rộng dài hạn | 5% | **9.5** (0.48) | **8.5** (0.43) | **8** (0.40) | **4** (0.20) |
| **TỔNG ĐIỂM CÓ TRỌNG SỐ (Thang 10)** | **100%** | **9.44 / 10** | **8.19 / 10** | **7.25 / 10** | **6.06 / 10** |

### 2.2. Đánh giá Chi tiết từng Ứng viên DBMS

- **PostgreSQL 16/17 (9.44/10 — Dẫn đầu):**
  - *Ưu điểm:* Hỗ trợ chuẩn mực mô hình quan hệ 3NF kết hợp `JSONB` nhị phân có chỉ mục **GIN**; hỗ trợ **Partial Index** (ví dụ chỉ đánh index các dòng chưa bị soft-delete hoặc thẻ SRS chưa tạm dừng), **Expression Index**, và extension **`pg_trgm` + `unaccent`** (cùng khả năng nâng cấp lên **PGroonga** cho phân tách từ tiếng Nhật chính xác) giúp tìm kiếm Kanji/Hiragana/tiếng Việt cực nhanh mà chưa cần triển khai Elasticsearch ngay ở giai đoạn đầu. Kiểu `UUID` native (16 byte thay vì 36 byte chuỗi) và `TIMESTAMPTZ` chuẩn xác cho tính streak theo múi giờ người dùng. Đồng thời khớp với định hướng kiến trúc mục tiêu đã nêu trong `src/data/specsData.ts:50`.
  - *Nhược điểm:* Cần thay thế driver `mysql2` hiện tại sang `pg` (hoặc ORM như Prisma/Drizzle) và viết mới script khởi tạo chuẩn PostgreSQL.
- **MySQL 8.4 LTS (8.19/10 — Ứng viên kế thừa tốt nhất):**
  - *Ưu điểm:* Kế thừa trực tiếp thư viện `mysql2` (`package.json:22`) và kinh nghiệm vận hành sẵn có của dự án. InnoDB xử lý OLTP rất ổn định, hỗ trợ `utf8mb4_0900_ai_ci`, `CHECK` constraints (từ 8.0.16+), và `FULLTEXT ... WITH PARSER ngram` cho tìm kiếm tiếng Nhật CJK.
  - *Nhược điểm:* Không có `JSONB` hay GIN index trực tiếp trên JSON (phải tạo Generated Columns + Multi-Valued Index khá rườm rà), không hỗ trợ Partial Index, không có kiểu `UUID` native (phải lưu `CHAR(36)` hoặc `BINARY(16)`), và không có `unaccent` linh hoạt cho tiếng Việt bằng PostgreSQL.
- **MongoDB 7/8 (7.25/10 — Không khuyến nghị làm CSDL chính):**
  - *Ưu điểm:* Linh hoạt cho dữ liệu lồng nhau (đề thi, lịch sử chat AI).
  - *Nhược điểm:* Mô hình dữ liệu của ShiroKoto có tính quan hệ rất cao (User ↔ Session/Subscription ↔ SRS ↔ ExamAttempt ↔ ExamAttemptAnswer ↔ MistakeLog ↔ Community). Quản lý toàn vẹn tham chiếu, tổng hợp báo cáo phân tích học tập (XP, tỉ lệ đúng theo từng Mondai) và giao dịch nhiều bảng trên MongoDB phức tạp và kém an toàn hơn RDBMS.
- **SQLite 3 (6.06/10 — Chỉ phù hợp dev/test đơn lẻ):**
  - *Ưu điểm:* Zero-config, thay thế tốt hơn hẳn `jsonDbHelper.ts` cho môi trường test tự động cục bộ.
  - *Nhược điểm:* Khóa ghi ở mức toàn tệp CSDL (single-writer lock), không phù hợp kiến trúc web đa người dùng chạy nhiều container/replica (như Kubernetes deployment trong `src/data/specsData.ts:65`).

### 2.3. Hạ tầng Lưu trữ Bổ trợ (Cache & Binary Storage)

Để RDBMS chỉ tập trung vào dữ liệu có cấu trúc và giao dịch ACID, hệ thống sử dụng 2 thành phần bổ trợ:

1. **Redis 7.x (In-Memory Store — Lớp tăng tốc & Bảo mật):**
   - **OTP & Rate Limiting:** Lưu bản sao bộ đếm giới hạn tần suất (Rate Limit) cho `/api/auth/send-otp` (tối đa **3 lần/15 phút & 5 lần/giờ/email**, kèm ngưỡng IP chống spam) và `/api/gemini/*` (giới hạn hạn mức AI Sensei theo gói `standard`/`plus`/`pro`), tự hết hạn bằng `TTL`.
   - **Session & JWT Revocation:** Lưu danh sách `jti` (JWT ID) bị thu hồi khi đăng xuất/khóa tài khoản để kiểm tra trong <1ms mà không cần truy vấn DB ở mọi request.
   - **Caching nội dung ít thay đổi:** Cache danh sách Từ vựng/Kanji/Ngữ pháp theo cấp độ JLPT, bộ đếm bảng xếp hạng XP (Redis Sorted Sets `ZADD`/`ZREVRANGE`).
   - *Lưu ý độ tin cậy:* Dữ liệu gốc (Source of Truth) về OTP, Session và XP vẫn được ghi bền vững trong RDBMS để đối soát và chống mất dữ liệu khi Redis khởi động lại.
2. **Object Storage (S3-compatible: MinIO / Cloudflare R2 / AWS S3) & Phương án Local Disk:**
   - **Production / Staging:** Lưu toàn bộ file nhị phân (PDF, XLSX, DOCX, Audio Choukai MP3, hình ảnh từ vựng, avatar người dùng) trên Object Storage; phân phát qua **Pre-signed URL** có thời hạn (5–15 phút) sau khi Backend kiểm tra quyền truy cập/gói thành viên.
   - **Môi trường phát triển / Đồ án nội bộ (Local Disk fallback):** Lưu tệp tại thư mục tách biệt ngoài webroot (ví dụ `/var/shirokoto-storage/{bucket}/{yyyy}/{mm}/{uuid}.{ext}`), phục vụ tải xuống qua Endpoint có xác thực `GET /api/materials/:id/download` kèm kiểm tra MIME type và chống Path Traversal.

### 2.4. Khuyến nghị Chính thức & So sánh Phương án Triển khai

> [!TIP]
> **Khuyến nghị Chính thức (Option A — Primary Recommendation):** Sử dụng **PostgreSQL 16/17** làm CSDL quan hệ chính, kết hợp **Redis 7.x** (cache/rate-limit/session blacklist) và **Object Storage S3-compatible** (hoặc Local Disk có kiểm soát ở môi trường dev).

| Khía cạnh | Phương án A: PostgreSQL 16/17 *(Khuyến nghị chính)* | Phương án B: Giữ MySQL 8.4 LTS *(Kế thừa hạ tầng)* |
|---|---|---|
| **Khi nào nên chọn?** | Ưu tiên kiến trúc bền vững dài hạn, tìm kiếm Nhật–Việt mạnh (`pg_trgm` + `unaccent`), dữ liệu bán cấu trúc `JSONB` có index GIN, và đồng nhất với bản đặc tả kỹ thuật (`specsData.ts`). | Ưu tiên tốc độ chuyển đổi cực nhanh trên máy chủ MySQL có sẵn, giữ nguyên driver `mysql2`, không muốn cài mới dịch vụ DB trong giai đoạn đầu. |
| **Ánh xạ kiểu UUID** | `UUID` native (16 bytes), sinh bằng `gen_random_uuid()` | `CHAR(36)` hoặc `BINARY(16)` (`UUID_TO_BIN(UUID(), 1)`) |
| **Ánh xạ kiểu JSON** | `JSONB` + `GIN` index truy vấn trực tiếp khóa/phần tử | `JSON` + Generated Columns nếu cần đánh index |
| **Ánh xạ Thời gian** | `TIMESTAMPTZ` (lưu UTC, chuẩn hóa theo timezone) | `DATETIME(3)` (quy ước ứng dụng luôn ghi UTC) |
| **Full-Text Nhật–Việt** | `pg_trgm` + `unaccent` (nâng cấp `PGroonga` không đổi app) | `FULLTEXT INDEX (...) WITH PARSER ngram` |
| **Partial Index** | Hỗ trợ gốc (`WHERE deleted_at IS NULL`) | Không hỗ trợ (phải thêm cột cờ vào composite index) |
| **Mảng chuỗi (Onyomi/Kunyomi)** | `TEXT[]` + GIN hoặc `JSONB` | `JSON` |

---

## 3. Thiết kế Cơ sở Dữ liệu Chi tiết (3 Mức: Khái niệm → Logic → Vật lý)

Thiết kế mới mở rộng từ 7 bảng lên **30 bảng chuẩn hóa mức 3NF** kết hợp **JSONB có kiểm soát** (chỉ áp dụng cho dữ liệu bán cấu trúc đọc-theo-cụm như đường nét SVG Kanji, danh sách ví dụ ngữ pháp, cấu hình điểm phần thi JLPT, metadata AI), được tổ chức thành **4 miền nghiệp vụ (Bounded Contexts)**:

- **Miền (a) Identity, Auth & Subscription (4 bảng):** `users`, `user_sessions`, `otp_verifications`, `subscription_transactions`
- **Miền (b) Curriculum, Kaiwa, Learning Progress & SRS (14 bảng):** `courses`, `lessons`, `vocabulary`, `tags`, `vocabulary_tags`, `kanji`, `grammar_points`, `kaiwa_scenarios`, `kaiwa_turns`, `srs_reviews`, `user_learning_progress`, `daily_study_logs`, `badges`, `user_badges`
- **Miền (c) JLPT Practice & Mock Exams (4 bảng):** `jlpt_exams`, `jlpt_questions`, `exam_attempts`, `exam_attempt_answers`
- **Miền (d) AI Sensei, Materials, Community & Admin Governance (8 bảng):** `ai_chat_sessions`, `ai_chat_messages`, `study_materials`, `community_posts`, `community_comments`, `community_post_likes`, `feedback_reports`, `system_audit_logs`

### 3.1. Mô hình Khái niệm & Sơ đồ ERD Tổng quan

Ở mức khái niệm, thực thể trung tâm là `USERS` (Học viên & Quản trị viên), liên kết trực tiếp với 4 trục nghiệp vụ: (1) Định danh & Thanh toán, (2) Lộ trình học – Ôn tập SRS – Gamification, (3) Luyện thi JLPT, và (4) AI Sensei – Tài liệu – Cộng đồng – Quản trị.

```mermaid
erDiagram
    USERS ||--o{ USER_SESSIONS : "has_sessions"
    USERS ||--o{ OTP_VERIFICATIONS : "requests_otp"
    USERS ||--o{ SUBSCRIPTION_TRANSACTIONS : "purchases"
    USERS ||--o{ VOCABULARY : "owns_custom_vocab"
    USERS ||--o{ SRS_REVIEWS : "reviews_srs"
    USERS ||--o{ USER_LEARNING_PROGRESS : "tracks_progress"
    USERS ||--o{ DAILY_STUDY_LOGS : "logs_daily_study"
    USERS ||--o{ USER_BADGES : "earns_badges"
    USERS ||--o{ EXAM_ATTEMPTS : "takes_exams"
    USERS ||--o{ AI_CHAT_SESSIONS : "chats_with_ai"
    USERS ||--o{ STUDY_MATERIALS : "uploads_materials"
    USERS ||--o{ COMMUNITY_POSTS : "authors_posts"
    USERS ||--o{ COMMUNITY_COMMENTS : "writes_comments"
    USERS ||--o{ COMMUNITY_POST_LIKES : "likes_posts"
    USERS ||--o{ FEEDBACK_REPORTS : "submits_feedback"
    USERS ||--o{ SYSTEM_AUDIT_LOGS : "triggers_audit"

    COURSES ||--o{ LESSONS : "contains_lessons"
    LESSONS ||--o{ VOCABULARY : "teaches_vocab"
    LESSONS ||--o{ GRAMMAR_POINTS : "teaches_grammar"
    VOCABULARY ||--o{ VOCABULARY_TAGS : "tagged_with"
    TAGS ||--o{ VOCABULARY_TAGS : "categorizes"
    GRAMMAR_POINTS ||--o{ KAIWA_SCENARIOS : "practiced_in"
    KAIWA_SCENARIOS ||--o{ KAIWA_TURNS : "has_turns"
    BADGES ||--o{ USER_BADGES : "awarded_as"

    JLPT_EXAMS ||--o{ JLPT_QUESTIONS : "includes_questions"
    JLPT_EXAMS ||--o{ EXAM_ATTEMPTS : "attempted_by"
    EXAM_ATTEMPTS ||--o{ EXAM_ATTEMPT_ANSWERS : "records_answers"
    JLPT_QUESTIONS ||--o{ EXAM_ATTEMPT_ANSWERS : "answered_in"

    AI_CHAT_SESSIONS ||--o{ AI_CHAT_MESSAGES : "contains_messages"
    COMMUNITY_POSTS ||--o{ COMMUNITY_COMMENTS : "has_comments"
    COMMUNITY_POSTS ||--o{ COMMUNITY_POST_LIKES : "receives_likes"
```

### 3.2. Sơ đồ ERD Chi tiết theo 4 Miền Nghiệp vụ

#### (a) Miền Identity, Auth & Subscription (4 bảng)

```mermaid
erDiagram
    USERS {
        uuid id PK
        varchar username UK
        varchar email UK
        varchar password_hash
        varchar display_name
        text avatar_url
        varchar role
        varchar auth_provider
        varchar provider_user_id
        varchar membership_tier
        timestamptz membership_expires_at
        varchar target_jlpt_level
        boolean must_reset_password
        varchar status
        int xp
        int level
        int current_streak
        int longest_streak
        timestamptz email_verified_at
        timestamptz last_login_at
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }

    USER_SESSIONS {
        uuid id PK
        uuid user_id FK
        varchar refresh_token_hash UK
        varchar jti UK
        varchar user_agent
        varchar ip_address
        timestamptz expires_at
        timestamptz revoked_at
        timestamptz created_at
    }

    OTP_VERIFICATIONS {
        uuid id PK
        uuid user_id FK
        varchar email
        varchar purpose
        varchar otp_hash
        smallint attempt_count
        smallint max_attempts
        varchar ip_address
        timestamptz expires_at
        timestamptz consumed_at
        timestamptz created_at
    }

    SUBSCRIPTION_TRANSACTIONS {
        uuid id PK
        uuid user_id FK
        varchar plan_code
        varchar billing_cycle
        numeric amount
        varchar currency
        varchar payment_provider
        varchar provider_txn_id UK
        varchar status
        timestamptz period_start
        timestamptz period_end
        jsonb metadata_json
        timestamptz created_at
        timestamptz updated_at
    }

    USERS ||--o{ USER_SESSIONS : "owns"
    USERS ||--o{ OTP_VERIFICATIONS : "verifies"
    USERS ||--o{ SUBSCRIPTION_TRANSACTIONS : "pays"
```

#### (b) Miền Curriculum, Kaiwa, Learning Progress & SRS (14 bảng)

```mermaid
erDiagram
    COURSES {
        uuid id PK
        varchar code UK
        varchar title
        varchar jlpt_level
        text description
        int sort_order
        boolean is_published
        timestamptz created_at
    }

    LESSONS {
        uuid id PK
        uuid course_id FK
        int lesson_number
        varchar title
        text summary
        int estimated_minutes
        boolean is_free_preview
        timestamptz created_at
    }

    VOCABULARY {
        uuid id PK
        uuid lesson_id FK
        uuid owner_user_id FK
        varchar word
        varchar hiragana
        varchar romaji
        text meaning_vi
        text meaning_en
        varchar jlpt_level
        text example_sentence
        text example_sentence_reading
        text example_sentence_vi
        text example_sentence_en
        text audio_url
        text image_url
        text notes
        jsonb synonyms_json
        jsonb antonyms_json
        timestamptz created_at
        timestamptz updated_at
    }

    TAGS {
        uuid id PK
        varchar slug UK
        varchar name_vi
        varchar category
    }

    VOCABULARY_TAGS {
        uuid vocabulary_id PK,FK
        uuid tag_id PK,FK
    }

    KANJI {
        uuid id PK
        varchar character UK
        varchar han_viet
        jsonb onyomi_json
        jsonb kunyomi_json
        text meaning_vi
        text meaning_en
        smallint stroke_count
        varchar jlpt_level
        varchar radicals
        jsonb examples_json
        jsonb strokes_path_json
        timestamptz created_at
        timestamptz updated_at
    }

    GRAMMAR_POINTS {
        uuid id PK
        uuid lesson_id FK
        varchar grammar_pattern
        text meaning_vi
        text meaning_en
        text usage_rule
        text explanation_vi
        varchar jlpt_level
        jsonb examples_json
        jsonb comparisons_json
        timestamptz created_at
        timestamptz updated_at
    }

    KAIWA_SCENARIOS {
        uuid id PK
        uuid grammar_point_id FK
        varchar code UK
        varchar title
        varchar jlpt_level
        varchar character_name
        varchar character_avatar
        text context_vi
        text grammar_focus_note
        int sort_order
        timestamptz created_at
    }

    KAIWA_TURNS {
        uuid id PK
        uuid scenario_id FK
        smallint turn_order
        text character_prompt_jp
        text character_reading
        text character_meaning_vi
        varchar grammar_focus
        jsonb suggested_answers_json
    }

    SRS_REVIEWS {
        uuid id PK
        uuid user_id FK
        varchar item_type
        uuid item_id
        varchar custom_front
        varchar custom_reading
        text custom_back
        varchar jlpt_level
        varchar card_state
        int interval_days
        int repetition_count
        numeric ease_factor
        smallint last_grade
        timestamptz last_reviewed_at
        timestamptz next_review_date
        boolean is_suspended
        timestamptz created_at
        timestamptz updated_at
    }

    USER_LEARNING_PROGRESS {
        uuid id PK
        uuid user_id FK
        varchar item_type
        uuid item_id
        varchar status
        smallint mastery_score
        int swipe_known_count
        int swipe_unknown_count
        boolean is_bookmarked
        timestamptz last_studied_at
        timestamptz updated_at
    }

    DAILY_STUDY_LOGS {
        uuid id PK
        uuid user_id FK
        date study_date
        int study_minutes
        int xp_earned
        int items_reviewed
        int exams_completed
        boolean streak_counted
        timestamptz updated_at
    }

    BADGES {
        uuid id PK
        varchar code UK
        varchar title
        text description
        varchar icon_name
        jsonb criteria_json
        int xp_reward
    }

    USER_BADGES {
        uuid user_id PK,FK
        uuid badge_id PK,FK
        timestamptz unlocked_at
    }

    COURSES ||--o{ LESSONS : "contains"
    LESSONS ||--o{ VOCABULARY : "includes"
    LESSONS ||--o{ GRAMMAR_POINTS : "includes"
    VOCABULARY ||--o{ VOCABULARY_TAGS : "has"
    TAGS ||--o{ VOCABULARY_TAGS : "maps"
    GRAMMAR_POINTS ||--o{ KAIWA_SCENARIOS : "linked_to"
    KAIWA_SCENARIOS ||--o{ KAIWA_TURNS : "ordered_turns"
    BADGES ||--o{ USER_BADGES : "unlocked_by"
```

#### (c) Miền JLPT Practice & Mock Exams (4 bảng)

```mermaid
erDiagram
    JLPT_EXAMS {
        uuid id PK
        varchar code UK
        varchar title
        varchar jlpt_level
        varchar exam_type
        smallint duration_minutes
        smallint total_questions
        smallint max_score
        smallint passing_score
        jsonb sections_config_json
        boolean is_published
        varchar required_tier
        timestamptz created_at
        timestamptz updated_at
    }

    JLPT_QUESTIONS {
        uuid id PK
        uuid exam_id FK
        varchar jlpt_level
        varchar section_type
        varchar mondai_type
        smallint question_order
        text passage_text
        text passage_translation_vi
        text audio_url
        text audio_transcript
        text audio_transcript_vi
        text question_prompt
        jsonb options_json
        jsonb question_metadata_json
        smallint correct_index
        text explanation_vi
        smallint point_weight
        timestamptz created_at
    }

    EXAM_ATTEMPTS {
        uuid id PK
        uuid user_id FK
        uuid exam_id FK
        varchar jlpt_level
        varchar status
        int raw_score
        int scaled_score
        smallint correct_count
        smallint total_questions
        jsonb section_scores_json
        int time_spent_seconds
        boolean is_passed
        timestamptz started_at
        timestamptz submitted_at
    }

    EXAM_ATTEMPT_ANSWERS {
        uuid id PK
        uuid attempt_id FK
        uuid question_id FK
        smallint selected_index
        boolean is_correct
        int time_spent_ms
        boolean is_flagged
        boolean is_mistake_resolved
        timestamptz answered_at
    }

    JLPT_EXAMS ||--o{ JLPT_QUESTIONS : "contains"
    JLPT_EXAMS ||--o{ EXAM_ATTEMPTS : "taken_as"
    EXAM_ATTEMPTS ||--o{ EXAM_ATTEMPT_ANSWERS : "stores"
    JLPT_QUESTIONS ||--o{ EXAM_ATTEMPT_ANSWERS : "evaluated_in"
```

#### (d) Miền AI Sensei, Materials, Community & Admin Governance (8 bảng)

```mermaid
erDiagram
    AI_CHAT_SESSIONS {
        uuid id PK
        uuid user_id FK
        varchar title
        varchar chat_mode
        varchar jlpt_context
        int message_count
        timestamptz last_message_at
        timestamptz created_at
        timestamptz deleted_at
    }

    AI_CHAT_MESSAGES {
        uuid id PK
        uuid session_id FK
        varchar role
        text content
        int prompt_tokens
        int completion_tokens
        varchar model_name
        jsonb metadata_json
        timestamptz created_at
    }

    STUDY_MATERIALS {
        uuid id PK
        uuid uploaded_by FK
        varchar title
        varchar file_type
        varchar file_name
        varchar mime_type
        bigint file_size_bytes
        varchar storage_provider
        text storage_key
        varchar checksum_sha256
        text description
        text extracted_text
        varchar jlpt_level
        varchar category
        varchar required_tier
        int download_count
        boolean is_public
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }

    COMMUNITY_POSTS {
        uuid id PK
        uuid author_id FK
        varchar title
        text content
        jsonb tags_json
        varchar jlpt_level
        int like_count
        int comment_count
        varchar status
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }

    COMMUNITY_COMMENTS {
        uuid id PK
        uuid post_id FK
        uuid author_id FK
        uuid parent_comment_id FK
        text content
        varchar status
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }

    COMMUNITY_POST_LIKES {
        uuid post_id PK,FK
        uuid user_id PK,FK
        timestamptz created_at
    }

    FEEDBACK_REPORTS {
        uuid id PK
        uuid user_id FK
        varchar sender_name
        varchar email
        varchar report_type
        varchar subject
        text content
        varchar status
        uuid handled_by FK
        text admin_note
        timestamptz created_at
        timestamptz updated_at
    }

    SYSTEM_AUDIT_LOGS {
        uuid id PK
        uuid actor_user_id FK
        varchar log_category
        varchar severity
        varchar event_name
        varchar ip_address
        text details
        jsonb metadata_json
        boolean is_read
        timestamptz created_at
    }

    AI_CHAT_SESSIONS ||--o{ AI_CHAT_MESSAGES : "has"
    COMMUNITY_POSTS ||--o{ COMMUNITY_COMMENTS : "receives"
    COMMUNITY_COMMENTS ||--o{ COMMUNITY_COMMENTS : "replies_to"
    COMMUNITY_POSTS ||--o{ COMMUNITY_POST_LIKES : "liked_by"
```

---

### 3.3. Từ điển Dữ liệu Chi tiết (Data Dictionary — 30 Bảng)

Quy ước kiểu dữ liệu chính theo **PostgreSQL 16/17** (khuyến nghị chính thức). Các ràng buộc mức cột và mức bảng được ghi rõ trong cột **Ràng buộc (Constraints)**.

#### Miền (a): Identity, Auth & Subscription (4 bảng)

##### 1. `users` — Tài khoản Người dùng & Hồ sơ Học viên
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mặc định | Giải thích nghiệp vụ |
|---|---|---|---|---|
| `id` | `UUID` | `PK, NOT NULL` | `gen_random_uuid()` | Định danh duy nhất tài khoản |
| `username` | `VARCHAR(50)` | `UNIQUE, NOT NULL` | — | Tên đăng nhập duy nhất (chuẩn hóa chữ thường) |
| `email` | `VARCHAR(255)` | `UNIQUE, NOT NULL` | — | Email đăng nhập và nhận OTP |
| `password_hash` | `VARCHAR(255)` | `NULL` | `NULL` | Hash `argon2id` (NULL nếu chỉ đăng nhập OAuth) |
| `display_name` | `VARCHAR(100)` | `NOT NULL` | — | Tên hiển thị trên giao diện & diễn đàn |
| `avatar_url` | `TEXT` | `NULL` | `NULL` | Đường dẫn ảnh đại diện (Object Storage/OAuth) |
| `role` | `VARCHAR(20)` | `NOT NULL, CHECK IN ('user','admin')` | `'user'` | Vai trò phân quyền RBAC |
| `auth_provider` | `VARCHAR(20)` | `NOT NULL, CHECK IN ('credentials','google','facebook')` | `'credentials'` | Nguồn xác thực tài khoản |
| `provider_user_id` | `VARCHAR(128)` | `NULL` | `NULL` | ID người dùng từ Google/Facebook OAuth |
| `membership_tier` | `VARCHAR(20)` | `NOT NULL, CHECK IN ('standard','plus','pro')` | `'standard'` | Gói thành viên (khắc phục lỗi `gold` vs `pro`) |
| `membership_expires_at` | `TIMESTAMPTZ` | `NULL` | `NULL` | Thời điểm hết hạn gói `plus`/`pro` |
| `target_jlpt_level` | `VARCHAR(5)` | `NOT NULL, CHECK IN ('N5','N4','N3','N2','N1')` | `'N5'` | Cấp độ JLPT mục tiêu đồng bộ xuyên phân hệ & xuyên thiết bị (`BR-02`/`FR-09`/`UC-05`) |
| `must_reset_password` | `BOOLEAN` | `NOT NULL` | `FALSE` | Cờ bắt buộc đặt lại mật khẩu (áp dụng cho tài khoản di trú từ hash giả kế thừa hoặc sau sự cố bảo mật) |
| `status` | `VARCHAR(20)` | `NOT NULL, CHECK IN ('active','banned')` | `'active'` | Trạng thái hoạt động/khóa tài khoản |
| `xp` | `INTEGER` | `NOT NULL, CHECK (>= 0)` | `0` | Tổng điểm kinh nghiệm tích lũy |
| `level` | `INTEGER` | `NOT NULL, CHECK (>= 1)` | `1` | Cấp bậc học viên tính từ XP |
| `current_streak` | `INTEGER` | `NOT NULL, CHECK (>= 0)` | `0` | Chuỗi ngày học liên tiếp hiện tại |
| `longest_streak` | `INTEGER` | `NOT NULL, CHECK (>= 0)` | `0` | Kỷ lục chuỗi ngày học dài nhất |
| `email_verified_at` | `TIMESTAMPTZ` | `NULL` | `NULL` | Thời điểm xác minh email |
| `last_login_at` | `TIMESTAMPTZ` | `NULL` | `NULL` | Lần đăng nhập gần nhất |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Thời điểm tạo tài khoản |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Thời điểm cập nhật gần nhất |
| `deleted_at` | `TIMESTAMPTZ` | `NULL` | `NULL` | Soft-delete giữ toàn vẹn lịch sử giao dịch |

##### 2. `user_sessions` — Phiên Đăng nhập & Refresh Token
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mặc định | Giải thích nghiệp vụ |
|---|---|---|---|---|
| `id` | `UUID` | `PK, NOT NULL` | `gen_random_uuid()` | Định danh phiên đăng nhập |
| `user_id` | `UUID` | `FK -> users(id) ON DELETE CASCADE, NOT NULL` | — | Chủ sở hữu phiên |
| `refresh_token_hash` | `VARCHAR(128)` | `UNIQUE, NOT NULL` | — | Hash SHA-256 của Refresh Token (không lưu plaintext) |
| `jti` | `VARCHAR(64)` | `UNIQUE, NOT NULL` | — | JWT ID để thu hồi token tức thời (Rotation) |
| `user_agent` | `VARCHAR(512)` | `NULL` | `NULL` | Thông tin trình duyệt/thiết bị |
| `ip_address` | `VARCHAR(45)` | `NULL` | `NULL` | Địa chỉ IPv4/IPv6 khi tạo phiên |
| `expires_at` | `TIMESTAMPTZ` | `NOT NULL` | — | Thời điểm hết hạn Refresh Token |
| `revoked_at` | `TIMESTAMPTZ` | `NULL` | `NULL` | Thời điểm bị thu hồi (đăng xuất/đổi mật khẩu) |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Thời điểm khởi tạo phiên |

##### 3. `otp_verifications` — Mã Xác thực OTP Phía Server
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mặc định | Giải thích nghiệp vụ |
|---|---|---|---|---|
| `id` | `UUID` | `PK, NOT NULL` | `gen_random_uuid()` | Định danh yêu cầu OTP |
| `user_id` | `UUID` | `FK -> users(id) ON DELETE CASCADE, NULL` | `NULL` | Tài khoản liên quan (NULL khi xác minh đăng ký mới) |
| `email` | `VARCHAR(255)` | `NOT NULL` | — | Email nhận mã OTP |
| `purpose` | `VARCHAR(30)` | `NOT NULL, CHECK IN ('password_reset','email_verify','login_2fa')` | — | Mục đích sử dụng mã OTP |
| `otp_hash` | `VARCHAR(128)` | `NOT NULL` | — | HMAC-SHA256 của mã OTP 6 chữ số (chống lộ DB) |
| `attempt_count` | `SMALLINT` | `NOT NULL, CHECK (>= 0)` | `0` | Số lần người dùng nhập sai |
| `max_attempts` | `SMALLINT` | `NOT NULL, CHECK (> 0)` | `5` | Ngưỡng khóa mã OTP chống brute-force |
| `ip_address` | `VARCHAR(45)` | `NULL` | `NULL` | IP yêu cầu gửi OTP |
| `expires_at` | `TIMESTAMPTZ` | `NOT NULL` | — | Thời điểm hết hạn (mặc định +5 phút) |
| `consumed_at` | `TIMESTAMPTZ` | `NULL` | `NULL` | Thời điểm xác thực thành công (chỉ dùng 1 lần) |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Thời điểm phát hành OTP |

##### 4. `subscription_transactions` — Giao dịch Nâng cấp Gói Thành viên
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mặc định | Giải thích nghiệp vụ |
|---|---|---|---|---|
| `id` | `UUID` | `PK, NOT NULL` | `gen_random_uuid()` | Định danh giao dịch nội bộ |
| `user_id` | `UUID` | `FK -> users(id) ON DELETE RESTRICT, NOT NULL` | — | Học viên thanh toán (không xóa cứng giao dịch) |
| `plan_code` | `VARCHAR(20)` | `NOT NULL, CHECK IN ('plus','pro')` | — | Gói dịch vụ đã mua |
| `billing_cycle` | `VARCHAR(20)` | `NOT NULL, CHECK IN ('monthly','quarterly','yearly','lifetime')` | `'monthly'` | Chu kỳ thanh toán |
| `amount` | `NUMERIC(12,2)` | `NOT NULL, CHECK (>= 0)` | — | Số tiền thanh toán |
| `currency` | `CHAR(3)` | `NOT NULL` | `'VND'` | Đơn vị tiền tệ (ISO 4217) |
| `payment_provider` | `VARCHAR(30)` | `NOT NULL, CHECK IN ('vnpay','momo','stripe','bank_qr','manual_admin')` | — | Cổng thanh toán / đối soát |
| `provider_txn_id` | `VARCHAR(128)` | `UNIQUE, NULL` | `NULL` | Mã giao dịch phía cổng thanh toán (chống xử lý trùng webhook) |
| `status` | `VARCHAR(20)` | `NOT NULL, CHECK IN ('pending','paid','failed','refunded','cancelled')` | `'pending'` | Trạng thái thanh toán |
| `period_start` | `TIMESTAMPTZ` | `NULL` | `NULL` | Thời điểm bắt đầu hiệu lực gói |
| `period_end` | `TIMESTAMPTZ` | `NULL` | `NULL` | Thời điểm kết thúc hiệu lực gói |
| `metadata_json` | `JSONB` | `NOT NULL` | `'{}'::jsonb` | Payload webhook đối soát / mã khuyến mãi |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Thời điểm tạo đơn |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Thời điểm cập nhật trạng thái |

---

#### Miền (b): Curriculum, Kaiwa, Learning Progress & SRS (14 bảng)

##### 5. `courses` — Khóa học / Lộ trình theo Cấp độ JLPT
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mặc định | Giải thích nghiệp vụ |
|---|---|---|---|---|
| `id` | `UUID` | `PK, NOT NULL` | `gen_random_uuid()` | Định danh khóa học |
| `code` | `VARCHAR(40)` | `UNIQUE, NOT NULL` | — | Mã khóa học (ví dụ `JLPT_N5_CORE`, `JLPT_N3_BUNPOU`) |
| `title` | `VARCHAR(150)` | `NOT NULL` | — | Tên khóa học hiển thị |
| `jlpt_level` | `VARCHAR(5)` | `NOT NULL, CHECK IN ('N5','N4','N3','N2','N1')` | — | Cấp độ JLPT mục tiêu |
| `description` | `TEXT` | `NULL` | `NULL` | Mô tả lộ trình và đầu ra khóa học |
| `sort_order` | `INTEGER` | `NOT NULL` | `0` | Thứ tự hiển thị trên giao diện |
| `is_published` | `BOOLEAN` | `NOT NULL` | `TRUE` | Trạng thái xuất bản khóa học |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Thời điểm tạo |

##### 6. `lessons` — Bài học trong Khóa học
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mặc định | Giải thích nghiệp vụ |
|---|---|---|---|---|
| `id` | `UUID` | `PK, NOT NULL` | `gen_random_uuid()` | Định danh bài học |
| `course_id` | `UUID` | `FK -> courses(id) ON DELETE CASCADE, NOT NULL` | — | Khóa học chứa bài học này |
| `lesson_number` | `INTEGER` | `NOT NULL, CHECK (> 0)` | — | Số thứ tự bài học (Minna Bài 1..50, v.v.); `UNIQUE(course_id, lesson_number)` |
| `title` | `VARCHAR(150)` | `NOT NULL` | — | Tiêu đề bài học |
| `summary` | `TEXT` | `NULL` | `NULL` | Mục tiêu từ vựng/ngữ pháp của bài |
| `estimated_minutes` | `INTEGER` | `NOT NULL, CHECK (> 0)` | `20` | Thời lượng dự kiến hoàn thành |
| `is_free_preview` | `BOOLEAN` | `NOT NULL` | `TRUE` | Cho phép tài khoản `standard` học miễn phí |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Thời điểm tạo |

##### 7. `vocabulary` — Kho Từ vựng Đa ngôn ngữ Nhật–Việt–Anh
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mặc định | Giải thích nghiệp vụ |
|---|---|---|---|---|
| `id` | `UUID` | `PK, NOT NULL` | `gen_random_uuid()` | Định danh từ vựng |
| `lesson_id` | `UUID` | `FK -> lessons(id) ON DELETE SET NULL, NULL` | `NULL` | Liên kết bài học trong lộ trình (tùy chọn) |
| `owner_user_id` | `UUID` | `FK -> users(id) ON DELETE CASCADE, NULL` | `NULL` | `NULL` = kho từ chuẩn hệ thống; có giá trị = từ vựng cá nhân do học viên tự nhập/import (`UC-07`/`US-16`) |
| `word` | `VARCHAR(100)` | `NOT NULL` | — | Mặt chữ Kanji/Kana chính (ví dụ `食べる`) |
| `hiragana` | `VARCHAR(100)` | `NOT NULL` | — | Cách đọc Hiragana/Katakana (ví dụ `たべる`) |
| `romaji` | `VARCHAR(120)` | `NULL` | `NULL` | Phiên âm Romaji hỗ trợ tìm kiếm cho người mới |
| `meaning_vi` | `TEXT` | `NOT NULL` | — | Nghĩa tiếng Việt |
| `meaning_en` | `TEXT` | `NOT NULL` | `''` | Nghĩa tiếng Anh |
| `jlpt_level` | `VARCHAR(5)` | `NOT NULL, CHECK IN ('N5','N4','N3','N2','N1')` | — | Cấp độ JLPT |
| `example_sentence` | `TEXT` | `NOT NULL` | `''` | Câu ví dụ tiếng Nhật |
| `example_sentence_reading` | `TEXT` | `NULL` | `NULL` | Cách đọc Furigana/Hiragana của câu ví dụ |
| `example_sentence_vi` | `TEXT` | `NOT NULL` | `''` | Bản dịch tiếng Việt của câu ví dụ |
| `example_sentence_en` | `TEXT` | `NULL` | `NULL` | Bản dịch tiếng Anh của câu ví dụ |
| `audio_url` | `TEXT` | `NULL` | `NULL` | URL file phát âm chuẩn trên Object Storage |
| `image_url` | `TEXT` | `NULL` | `NULL` | Hình ảnh minh họa Flashcard |
| `notes` | `TEXT` | `NULL` | `NULL` | Ghi chú cách dùng, sắc thái văn hóa |
| `synonyms_json` | `JSONB` | `NOT NULL` | `'[]'::jsonb` | Danh sách từ đồng nghĩa |
| `antonyms_json` | `JSONB` | `NOT NULL` | `'[]'::jsonb` | Danh sách từ trái nghĩa |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Thời điểm tạo |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Thời điểm cập nhật |

##### 8. `tags` — Danh mục Thẻ Chủ đề Chuẩn hóa
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mặc định | Giải thích nghiệp vụ |
|---|---|---|---|---|
| `id` | `UUID` | `PK, NOT NULL` | `gen_random_uuid()` | Định danh thẻ |
| `slug` | `VARCHAR(60)` | `UNIQUE, NOT NULL` | — | Mã chuẩn hóa không dấu (ví dụ `dong-tu-nhom-1`, `giao-tiep`) |
| `name_vi` | `VARCHAR(80)` | `NOT NULL` | — | Tên hiển thị tiếng Việt |
| `category` | `VARCHAR(40)` | `NOT NULL` | `'topic'` | Phân nhóm thẻ (`pos`, `topic`, `textbook`) |

##### 9. `vocabulary_tags` — Bảng nối N-N Từ vựng & Thẻ
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mặc định | Giải thích nghiệp vụ |
|---|---|---|---|---|
| `vocabulary_id` | `UUID` | `PK, FK -> vocabulary(id) ON DELETE CASCADE` | — | Khóa ngoại từ vựng |
| `tag_id` | `UUID` | `PK, FK -> tags(id) ON DELETE CASCADE` | — | Khóa ngoại thẻ chủ đề |

##### 10. `kanji` — Kho Chữ Hán, Âm đọc, Ví dụ & Đường nét SVG
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mặc định | Giải thích nghiệp vụ |
|---|---|---|---|---|
| `id` | `UUID` | `PK, NOT NULL` | `gen_random_uuid()` | Định danh chữ Hán |
| `character` | `VARCHAR(8)` | `UNIQUE, NOT NULL` | — | Ký tự Kanji duy nhất (hỗ trợ cả CJK Ext B 4-byte) |
| `han_viet` | `VARCHAR(50)` | `NULL` | `NULL` | Âm Hán Việt chuẩn (ví dụ `THỰC`, `HỌC`) giúp tìm kiếm nhanh |
| `onyomi_json` | `JSONB` | `NOT NULL` | `'[]'::jsonb` | Mảng âm đọc Onyomi |
| `kunyomi_json` | `JSONB` | `NOT NULL` | `'[]'::jsonb` | Mảng âm đọc Kunyomi |
| `meaning_vi` | `TEXT` | `NOT NULL` | — | Nghĩa tiếng Việt |
| `meaning_en` | `TEXT` | `NOT NULL` | `''` | Nghĩa tiếng Anh |
| `stroke_count` | `SMALLINT` | `NOT NULL, CHECK (> 0 AND <= 64)` | — | Tổng số nét viết |
| `jlpt_level` | `VARCHAR(5)` | `NOT NULL, CHECK IN ('N5','N4','N3','N2','N1')` | — | Cấp độ JLPT |
| `radicals` | `VARCHAR(60)` | `NULL` | `NULL` | Bộ thủ cấu thành |
| `examples_json` | `JSONB` | `NOT NULL` | `'[]'::jsonb` | Mảng từ ghép mẫu `[{word, reading, meaning}]` |
| `strokes_path_json` | `JSONB` | `NOT NULL` | `'[]'::jsonb` | Mảng chuỗi SVG path thứ tự nét vẽ cho canvas luyện viết |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Thời điểm tạo |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Thời điểm cập nhật |

##### 11. `grammar_points` — Kho Mẫu Ngữ pháp & So sánh Sắc thái
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mặc định | Giải thích nghiệp vụ |
|---|---|---|---|---|
| `id` | `UUID` | `PK, NOT NULL` | `gen_random_uuid()` | Định danh điểm ngữ pháp |
| `lesson_id` | `UUID` | `FK -> lessons(id) ON DELETE SET NULL, NULL` | `NULL` | Bài học tương ứng |
| `grammar_pattern` | `VARCHAR(150)` | `NOT NULL` | — | Cấu trúc mẫu câu (ví dụ `〜てもいいです`) |
| `meaning_vi` | `TEXT` | `NOT NULL` | — | Ý nghĩa ngắn gọn tiếng Việt |
| `meaning_en` | `TEXT` | `NULL` | `NULL` | Ý nghĩa tiếng Anh |
| `usage_rule` | `TEXT` | `NOT NULL` | — | Công thức kết hợp (động từ/tính từ/danh từ) |
| `explanation_vi` | `TEXT` | `NOT NULL` | — | Giải thích chuyên sâu ngữ cảnh & ngoại lệ |
| `jlpt_level` | `VARCHAR(5)` | `NOT NULL, CHECK IN ('N5','N4','N3','N2','N1')` | — | Cấp độ JLPT |
| `examples_json` | `JSONB` | `NOT NULL` | `'[]'::jsonb` | Mảng câu ví dụ `[{japanese, reading, vietnamese, english}]` |
| `comparisons_json` | `JSONB` | `NOT NULL` | `'[]'::jsonb` | Mảng so sánh ngữ pháp tương đồng `[{similarGrammar, difference}]` |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Thời điểm tạo |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Thời điểm cập nhật |

##### 12. `kaiwa_scenarios` — Kịch bản Luyện Hội thoại Kaiwa
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mặc định | Giải thích nghiệp vụ |
|---|---|---|---|---|
| `id` | `UUID` | `PK, NOT NULL` | `gen_random_uuid()` | Định danh kịch bản Kaiwa |
| `grammar_point_id` | `UUID` | `FK -> grammar_points(id) ON DELETE SET NULL, NULL` | `NULL` | Mẫu ngữ pháp trọng tâm gắn với bài hội thoại |
| `code` | `VARCHAR(60)` | `UNIQUE, NOT NULL` | — | Mã kịch bản (ví dụ `kaiwa_n5_1`) |
| `title` | `VARCHAR(180)` | `NOT NULL` | — | Tiêu đề tình huống giao tiếp |
| `jlpt_level` | `VARCHAR(5)` | `NOT NULL, CHECK IN ('N5','N4','N3','N2','N1')` | — | Cấp độ JLPT |
| `character_name` | `VARCHAR(100)` | `NOT NULL` | — | Tên nhân vật đối thoại (ví dụ `Yuki`) |
| `character_avatar` | `VARCHAR(255)` | `NULL` | `NULL` | Emoji hoặc URL ảnh đại diện nhân vật |
| `context_vi` | `TEXT` | `NOT NULL` | — | Bối cảnh tình huống giao tiếp |
| `grammar_focus_note` | `TEXT` | `NULL` | `NULL` | Ghi chú mục tiêu ứng dụng ngữ pháp |
| `sort_order` | `INTEGER` | `NOT NULL` | `0` | Thứ tự bài trong cùng cấp độ |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Thời điểm tạo |

##### 13. `kaiwa_turns` — Các Lượt Thoại trong Kịch bản Kaiwa
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mặc định | Giải thích nghiệp vụ |
|---|---|---|---|---|
| `id` | `UUID` | `PK, NOT NULL` | `gen_random_uuid()` | Định danh lượt thoại |
| `scenario_id` | `UUID` | `FK -> kaiwa_scenarios(id) ON DELETE CASCADE, NOT NULL` | — | Kịch bản sở hữu lượt thoại |
| `turn_order` | `SMALLINT` | `NOT NULL, CHECK (> 0)` | — | Thứ tự lượt thoại (`UNIQUE(scenario_id, turn_order)`) |
| `character_prompt_jp` | `TEXT` | `NOT NULL` | — | Lời thoại tiếng Nhật của nhân vật |
| `character_reading` | `TEXT` | `NOT NULL` | `''` | Phiên âm Hiragana cách khoảng |
| `character_meaning_vi` | `TEXT` | `NOT NULL` | — | Bản dịch tiếng Việt |
| `grammar_focus` | `VARCHAR(120)` | `NULL` | `NULL` | Cấu trúc trọng tâm ở lượt này |
| `suggested_answers_json` | `JSONB` | `NOT NULL` | `'[]'::jsonb` | Mảng gợi ý đáp lại `[{japanese, reading, vietnamese, tone, scoreBoost}]` |

##### 14. `srs_reviews` — Thẻ Ôn tập Lặp lại Ngắt quãng (SM-2)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mặc định | Giải thích nghiệp vụ |
|---|---|---|---|---|
| `id` | `UUID` | `PK, NOT NULL` | `gen_random_uuid()` | Định danh thẻ SRS |
| `user_id` | `UUID` | `FK -> users(id) ON DELETE CASCADE, NOT NULL` | — | Chủ sở hữu thẻ |
| `item_type` | `VARCHAR(20)` | `NOT NULL, CHECK IN ('vocab','kanji','grammar','custom')` | — | Phân loại mục tiêu ôn tập |
| `item_id` | `UUID` | `NULL` | `NULL` | ID tham chiếu tới `vocabulary`/`kanji`/`grammar_points` (NULL nếu `custom`) |
| `custom_front` | `VARCHAR(200)` | `NULL` | `NULL` | Mặt trước thẻ tự tạo (khi `item_type = 'custom'`) |
| `custom_reading` | `VARCHAR(200)` | `NULL` | `NULL` | Cách đọc thẻ tự tạo |
| `custom_back` | `TEXT` | `NULL` | `NULL` | Nghĩa mặt sau thẻ tự tạo |
| `jlpt_level` | `VARCHAR(10)` | `NOT NULL` | `'N5'` | Cấp độ JLPT hoặc `'CUSTOM'` |
| `card_state` | `VARCHAR(20)` | `NOT NULL, CHECK IN ('new','learning','review','relearning')` | `'new'` | Trạng thái chu trình ghi nhớ |
| `interval_days` | `INTEGER` | `NOT NULL, CHECK (>= 0)` | `1` | Khoảng cách lặp lại tiếp theo (ngày) |
| `repetition_count` | `INTEGER` | `NOT NULL, CHECK (>= 0)` | `0` | Số lần nhớ đúng liên tiếp (SM-2 $R$) |
| `ease_factor` | `NUMERIC(4,2)` | `NOT NULL, CHECK (>= 1.30 AND <= 5.00)` | `2.50` | Hệ số dễ/khó (SM-2 $EF$, chặn dưới `1.30`) |
| `last_grade` | `SMALLINT` | `NULL, CHECK IN (1,3,4,5)` | `NULL` | Điểm tự đánh giá SM-2 gần nhất (`q ∈ {1,3,4,5}`: `1`:Again, `3`:Hard, `4`:Good, `5`:Easy — khớp `BR-04`/`UC-10`) |
| `last_reviewed_at` | `TIMESTAMPTZ` | `NULL` | `NULL` | Thời điểm ôn gần nhất |
| `next_review_date` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Thời điểm đến hạn ôn tiếp theo |
| `is_suspended` | `BOOLEAN` | `NOT NULL` | `FALSE` | Cho phép tạm ẩn thẻ đã thuộc tuyệt đối |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Thời điểm đưa vào hàng đợi SRS |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Thời điểm cập nhật gần nhất |

> [!NOTE]
> Ràng buộc duy nhất sử dụng Partial Unique Index `UNIQUE (user_id, item_type, item_id) WHERE item_id IS NOT NULL` để mỗi học viên không tạo trùng thẻ SRS cho cùng một mục từ chuẩn, trong khi vẫn cho phép nhiều thẻ `custom` (`item_id IS NULL`).

##### 15. `user_learning_progress` — Tiến độ Nắm vững, Quẹt thẻ (Swipe) & Đánh dấu
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mặc định | Giải thích nghiệp vụ |
|---|---|---|---|---|
| `id` | `UUID` | `PK, NOT NULL` | `gen_random_uuid()` | Định danh bản ghi tiến độ |
| `user_id` | `UUID` | `FK -> users(id) ON DELETE CASCADE, NOT NULL` | — | Học viên |
| `item_type` | `VARCHAR(20)` | `NOT NULL, CHECK IN ('vocab','kanji','grammar','kaiwa','lesson')` | — | Loại đơn vị kiến thức |
| `item_id` | `UUID` | `NOT NULL` | — | ID mục tiêu (`UNIQUE(user_id, item_type, item_id)`) |
| `status` | `VARCHAR(20)` | `NOT NULL, CHECK IN ('unseen','learning','mastered')` | `'learning'` | Mức độ hoàn thành |
| `mastery_score` | `SMALLINT` | `NOT NULL, CHECK (>= 0 AND <= 100)` | `0` | Điểm thành thạo (0–100%) |
| `swipe_known_count` | `INTEGER` | `NOT NULL, CHECK (>= 0)` | `0` | Số lần quẹt phải (Đã thuộc) trên Flashcard |
| `swipe_unknown_count` | `INTEGER` | `NOT NULL, CHECK (>= 0)` | `0` | Số lần quẹt trái (Cần học lại) trên Flashcard |
| `is_bookmarked` | `BOOLEAN` | `NOT NULL` | `FALSE` | Đánh dấu vào sổ tay cá nhân |
| `last_studied_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Lần tương tác gần nhất |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Thời điểm cập nhật |

##### 16. `daily_study_logs` — Nhật ký Học tập Hàng ngày (Heatmap & Streak)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mặc định | Giải thích nghiệp vụ |
|---|---|---|---|---|
| `id` | `UUID` | `PK, NOT NULL` | `gen_random_uuid()` | Định danh bản ghi ngày học |
| `user_id` | `UUID` | `FK -> users(id) ON DELETE CASCADE, NOT NULL` | — | Học viên |
| `study_date` | `DATE` | `NOT NULL` | — | Ngày học theo múi giờ chuẩn (`UNIQUE(user_id, study_date)`) |
| `study_minutes` | `INTEGER` | `NOT NULL, CHECK (>= 0)` | `0` | Tổng số phút học trong ngày |
| `xp_earned` | `INTEGER` | `NOT NULL, CHECK (>= 0)` | `0` | Tổng XP kiếm được trong ngày |
| `items_reviewed` | `INTEGER` | `NOT NULL, CHECK (>= 0)` | `0` | Tổng thẻ SRS / mục từ đã ôn |
| `exams_completed` | `INTEGER` | `NOT NULL, CHECK (>= 0)` | `0` | Số bài kiểm tra / thi thử hoàn thành |
| `streak_counted` | `BOOLEAN` | `NOT NULL` | `FALSE` | Đã đạt ngưỡng duy trì streak của ngày này chưa |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Thời điểm cộng dồn gần nhất |

##### 17. `badges` — Danh mục Huy hiệu Thành tích (Gamification)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mặc định | Giải thích nghiệp vụ |
|---|---|---|---|---|
| `id` | `UUID` | `PK, NOT NULL` | `gen_random_uuid()` | Định danh huy hiệu |
| `code` | `VARCHAR(60)` | `UNIQUE, NOT NULL` | — | Mã huy hiệu (ví dụ `STREAK_7_DAYS`, `KANJI_100`) |
| `title` | `VARCHAR(120)` | `NOT NULL` | — | Tên huy hiệu |
| `description` | `TEXT` | `NOT NULL` | — | Mô tả điều kiện đạt được |
| `icon_name` | `VARCHAR(60)` | `NOT NULL` | — | Tên biểu tượng Lucide/asset |
| `criteria_json` | `JSONB` | `NOT NULL` | `'{}'::jsonb` | Luật mở khóa tự động `{metric, threshold}` |
| `xp_reward` | `INTEGER` | `NOT NULL, CHECK (>= 0)` | `50` | XP thưởng khi mở khóa |

##### 18. `user_badges` — Huy hiệu Học viên Đã Mở khóa
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mặc định | Giải thích nghiệp vụ |
|---|---|---|---|---|
| `user_id` | `UUID` | `PK, FK -> users(id) ON DELETE CASCADE` | — | Học viên đạt huy hiệu |
| `badge_id` | `UUID` | `PK, FK -> badges(id) ON DELETE CASCADE` | — | Huy hiệu tương ứng |
| `unlocked_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Thời điểm mở khóa |

---

#### Miền (c): JLPT Practice & Mock Exams (4 bảng)

##### 19. `jlpt_exams` — Khung Đề thi Thử & Bộ Luyện tập JLPT
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mặc định | Giải thích nghiệp vụ |
|---|---|---|---|---|
| `id` | `UUID` | `PK, NOT NULL` | `gen_random_uuid()` | Định danh đề thi |
| `code` | `VARCHAR(60)` | `UNIQUE, NOT NULL` | — | Mã đề (ví dụ `JLPT_N3_MOCK_2026_01`) |
| `title` | `VARCHAR(180)` | `NOT NULL` | — | Tiêu đề đề thi |
| `jlpt_level` | `VARCHAR(5)` | `NOT NULL, CHECK IN ('N5','N4','N3','N2','N1')` | — | Cấp độ JLPT |
| `exam_type` | `VARCHAR(20)` | `NOT NULL, CHECK IN ('full_mock','mini_test','section_practice')` | `'full_mock'` | Loại bài thi |
| `duration_minutes` | `SMALLINT` | `NOT NULL, CHECK (> 0)` | `105` | Thời lượng đếm ngược (phút) |
| `total_questions` | `SMALLINT` | `NOT NULL, CHECK (> 0)` | `60` | Tổng số câu hỏi |
| `max_score` | `SMALLINT` | `NOT NULL, CHECK (> 0)` | `180` | Điểm tối đa theo thang JLPT |
| `passing_score` | `SMALLINT` | `NOT NULL, CHECK (>= 0)` | `95` | Điểm chuẩn đỗ JLPT (tổng điểm) |
| `sections_config_json` | `JSONB` | `NOT NULL` | `'[]'::jsonb` | Cấu hình điểm liệt & thời lượng từng phần (Moji-Goi, Bunpou-Dokkai, Choukai) |
| `is_published` | `BOOLEAN` | `NOT NULL` | `FALSE` | Trạng thái hiển thị cho học viên |
| `required_tier` | `VARCHAR(20)` | `NOT NULL, CHECK IN ('standard','plus','pro')` | `'standard'` | Hạng thành viên tối thiểu để mở đề |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Thời điểm tạo đề |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Thời điểm cập nhật |

##### 20. `jlpt_questions` — Ngân hàng Câu hỏi JLPT theo Dạng bài (Mondai)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mặc định | Giải thích nghiệp vụ |
|---|---|---|---|---|
| `id` | `UUID` | `PK, NOT NULL` | `gen_random_uuid()` | Định danh câu hỏi |
| `exam_id` | `UUID` | `FK -> jlpt_exams(id) ON DELETE SET NULL, NULL` | `NULL` | Đề thi chứa câu hỏi (NULL nếu thuộc ngân hàng luyện tập tự do) |
| `jlpt_level` | `VARCHAR(5)` | `NOT NULL, CHECK IN ('N5','N4','N3','N2','N1')` | — | Cấp độ JLPT |
| `section_type` | `VARCHAR(20)` | `NOT NULL, CHECK IN ('vocab','kanji','grammar','reading','listening')` | — | Phần thi khớp với `ExamQuestion.type` |
| `mondai_type` | `VARCHAR(30)` | `NOT NULL, CHECK IN ('kanji_reading','orthography','context_vocab','paraphrase','usage','grammar_fill','sentence_star','text_grammar','short_reading','mid_reading','long_reading','info_search','listening_task','listening_key','listening_summary','listening_quick')` | — | Dạng Mondai chuẩn JLPT (bao gồm Bunpou sắp xếp dấu ★ `sentence_star`) |
| `question_order` | `SMALLINT` | `NOT NULL, CHECK (>= 0)` | `0` | Thứ tự câu trong đề |
| `passage_text` | `TEXT` | `NULL` | `NULL` | Đoạn văn đọc hiểu tiếng Nhật (Dokkai / Bunpou đoạn văn) |
| `passage_translation_vi` | `TEXT` | `NULL` | `NULL` | Bản dịch song ngữ tiếng Việt của đoạn văn Dokkai (`FR-27`) |
| `audio_url` | `TEXT` | `NULL` | `NULL` | Đường dẫn file audio nghe hiểu (Choukai) trên Object Storage |
| `audio_transcript` | `TEXT` | `NULL` | `NULL` | Kịch bản lời thoại tiếng Nhật phần nghe (hiển thị sau khi nộp bài) |
| `audio_transcript_vi` | `TEXT` | `NULL` | `NULL` | Bản dịch tiếng Việt kịch bản lời thoại Choukai (`FR-28`) |
| `question_prompt` | `TEXT` | `NOT NULL` | — | Nội dung câu hỏi (có thể chứa thẻ gạch chân / dấu ★) |
| `options_json` | `JSONB` | `NOT NULL` | — | Mảng 4 phương án trả lời `["...", "...", "...", "..."]` |
| `question_metadata_json` | `JSONB` | `NOT NULL` | `'{}'::jsonb` | Metadata mở rộng theo dạng bài: mảng thứ tự & vị trí dấu `★` (`FR-26`), từ khóa highlight Dokkai, timestamp âm thanh |
| `correct_index` | `SMALLINT` | `NOT NULL, CHECK (>= 0 AND <= 3)` | — | Chỉ số đáp án đúng (0–3) |
| `explanation_vi` | `TEXT` | `NOT NULL` | `''` | Giải thích đáp án tiếng Việt chi tiết |
| `point_weight` | `SMALLINT` | `NOT NULL, CHECK (> 0)` | `1` | Trọng số điểm của câu |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Thời điểm tạo câu hỏi |

##### 21. `exam_attempts` — Lượt Thi & Kết quả Phân tích của Học viên
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mặc định | Giải thích nghiệp vụ |
|---|---|---|---|---|
| `id` | `UUID` | `PK, NOT NULL` | `gen_random_uuid()` | Định danh lượt thi (thay thế & mở rộng `exam_results`) |
| `user_id` | `UUID` | `FK -> users(id) ON DELETE CASCADE, NOT NULL` | — | Học viên dự thi |
| `exam_id` | `UUID` | `FK -> jlpt_exams(id) ON DELETE RESTRICT, NOT NULL` | — | Đề thi tương ứng |
| `jlpt_level` | `VARCHAR(5)` | `NOT NULL, CHECK IN ('N5','N4','N3','N2','N1')` | — | Cấp độ JLPT (lưu snapshot phục vụ thống kê nhanh) |
| `status` | `VARCHAR(20)` | `NOT NULL, CHECK IN ('in_progress','submitted','timed_out','abandoned')` | `'in_progress'` | Trạng thái bài thi |
| `raw_score` | `INTEGER` | `NOT NULL, CHECK (>= 0)` | `0` | Tổng điểm thô theo trọng số |
| `scaled_score` | `INTEGER` | `NOT NULL, CHECK (>= 0 AND <= 180)` | `0` | Điểm quy đổi thang 180 của JLPT |
| `correct_count` | `SMALLINT` | `NOT NULL, CHECK (>= 0)` | `0` | Tổng số câu trả lời đúng |
| `total_questions` | `SMALLINT` | `NOT NULL, CHECK (> 0)` | — | Tổng số câu của lượt thi |
| `section_scores_json` | `JSONB` | `NOT NULL` | `'{}'::jsonb` | Điểm từng kỹ năng `{vocab, kanji, grammar, reading, listening}` |
| `time_spent_seconds` | `INTEGER` | `NOT NULL, CHECK (>= 0)` | `0` | Tổng thời gian làm bài thực tế (giây) |
| `is_passed` | `BOOLEAN` | `NOT NULL` | `FALSE` | Kết quả Đậu/Trượt (kể cả kiểm tra điểm liệt từng phần) |
| `started_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Thời điểm bắt đầu làm bài |
| `submitted_at` | `TIMESTAMPTZ` | `NULL` | `NULL` | Thời điểm nộp bài |

##### 22. `exam_attempt_answers` — Đáp án Từng câu & Sổ Lỗi sai (Mistake Log)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mặc định | Giải thích nghiệp vụ |
|---|---|---|---|---|
| `id` | `UUID` | `PK, NOT NULL` | `gen_random_uuid()` | Định danh câu trả lời |
| `attempt_id` | `UUID` | `FK -> exam_attempts(id) ON DELETE CASCADE, NOT NULL` | — | Lượt thi chứa câu trả lời |
| `question_id` | `UUID` | `FK -> jlpt_questions(id) ON DELETE RESTRICT, NOT NULL` | — | Câu hỏi (`UNIQUE(attempt_id, question_id)`) |
| `selected_index` | `SMALLINT` | `NULL, CHECK (selected_index BETWEEN 0 AND 3)` | `NULL` | Phương án học viên chọn (NULL nếu bỏ trống) |
| `is_correct` | `BOOLEAN` | `NOT NULL` | `FALSE` | Kết quả chấm đúng/sai tự động phía server |
| `time_spent_ms` | `INTEGER` | `NOT NULL, CHECK (>= 0)` | `0` | Thời gian dừng ở câu hỏi này (phân tích tốc độ) |
| `is_flagged` | `BOOLEAN` | `NOT NULL` | `FALSE` | Học viên gắn cờ xem lại trong lúc thi |
| `is_mistake_resolved` | `BOOLEAN` | `NOT NULL` | `FALSE` | Đánh dấu đã ôn khắc phục lỗi sai trong Sổ Lỗi Sai |
| `answered_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Thời điểm chọn đáp án |

---

#### Miền (d): AI Sensei, Materials, Community & Admin Governance (8 bảng)

##### 23. `ai_chat_sessions` — Phiên Hội thoại với AI Sensei (Gemini)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mặc định | Giải thích nghiệp vụ |
|---|---|---|---|---|
| `id` | `UUID` | `PK, NOT NULL` | `gen_random_uuid()` | Định danh phiên trò chuyện |
| `user_id` | `UUID` | `FK -> users(id) ON DELETE CASCADE, NOT NULL` | — | Chủ sở hữu phiên chat |
| `title` | `VARCHAR(180)` | `NOT NULL` | `'Hội thoại mới với AI Sensei'` | Tiêu đề tóm tắt phiên chat |
| `chat_mode` | `VARCHAR(30)` | `NOT NULL, CHECK IN ('tutor','grammar_review','kaiwa_roleplay','doc_qa')` | `'tutor'` | Chế độ đóng vai của AI Sensei |
| `jlpt_context` | `VARCHAR(5)` | `NULL, CHECK IN ('N5','N4','N3','N2','N1')` | `NULL` | Ngữ cảnh cấp độ mục tiêu của học viên |
| `message_count` | `INTEGER` | `NOT NULL, CHECK (>= 0)` | `0` | Tổng số tin nhắn trong phiên |
| `last_message_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Thời điểm tin nhắn gần nhất (sắp xếp sidebar) |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Thời điểm tạo phiên |
| `deleted_at` | `TIMESTAMPTZ` | `NULL` | `NULL` | Soft-delete khi người dùng xóa lịch sử |

##### 24. `ai_chat_messages` — Nội dung Tin nhắn AI Sensei & Quản trị Token
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mặc định | Giải thích nghiệp vụ |
|---|---|---|---|---|
| `id` | `UUID` | `PK, NOT NULL` | `gen_random_uuid()` | Định danh tin nhắn |
| `session_id` | `UUID` | `FK -> ai_chat_sessions(id) ON DELETE CASCADE, NOT NULL` | — | Phiên hội thoại tương ứng |
| `role` | `VARCHAR(20)` | `NOT NULL, CHECK IN ('user','assistant','system')` | — | Vai trò gửi tin nhắn |
| `content` | `TEXT` | `NOT NULL` | — | Nội dung Markdown/Text tin nhắn |
| `prompt_tokens` | `INTEGER` | `NOT NULL, CHECK (>= 0)` | `0` | Số token đầu vào tiêu thụ (kiểm soát chi phí Gemini) |
| `completion_tokens` | `INTEGER` | `NOT NULL, CHECK (>= 0)` | `0` | Số token đầu ra |
| `model_name` | `VARCHAR(60)` | `NULL` | `NULL` | Phiên bản model Gemini đã phục vụ |
| `metadata_json` | `JSONB` | `NOT NULL` | `'{}'::jsonb` | Tham chiếu bài học/tài liệu đính kèm, độ trễ phản hồi |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Thời điểm gửi/nhận |

##### 25. `study_materials` — Thư viện Tài liệu Học tập (Tách File Nhị phân ra Storage)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mặc định | Giải thích nghiệp vụ |
|---|---|---|---|---|
| `id` | `UUID` | `PK, NOT NULL` | `gen_random_uuid()` | Định danh tài liệu |
| `uploaded_by` | `UUID` | `FK -> users(id) ON DELETE RESTRICT, NOT NULL` | — | Người tải lên (Admin hoặc học viên đóng góp) |
| `title` | `VARCHAR(255)` | `NOT NULL` | — | Tiêu đề hiển thị của tài liệu |
| `file_type` | `VARCHAR(20)` | `NOT NULL, CHECK IN ('pdf','excel','word','audio','image','other')` | — | Nhóm định dạng tài liệu |
| `file_name` | `VARCHAR(255)` | `NOT NULL` | — | Tên file gốc an toàn khi người dùng tải xuống |
| `mime_type` | `VARCHAR(120)` | `NOT NULL` | — | MIME type đã xác thực magic bytes (ví dụ `application/pdf`) |
| `file_size_bytes` | `BIGINT` | `NOT NULL, CHECK (> 0)` | — | Dung lượng chính xác theo byte |
| `storage_provider` | `VARCHAR(20)` | `NOT NULL, CHECK IN ('s3','r2','minio','local_disk')` | `'minio'` | Nơi lưu trữ vật lý tệp nhị phân |
| `storage_key` | `TEXT` | `UNIQUE, NOT NULL` | — | Khóa đối tượng trên Object Storage (KHÔNG lưu Base64!) |
| `checksum_sha256` | `CHAR(64)` | `NOT NULL` | — | Mã băm SHA-256 kiểm tra toàn vẹn & chống trùng file |
| `description` | `TEXT` | `NOT NULL` | `''` | Mô tả nội dung tài liệu |
| `extracted_text` | `TEXT` | `NULL` | `NULL` | Văn bản trích xuất từ PDF/DOCX/XLSX phục vụ FTS & AI parse |
| `jlpt_level` | `VARCHAR(5)` | `NOT NULL, CHECK IN ('ALL','N5','N4','N3','N2','N1')` | `'ALL'` | Phạm vi cấp độ JLPT |
| `category` | `VARCHAR(60)` | `NOT NULL` | `'Tổng hợp'` | Danh mục (Ngữ pháp, Từ vựng, Kanji, Đề thi...) |
| `required_tier` | `VARCHAR(20)` | `NOT NULL, CHECK IN ('standard','plus','pro')` | `'standard'` | Quyền tải tài liệu theo hạng gói |
| `download_count` | `INTEGER` | `NOT NULL, CHECK (>= 0)` | `0` | Bộ đếm lượt tải xuống |
| `is_public` | `BOOLEAN` | `NOT NULL` | `TRUE` | Tài liệu công khai hay sổ tay riêng của người tải |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Thời điểm tải lên |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Thời điểm chỉnh sửa metadata |
| `deleted_at` | `TIMESTAMPTZ` | `NULL` | `NULL` | Soft-delete (job chạy nền dọn file mồ côi trên Storage) |

##### 26. `community_posts` — Bài viết Diễn đàn Cộng đồng Học viên
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mặc định | Giải thích nghiệp vụ |
|---|---|---|---|---|
| `id` | `UUID` | `PK, NOT NULL` | `gen_random_uuid()` | Định danh bài viết |
| `author_id` | `UUID` | `FK -> users(id) ON DELETE CASCADE, NOT NULL` | — | Tác giả bài viết |
| `title` | `VARCHAR(220)` | `NOT NULL` | — | Tiêu đề thảo luận / hỏi đáp |
| `content` | `TEXT` | `NOT NULL` | — | Nội dung bài viết (đã sanitize chống XSS) |
| `tags_json` | `JSONB` | `NOT NULL` | `'[]'::jsonb` | Danh sách thẻ chủ đề của bài đăng |
| `jlpt_level` | `VARCHAR(5)` | `NULL, CHECK IN ('ALL','N5','N4','N3','N2','N1')` | `'ALL'` | Nhãn cấp độ liên quan |
| `like_count` | `INTEGER` | `NOT NULL, CHECK (>= 0)` | `0` | Bộ đếm denormalized đồng bộ theo `community_post_likes` |
| `comment_count` | `INTEGER` | `NOT NULL, CHECK (>= 0)` | `0` | Bộ đếm bình luận đồng bộ theo `community_comments` |
| `status` | `VARCHAR(20)` | `NOT NULL, CHECK IN ('published','hidden','flagged')` | `'published'` | Trạng thái kiểm duyệt |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Thời điểm đăng |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Thời điểm sửa |
| `deleted_at` | `TIMESTAMPTZ` | `NULL` | `NULL` | Soft-delete |

##### 27. `community_comments` — Bình luận Bài viết Cộng đồng
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mặc định | Giải thích nghiệp vụ |
|---|---|---|---|---|
| `id` | `UUID` | `PK, NOT NULL` | `gen_random_uuid()` | Định danh bình luận |
| `post_id` | `UUID` | `FK -> community_posts(id) ON DELETE CASCADE, NOT NULL` | — | Bài viết gốc |
| `author_id` | `UUID` | `FK -> users(id) ON DELETE CASCADE, NOT NULL` | — | Người bình luận |
| `parent_comment_id` | `UUID` | `FK -> community_comments(id) ON DELETE CASCADE, NULL` | `NULL` | Bình luận cha (hỗ trợ trả lời lồng nhau) |
| `content` | `TEXT` | `NOT NULL` | — | Nội dung bình luận |
| `status` | `VARCHAR(20)` | `NOT NULL, CHECK IN ('published','hidden')` | `'published'` | Trạng thái kiểm duyệt |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Thời điểm tạo |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Thời điểm sửa |
| `deleted_at` | `TIMESTAMPTZ` | `NULL` | `NULL` | Soft-delete |

##### 28. `community_post_likes` — Lượt Thích Bài viết (Chống Like Trùng)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mặc định | Giải thích nghiệp vụ |
|---|---|---|---|---|
| `post_id` | `UUID` | `PK, FK -> community_posts(id) ON DELETE CASCADE` | — | Bài viết được thích |
| `user_id` | `UUID` | `PK, FK -> users(id) ON DELETE CASCADE` | — | Người dùng bấm thích (PK kép đảm bảo mỗi người 1 lượt) |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Thời điểm thích |

##### 29. `feedback_reports` — Phản hồi, Báo lỗi & Đóng góp Nội dung
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mặc định | Giải thích nghiệp vụ |
|---|---|---|---|---|
| `id` | `UUID` | `PK, NOT NULL` | `gen_random_uuid()` | Định danh phiếu phản hồi |
| `user_id` | `UUID` | `FK -> users(id) ON DELETE SET NULL, NULL` | `NULL` | Người gửi (nếu đã đăng nhập) |
| `sender_name` | `VARCHAR(100)` | `NOT NULL` | — | Tên người gửi |
| `email` | `VARCHAR(255)` | `NOT NULL` | — | Email liên hệ phản hồi |
| `report_type` | `VARCHAR(30)` | `NOT NULL, CHECK IN ('feedback','bug','contribution','security_question')` | `'feedback'` | Phân loại phiếu (khớp `FeedbackReport.type`) |
| `subject` | `VARCHAR(200)` | `NOT NULL` | — | Tiêu đề phản hồi |
| `content` | `TEXT` | `NOT NULL` | — | Nội dung chi tiết |
| `status` | `VARCHAR(20)` | `NOT NULL, CHECK IN ('received','in_progress','done')` | `'received'` | Trạng thái xử lý |
| `handled_by` | `UUID` | `FK -> users(id) ON DELETE SET NULL, NULL` | `NULL` | Quản trị viên tiếp nhận |
| `admin_note` | `TEXT` | `NULL` | `NULL` | Ghi chú xử lý nội bộ |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Thời điểm tiếp nhận |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Thời điểm cập nhật xử lý |

##### 30. `system_audit_logs` — Nhật ký Bảo mật & Bảo trì Hệ thống (Append-Only)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mặc định | Giải thích nghiệp vụ |
|---|---|---|---|---|
| `id` | `UUID` | `PK, NOT NULL` | `gen_random_uuid()` | Định danh bản ghi kiểm toán |
| `actor_user_id` | `UUID` | `FK -> users(id) ON DELETE SET NULL, NULL` | `NULL` | Người dùng hoặc Admin gây ra sự kiện |
| `log_category` | `VARCHAR(20)` | `NOT NULL, CHECK IN ('security','maintenance','admin_action')` | — | Hợp nhất `SecurityReport` & `MaintenanceLog` vào 1 bảng audit chuẩn |
| `severity` | `VARCHAR(20)` | `NOT NULL, CHECK IN ('info','warning','critical')` | `'info'` | Mức độ nghiêm trọng |
| `event_name` | `VARCHAR(160)` | `NOT NULL` | — | Tên sự kiện (ví dụ `SQL Injection Probe Blocked`, `Toggle Maintenance Mode`) |
| `ip_address` | `VARCHAR(45)` | `NULL` | `NULL` | Địa chỉ IP nguồn phát sinh |
| `details` | `TEXT` | `NOT NULL` | — | Diễn giải chi tiết sự kiện |
| `metadata_json` | `JSONB` | `NOT NULL` | `'{}'::jsonb` | Ngữ cảnh kỹ thuật (route, user-agent, before/after state) |
| `is_read` | `BOOLEAN` | `NOT NULL` | `FALSE` | Cờ đã xem đối với cảnh báo bảo mật trên Admin Dashboard |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Mốc thời gian bất biến |

---

## 4. Kịch bản SQL DDL Chuẩn mẫu & Chiến lược Indexing

> [!WARNING]
> Kịch bản SQL dưới đây là **DDL thiết kế chuẩn mẫu (PostgreSQL 16/17)** trình bày trong tài liệu kiến trúc để review. **Chưa thực thi** vào mã nguồn hiện tại và chưa thay thế `database-mysql/schema.sql`.

### 4.1. Kịch bản SQL DDL Chuẩn mẫu (PostgreSQL 16/17 — 30 Bảng)

```sql
-- ============================================================================
-- SHIROKOTO — NIHONGO ACADEMY
-- Physical Database Schema DDL (PostgreSQL 16/17 — Reference Blueprint)
-- Charset: UTF8 | Timezone: UTC (TIMESTAMPTZ)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS unaccent;

-- Hàm IMMUTABLE bọc unaccent để sử dụng được trong Expression Index
CREATE OR REPLACE FUNCTION f_unaccent(text)
RETURNS text LANGUAGE sql IMMUTABLE PARALLEL SAFE STRICT AS
$$ SELECT unaccent('unaccent', $1) $$;

-- ============================================================================
-- MIỀN (a): IDENTITY, AUTH & SUBSCRIPTION (4 BẢNG)
-- ============================================================================

CREATE TABLE users (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username                VARCHAR(50)  NOT NULL UNIQUE,
    email                   VARCHAR(255) NOT NULL UNIQUE,
    password_hash           VARCHAR(255) NULL,
    display_name            VARCHAR(100) NOT NULL,
    avatar_url              TEXT         NULL,
    role                    VARCHAR(20)  NOT NULL DEFAULT 'user'
                            CHECK (role IN ('user', 'admin')),
    auth_provider           VARCHAR(20)  NOT NULL DEFAULT 'credentials'
                            CHECK (auth_provider IN ('credentials', 'google', 'facebook')),
    provider_user_id        VARCHAR(128) NULL,
    membership_tier         VARCHAR(20)  NOT NULL DEFAULT 'standard'
                            CHECK (membership_tier IN ('standard', 'plus', 'pro')),
    membership_expires_at   TIMESTAMPTZ  NULL,
    target_jlpt_level       VARCHAR(5)   NOT NULL DEFAULT 'N5'
                            CHECK (target_jlpt_level IN ('N5', 'N4', 'N3', 'N2', 'N1')),
    must_reset_password     BOOLEAN      NOT NULL DEFAULT FALSE,
    status                  VARCHAR(20)  NOT NULL DEFAULT 'active'
                            CHECK (status IN ('active', 'banned')),
    xp                      INTEGER      NOT NULL DEFAULT 0 CHECK (xp >= 0),
    level                   INTEGER      NOT NULL DEFAULT 1 CHECK (level >= 1),
    current_streak          INTEGER      NOT NULL DEFAULT 0 CHECK (current_streak >= 0),
    longest_streak          INTEGER      NOT NULL DEFAULT 0 CHECK (longest_streak >= 0),
    email_verified_at       TIMESTAMPTZ  NULL,
    last_login_at           TIMESTAMPTZ  NULL,
    created_at              TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    deleted_at              TIMESTAMPTZ  NULL,
    CONSTRAINT uq_users_oauth_provider UNIQUE (auth_provider, provider_user_id)
);

CREATE TABLE user_sessions (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id                 UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    refresh_token_hash      VARCHAR(128) NOT NULL UNIQUE,
    jti                     VARCHAR(64)  NOT NULL UNIQUE,
    user_agent              VARCHAR(512) NULL,
    ip_address              VARCHAR(45)  NULL,
    expires_at              TIMESTAMPTZ  NOT NULL,
    revoked_at              TIMESTAMPTZ  NULL,
    created_at              TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE otp_verifications (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id                 UUID         NULL REFERENCES users(id) ON DELETE CASCADE,
    email                   VARCHAR(255) NOT NULL,
    purpose                 VARCHAR(30)  NOT NULL
                            CHECK (purpose IN ('password_reset', 'email_verify', 'login_2fa')),
    otp_hash                VARCHAR(128) NOT NULL,
    attempt_count           SMALLINT     NOT NULL DEFAULT 0 CHECK (attempt_count >= 0),
    max_attempts            SMALLINT     NOT NULL DEFAULT 5 CHECK (max_attempts > 0),
    ip_address              VARCHAR(45)  NULL,
    expires_at              TIMESTAMPTZ  NOT NULL,
    consumed_at             TIMESTAMPTZ  NULL,
    created_at              TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE subscription_transactions (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id                 UUID          NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    plan_code               VARCHAR(20)   NOT NULL CHECK (plan_code IN ('plus', 'pro')),
    billing_cycle           VARCHAR(20)   NOT NULL DEFAULT 'monthly'
                            CHECK (billing_cycle IN ('monthly', 'quarterly', 'yearly', 'lifetime')),
    amount                  NUMERIC(12,2) NOT NULL CHECK (amount >= 0),
    currency                CHAR(3)       NOT NULL DEFAULT 'VND',
    payment_provider        VARCHAR(30)   NOT NULL
                            CHECK (payment_provider IN ('vnpay', 'momo', 'stripe', 'bank_qr', 'manual_admin')),
    provider_txn_id         VARCHAR(128)  NULL UNIQUE,
    status                  VARCHAR(20)   NOT NULL DEFAULT 'pending'
                            CHECK (status IN ('pending', 'paid', 'failed', 'refunded', 'cancelled')),
    period_start            TIMESTAMPTZ   NULL,
    period_end              TIMESTAMPTZ   NULL,
    metadata_json           JSONB         NOT NULL DEFAULT '{}'::jsonb,
    created_at              TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- MIỀN (b): CURRICULUM, KAIWA, LEARNING PROGRESS & SRS (14 BẢNG)
-- ============================================================================

CREATE TABLE courses (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code                    VARCHAR(40)  NOT NULL UNIQUE,
    title                   VARCHAR(150) NOT NULL,
    jlpt_level              VARCHAR(5)   NOT NULL CHECK (jlpt_level IN ('N5', 'N4', 'N3', 'N2', 'N1')),
    description             TEXT         NULL,
    sort_order              INTEGER      NOT NULL DEFAULT 0,
    is_published            BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at              TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE lessons (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id               UUID         NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    lesson_number           INTEGER      NOT NULL CHECK (lesson_number > 0),
    title                   VARCHAR(150) NOT NULL,
    summary                 TEXT         NULL,
    estimated_minutes       INTEGER      NOT NULL DEFAULT 20 CHECK (estimated_minutes > 0),
    is_free_preview         BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at              TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_lessons_course_number UNIQUE (course_id, lesson_number)
);

CREATE TABLE vocabulary (
    id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lesson_id                   UUID         NULL REFERENCES lessons(id) ON DELETE SET NULL,
    owner_user_id               UUID         NULL REFERENCES users(id) ON DELETE CASCADE,
    word                        VARCHAR(100) NOT NULL,
    hiragana                    VARCHAR(100) NOT NULL,
    romaji                      VARCHAR(120) NULL,
    meaning_vi                  TEXT         NOT NULL,
    meaning_en                  TEXT         NOT NULL DEFAULT '',
    jlpt_level                  VARCHAR(5)   NOT NULL CHECK (jlpt_level IN ('N5', 'N4', 'N3', 'N2', 'N1')),
    example_sentence            TEXT         NOT NULL DEFAULT '',
    example_sentence_reading    TEXT         NULL,
    example_sentence_vi         TEXT         NOT NULL DEFAULT '',
    example_sentence_en         TEXT         NULL,
    audio_url                   TEXT         NULL,
    image_url                   TEXT         NULL,
    notes                       TEXT         NULL,
    synonyms_json               JSONB        NOT NULL DEFAULT '[]'::jsonb,
    antonyms_json               JSONB        NOT NULL DEFAULT '[]'::jsonb,
    created_at                  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at                  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE tags (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug                    VARCHAR(60) NOT NULL UNIQUE,
    name_vi                 VARCHAR(80) NOT NULL,
    category                VARCHAR(40) NOT NULL DEFAULT 'topic'
);

CREATE TABLE vocabulary_tags (
    vocabulary_id           UUID NOT NULL REFERENCES vocabulary(id) ON DELETE CASCADE,
    tag_id                  UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (vocabulary_id, tag_id)
);

CREATE TABLE kanji (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    character               VARCHAR(8)  NOT NULL UNIQUE,
    han_viet                VARCHAR(50) NULL,
    onyomi_json             JSONB       NOT NULL DEFAULT '[]'::jsonb,
    kunyomi_json            JSONB       NOT NULL DEFAULT '[]'::jsonb,
    meaning_vi              TEXT        NOT NULL,
    meaning_en              TEXT        NOT NULL DEFAULT '',
    stroke_count            SMALLINT    NOT NULL CHECK (stroke_count > 0 AND stroke_count <= 64),
    jlpt_level              VARCHAR(5)  NOT NULL CHECK (jlpt_level IN ('N5', 'N4', 'N3', 'N2', 'N1')),
    radicals                VARCHAR(60) NULL,
    examples_json           JSONB       NOT NULL DEFAULT '[]'::jsonb,
    strokes_path_json       JSONB       NOT NULL DEFAULT '[]'::jsonb,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE grammar_points (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lesson_id               UUID         NULL REFERENCES lessons(id) ON DELETE SET NULL,
    grammar_pattern         VARCHAR(150) NOT NULL,
    meaning_vi              TEXT         NOT NULL,
    meaning_en              TEXT         NULL,
    usage_rule              TEXT         NOT NULL,
    explanation_vi          TEXT         NOT NULL,
    jlpt_level              VARCHAR(5)   NOT NULL CHECK (jlpt_level IN ('N5', 'N4', 'N3', 'N2', 'N1')),
    examples_json           JSONB        NOT NULL DEFAULT '[]'::jsonb,
    comparisons_json        JSONB        NOT NULL DEFAULT '[]'::jsonb,
    created_at              TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE kaiwa_scenarios (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    grammar_point_id        UUID         NULL REFERENCES grammar_points(id) ON DELETE SET NULL,
    code                    VARCHAR(60)  NOT NULL UNIQUE,
    title                   VARCHAR(180) NOT NULL,
    jlpt_level              VARCHAR(5)   NOT NULL CHECK (jlpt_level IN ('N5', 'N4', 'N3', 'N2', 'N1')),
    character_name          VARCHAR(100) NOT NULL,
    character_avatar        VARCHAR(255) NULL,
    context_vi              TEXT         NOT NULL,
    grammar_focus_note      TEXT         NULL,
    sort_order              INTEGER      NOT NULL DEFAULT 0,
    created_at              TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE kaiwa_turns (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    scenario_id             UUID         NOT NULL REFERENCES kaiwa_scenarios(id) ON DELETE CASCADE,
    turn_order              SMALLINT     NOT NULL CHECK (turn_order > 0),
    character_prompt_jp     TEXT         NOT NULL,
    character_reading       TEXT         NOT NULL DEFAULT '',
    character_meaning_vi    TEXT         NOT NULL,
    grammar_focus           VARCHAR(120) NULL,
    suggested_answers_json  JSONB        NOT NULL DEFAULT '[]'::jsonb,
    CONSTRAINT uq_kaiwa_scenario_turn UNIQUE (scenario_id, turn_order)
);

CREATE TABLE srs_reviews (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id                 UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    item_type               VARCHAR(20)  NOT NULL CHECK (item_type IN ('vocab', 'kanji', 'grammar', 'custom')),
    item_id                 UUID         NULL,
    custom_front            VARCHAR(200) NULL,
    custom_reading          VARCHAR(200) NULL,
    custom_back             TEXT         NULL,
    jlpt_level              VARCHAR(10)  NOT NULL DEFAULT 'N5',
    card_state              VARCHAR(20)  NOT NULL DEFAULT 'new'
                            CHECK (card_state IN ('new', 'learning', 'review', 'relearning')),
    interval_days           INTEGER      NOT NULL DEFAULT 1 CHECK (interval_days >= 0),
    repetition_count        INTEGER      NOT NULL DEFAULT 0 CHECK (repetition_count >= 0),
    ease_factor             NUMERIC(4,2) NOT NULL DEFAULT 2.50
                            CHECK (ease_factor >= 1.30 AND ease_factor <= 5.00),
    last_grade              SMALLINT     NULL CHECK (last_grade IN (1, 3, 4, 5)),
    last_reviewed_at        TIMESTAMPTZ  NULL,
    next_review_date        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    is_suspended            BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at              TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_srs_item_or_custom CHECK (
        (item_type = 'custom' AND custom_front IS NOT NULL AND custom_back IS NOT NULL)
        OR (item_type <> 'custom' AND item_id IS NOT NULL)
    )
);

CREATE TABLE user_learning_progress (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id                 UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    item_type               VARCHAR(20) NOT NULL CHECK (item_type IN ('vocab', 'kanji', 'grammar', 'kaiwa', 'lesson')),
    item_id                 UUID        NOT NULL,
    status                  VARCHAR(20) NOT NULL DEFAULT 'learning'
                            CHECK (status IN ('unseen', 'learning', 'mastered')),
    mastery_score           SMALLINT    NOT NULL DEFAULT 0 CHECK (mastery_score BETWEEN 0 AND 100),
    swipe_known_count       INTEGER     NOT NULL DEFAULT 0 CHECK (swipe_known_count >= 0),
    swipe_unknown_count     INTEGER     NOT NULL DEFAULT 0 CHECK (swipe_unknown_count >= 0),
    is_bookmarked           BOOLEAN     NOT NULL DEFAULT FALSE,
    last_studied_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_user_progress_item UNIQUE (user_id, item_type, item_id)
);

CREATE TABLE daily_study_logs (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id                 UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    study_date              DATE        NOT NULL,
    study_minutes           INTEGER     NOT NULL DEFAULT 0 CHECK (study_minutes >= 0),
    xp_earned               INTEGER     NOT NULL DEFAULT 0 CHECK (xp_earned >= 0),
    items_reviewed          INTEGER     NOT NULL DEFAULT 0 CHECK (items_reviewed >= 0),
    exams_completed         INTEGER     NOT NULL DEFAULT 0 CHECK (exams_completed >= 0),
    streak_counted          BOOLEAN     NOT NULL DEFAULT FALSE,
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_daily_study_user_date UNIQUE (user_id, study_date)
);

CREATE TABLE badges (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code                    VARCHAR(60)  NOT NULL UNIQUE,
    title                   VARCHAR(120) NOT NULL,
    description             TEXT         NOT NULL,
    icon_name               VARCHAR(60)  NOT NULL,
    criteria_json           JSONB        NOT NULL DEFAULT '{}'::jsonb,
    xp_reward               INTEGER      NOT NULL DEFAULT 50 CHECK (xp_reward >= 0)
);

CREATE TABLE user_badges (
    user_id                 UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    badge_id                UUID        NOT NULL REFERENCES badges(id) ON DELETE CASCADE,
    unlocked_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, badge_id)
);

-- ============================================================================
-- MIỀN (c): JLPT PRACTICE & MOCK EXAMS (4 BẢNG)
-- ============================================================================

CREATE TABLE jlpt_exams (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code                    VARCHAR(60)  NOT NULL UNIQUE,
    title                   VARCHAR(180) NOT NULL,
    jlpt_level              VARCHAR(5)   NOT NULL CHECK (jlpt_level IN ('N5', 'N4', 'N3', 'N2', 'N1')),
    exam_type               VARCHAR(20)  NOT NULL DEFAULT 'full_mock'
                            CHECK (exam_type IN ('full_mock', 'mini_test', 'section_practice')),
    duration_minutes        SMALLINT     NOT NULL DEFAULT 105 CHECK (duration_minutes > 0),
    total_questions         SMALLINT     NOT NULL DEFAULT 60 CHECK (total_questions > 0),
    max_score               SMALLINT     NOT NULL DEFAULT 180 CHECK (max_score > 0),
    passing_score           SMALLINT     NOT NULL DEFAULT 95 CHECK (passing_score >= 0),
    sections_config_json    JSONB        NOT NULL DEFAULT '[]'::jsonb,
    is_published            BOOLEAN      NOT NULL DEFAULT FALSE,
    required_tier           VARCHAR(20)  NOT NULL DEFAULT 'standard'
                            CHECK (required_tier IN ('standard', 'plus', 'pro')),
    created_at              TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE jlpt_questions (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    exam_id                 UUID        NULL REFERENCES jlpt_exams(id) ON DELETE SET NULL,
    jlpt_level              VARCHAR(5)  NOT NULL CHECK (jlpt_level IN ('N5', 'N4', 'N3', 'N2', 'N1')),
    section_type            VARCHAR(20) NOT NULL
                            CHECK (section_type IN ('vocab', 'kanji', 'grammar', 'reading', 'listening')),
    mondai_type             VARCHAR(30) NOT NULL CHECK (mondai_type IN (
                                'kanji_reading', 'orthography', 'context_vocab', 'paraphrase', 'usage',
                                'grammar_fill', 'sentence_star', 'text_grammar',
                                'short_reading', 'mid_reading', 'long_reading', 'info_search',
                                'listening_task', 'listening_key', 'listening_summary', 'listening_quick'
                            )),
    question_order          SMALLINT    NOT NULL DEFAULT 0 CHECK (question_order >= 0),
    passage_text            TEXT        NULL,
    passage_translation_vi  TEXT        NULL,
    audio_url               TEXT        NULL,
    audio_transcript        TEXT        NULL,
    audio_transcript_vi     TEXT        NULL,
    question_prompt         TEXT        NOT NULL,
    options_json            JSONB       NOT NULL,
    question_metadata_json  JSONB       NOT NULL DEFAULT '{}'::jsonb,
    correct_index           SMALLINT    NOT NULL CHECK (correct_index BETWEEN 0 AND 3),
    explanation_vi          TEXT        NOT NULL DEFAULT '',
    point_weight            SMALLINT    NOT NULL DEFAULT 1 CHECK (point_weight > 0),
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE exam_attempts (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id                 UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    exam_id                 UUID        NOT NULL REFERENCES jlpt_exams(id) ON DELETE RESTRICT,
    jlpt_level              VARCHAR(5)  NOT NULL CHECK (jlpt_level IN ('N5', 'N4', 'N3', 'N2', 'N1')),
    status                  VARCHAR(20) NOT NULL DEFAULT 'in_progress'
                            CHECK (status IN ('in_progress', 'submitted', 'timed_out', 'abandoned')),
    raw_score               INTEGER     NOT NULL DEFAULT 0 CHECK (raw_score >= 0),
    scaled_score            INTEGER     NOT NULL DEFAULT 0 CHECK (scaled_score BETWEEN 0 AND 180),
    correct_count           SMALLINT    NOT NULL DEFAULT 0 CHECK (correct_count >= 0),
    total_questions         SMALLINT    NOT NULL CHECK (total_questions > 0),
    section_scores_json     JSONB       NOT NULL DEFAULT '{}'::jsonb,
    time_spent_seconds      INTEGER     NOT NULL DEFAULT 0 CHECK (time_spent_seconds >= 0),
    is_passed               BOOLEAN     NOT NULL DEFAULT FALSE,
    started_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    submitted_at            TIMESTAMPTZ NULL
);

CREATE TABLE exam_attempt_answers (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    attempt_id              UUID        NOT NULL REFERENCES exam_attempts(id) ON DELETE CASCADE,
    question_id             UUID        NOT NULL REFERENCES jlpt_questions(id) ON DELETE RESTRICT,
    selected_index          SMALLINT    NULL CHECK (selected_index BETWEEN 0 AND 3),
    is_correct              BOOLEAN     NOT NULL DEFAULT FALSE,
    time_spent_ms           INTEGER     NOT NULL DEFAULT 0 CHECK (time_spent_ms >= 0),
    is_flagged              BOOLEAN     NOT NULL DEFAULT FALSE,
    is_mistake_resolved     BOOLEAN     NOT NULL DEFAULT FALSE,
    answered_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_attempt_question UNIQUE (attempt_id, question_id)
);

-- ============================================================================
-- MIỀN (d): AI SENSEI, MATERIALS, COMMUNITY & ADMIN GOVERNANCE (8 BẢNG)
-- ============================================================================

CREATE TABLE ai_chat_sessions (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id                 UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title                   VARCHAR(180) NOT NULL DEFAULT 'Hội thoại mới với AI Sensei',
    chat_mode               VARCHAR(30)  NOT NULL DEFAULT 'tutor'
                            CHECK (chat_mode IN ('tutor', 'grammar_review', 'kaiwa_roleplay', 'doc_qa')),
    jlpt_context            VARCHAR(5)   NULL CHECK (jlpt_context IN ('N5', 'N4', 'N3', 'N2', 'N1')),
    message_count           INTEGER      NOT NULL DEFAULT 0 CHECK (message_count >= 0),
    last_message_at         TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    created_at              TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    deleted_at              TIMESTAMPTZ  NULL
);

CREATE TABLE ai_chat_messages (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id              UUID        NOT NULL REFERENCES ai_chat_sessions(id) ON DELETE CASCADE,
    role                    VARCHAR(20) NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
    content                 TEXT        NOT NULL,
    prompt_tokens           INTEGER     NOT NULL DEFAULT 0 CHECK (prompt_tokens >= 0),
    completion_tokens       INTEGER     NOT NULL DEFAULT 0 CHECK (completion_tokens >= 0),
    model_name              VARCHAR(60) NULL,
    metadata_json           JSONB       NOT NULL DEFAULT '{}'::jsonb,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE study_materials (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    uploaded_by             UUID         NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    title                   VARCHAR(255) NOT NULL,
    file_type               VARCHAR(20)  NOT NULL
                            CHECK (file_type IN ('pdf', 'excel', 'word', 'audio', 'image', 'other')),
    file_name               VARCHAR(255) NOT NULL,
    mime_type               VARCHAR(120) NOT NULL,
    file_size_bytes         BIGINT       NOT NULL CHECK (file_size_bytes > 0),
    storage_provider        VARCHAR(20)  NOT NULL DEFAULT 'minio'
                            CHECK (storage_provider IN ('s3', 'r2', 'minio', 'local_disk')),
    storage_key             TEXT         NOT NULL UNIQUE,
    checksum_sha256         CHAR(64)     NOT NULL,
    description             TEXT         NOT NULL DEFAULT '',
    extracted_text          TEXT         NULL,
    jlpt_level              VARCHAR(5)   NOT NULL DEFAULT 'ALL'
                            CHECK (jlpt_level IN ('ALL', 'N5', 'N4', 'N3', 'N2', 'N1')),
    category                VARCHAR(60)  NOT NULL DEFAULT 'Tổng hợp',
    required_tier           VARCHAR(20)  NOT NULL DEFAULT 'standard'
                            CHECK (required_tier IN ('standard', 'plus', 'pro')),
    download_count          INTEGER      NOT NULL DEFAULT 0 CHECK (download_count >= 0),
    is_public               BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at              TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    deleted_at              TIMESTAMPTZ  NULL
);

CREATE TABLE community_posts (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    author_id               UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title                   VARCHAR(220) NOT NULL,
    content                 TEXT         NOT NULL,
    tags_json               JSONB        NOT NULL DEFAULT '[]'::jsonb,
    jlpt_level              VARCHAR(5)   NULL DEFAULT 'ALL'
                            CHECK (jlpt_level IN ('ALL', 'N5', 'N4', 'N3', 'N2', 'N1')),
    like_count              INTEGER      NOT NULL DEFAULT 0 CHECK (like_count >= 0),
    comment_count           INTEGER      NOT NULL DEFAULT 0 CHECK (comment_count >= 0),
    status                  VARCHAR(20)  NOT NULL DEFAULT 'published'
                            CHECK (status IN ('published', 'hidden', 'flagged')),
    created_at              TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    deleted_at              TIMESTAMPTZ  NULL
);

CREATE TABLE community_comments (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id                 UUID        NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
    author_id               UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    parent_comment_id       UUID        NULL REFERENCES community_comments(id) ON DELETE CASCADE,
    content                 TEXT        NOT NULL,
    status                  VARCHAR(20) NOT NULL DEFAULT 'published'
                            CHECK (status IN ('published', 'hidden')),
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at              TIMESTAMPTZ NULL
);

CREATE TABLE community_post_likes (
    post_id                 UUID        NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
    user_id                 UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (post_id, user_id)
);

CREATE TABLE feedback_reports (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id                 UUID         NULL REFERENCES users(id) ON DELETE SET NULL,
    sender_name             VARCHAR(100) NOT NULL,
    email                   VARCHAR(255) NOT NULL,
    report_type             VARCHAR(30)  NOT NULL DEFAULT 'feedback'
                            CHECK (report_type IN ('feedback', 'bug', 'contribution', 'security_question')),
    subject                 VARCHAR(200) NOT NULL,
    content                 TEXT         NOT NULL,
    status                  VARCHAR(20)  NOT NULL DEFAULT 'received'
                            CHECK (status IN ('received', 'in_progress', 'done')),
    handled_by              UUID         NULL REFERENCES users(id) ON DELETE SET NULL,
    admin_note              TEXT         NULL,
    created_at              TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE system_audit_logs (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_user_id           UUID         NULL REFERENCES users(id) ON DELETE SET NULL,
    log_category            VARCHAR(20)  NOT NULL
                            CHECK (log_category IN ('security', 'maintenance', 'admin_action')),
    severity                VARCHAR(20)  NOT NULL DEFAULT 'info'
                            CHECK (severity IN ('info', 'warning', 'critical')),
    event_name              VARCHAR(160) NOT NULL,
    ip_address              VARCHAR(45)  NULL,
    details                 TEXT         NOT NULL,
    metadata_json           JSONB        NOT NULL DEFAULT '{}'::jsonb,
    is_read                 BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at              TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
```

### 4.2. Chiến lược Đánh chỉ mục (Indexing Strategy)

Chiến lược Indexing được thiết kế theo **Access Pattern thực tế** của từng tính năng nóng (hot paths) trong ShiroKoto:

```sql
-- 1. TRUY VẤN THẺ SRS ĐẾN HẠN (Hot Path #1: chạy mỗi khi mở Dashboard / Ôn tập)
-- Partial Composite Index: bỏ qua thẻ đã tạm ẩn, cho phép Index-Only / Range Scan tức thời
CREATE INDEX idx_srs_due_cards
    ON srs_reviews (user_id, next_review_date ASC)
    WHERE is_suspended = FALSE;

-- Chống trùng thẻ chuẩn cho mỗi người dùng (vẫn cho phép nhiều thẻ custom)
CREATE UNIQUE INDEX uq_srs_user_standard_item
    ON srs_reviews (user_id, item_type, item_id)
    WHERE item_id IS NOT NULL;

-- 2. TÌM KIẾM TỪ ĐIỂN NHẬT–VIỆT (Hot Path #2: Kanji / Hiragana / Romaji / Nghĩa Việt không dấu)
CREATE INDEX idx_vocab_level_lesson
    ON vocabulary (jlpt_level, lesson_id);

CREATE INDEX idx_vocab_owner_level
    ON vocabulary (owner_user_id, jlpt_level)
    WHERE owner_user_id IS NOT NULL;

CREATE INDEX idx_vocab_search_trgm
    ON vocabulary USING GIN (
        (word || ' ' || hiragana || ' ' || COALESCE(romaji, '') || ' ' || f_unaccent(lower(meaning_vi)))
        gin_trgm_ops
    );

CREATE INDEX idx_kanji_level_strokes
    ON kanji (jlpt_level, stroke_count);

CREATE INDEX idx_kanji_search_trgm
    ON kanji USING GIN (
        (character || ' ' || COALESCE(f_unaccent(lower(han_viet)), '') || ' ' || f_unaccent(lower(meaning_vi)))
        gin_trgm_ops
    );

CREATE INDEX idx_kanji_readings_gin
    ON kanji USING GIN (onyomi_json jsonb_path_ops);

CREATE INDEX idx_grammar_level_pattern_trgm
    ON grammar_points USING GIN (
        (grammar_pattern || ' ' || f_unaccent(lower(meaning_vi))) gin_trgm_ops
    );

-- 3. XÁC THỰC, OTP & PHÂN QUYỀN (Hot Path #3)
CREATE INDEX idx_sessions_user_active
    ON user_sessions (user_id, expires_at DESC)
    WHERE revoked_at IS NULL;

CREATE INDEX idx_otp_active_lookup
    ON otp_verifications (email, purpose, created_at DESC)
    WHERE consumed_at IS NULL;

CREATE INDEX idx_users_leaderboard_xp
    ON users (xp DESC)
    WHERE deleted_at IS NULL AND status = 'active';

-- 4. TIẾN ĐỘ HỌC TẬP, HEATMAP & THI THỬ JLPT (Hot Path #4)
CREATE INDEX idx_progress_user_type_status
    ON user_learning_progress (user_id, item_type, status);

CREATE INDEX idx_daily_logs_user_date_desc
    ON daily_study_logs (user_id, study_date DESC);

CREATE INDEX idx_jlpt_questions_exam_order
    ON jlpt_questions (exam_id, section_type, question_order);

CREATE INDEX idx_jlpt_questions_practice_bank
    ON jlpt_questions (jlpt_level, section_type, mondai_type);

CREATE INDEX idx_exam_attempts_user_recent
    ON exam_attempts (user_id, started_at DESC);

-- Partial Index chuyên phục vụ màn hình "Sổ Lỗi Sai (Mistake Log)" chưa khắc phục
CREATE INDEX idx_attempt_answers_unresolved_mistakes
    ON exam_attempt_answers (attempt_id, question_id)
    WHERE is_correct = FALSE AND is_mistake_resolved = FALSE;

-- 5. AI SENSEI, TÀI LIỆU, CỘNG ĐỒNG & KIỂM TOÁN ADMIN
CREATE INDEX idx_ai_sessions_user_recent
    ON ai_chat_sessions (user_id, last_message_at DESC)
    WHERE deleted_at IS NULL;

CREATE INDEX idx_ai_messages_session_time
    ON ai_chat_messages (session_id, created_at ASC);

CREATE INDEX idx_materials_filter
    ON study_materials (jlpt_level, category, created_at DESC)
    WHERE deleted_at IS NULL AND is_public = TRUE;

CREATE INDEX idx_materials_extracted_trgm
    ON study_materials USING GIN (f_unaccent(lower(title || ' ' || COALESCE(extracted_text, ''))) gin_trgm_ops)
    WHERE deleted_at IS NULL;

CREATE INDEX idx_community_posts_feed
    ON community_posts (status, created_at DESC)
    WHERE deleted_at IS NULL;

CREATE INDEX idx_community_comments_post_tree
    ON community_comments (post_id, parent_comment_id, created_at ASC)
    WHERE deleted_at IS NULL;

CREATE INDEX idx_audit_logs_category_time
    ON system_audit_logs (log_category, severity, created_at DESC);

CREATE INDEX idx_audit_logs_unread_security
    ON system_audit_logs (created_at DESC)
    WHERE log_category = 'security' AND is_read = FALSE;
```

### 4.3. Bảng Tóm tắt Các loại Index & Mục tiêu Tối ưu

| Loại Index | Bảng áp dụng tiêu biểu | Truy vấn mục tiêu | Lợi ích hiệu năng |
|---|---|---|---|
| **Composite B-Tree + Partial** | `srs_reviews`, `user_sessions`, `otp_verifications`, `exam_attempt_answers` | Lấy thẻ SRS đến hạn; xác thực OTP chưa dùng; lọc câu sai chưa ôn | Kích thước index giảm 60–85%, loại bỏ hoàn toàn các bản ghi đã xử lý/thu hồi |
| **GIN + `pg_trgm` + `unaccent`** | `vocabulary`, `kanji`, `grammar_points`, `study_materials` | Tra cứu Kanji, Hiragana, âm Hán Việt, nghĩa Việt có/không dấu | Hỗ trợ truy vấn `ILIKE '%...%'` và độ tương đồng `%` trong vài mili-giây thay vì full table scan |
| **GIN (`jsonb_path_ops`)** | `kanji`, `community_posts` | Lọc theo âm đọc Onyomi/Kunyomi hoặc thẻ chủ đề trong JSONB | Truy vấn toán tử `@>` đạt độ phức tạp O(log N) |
| **Covering / Composite Sort** | `users`, `daily_study_logs`, `ai_chat_sessions`, `community_posts` | Bảng xếp hạng XP, biểu đồ heatmap 365 ngày, danh sách bài mới nhất | Tránh thao tác `Sort` trên đĩa/RAM (`ORDER BY ... DESC LIMIT 20`) |

> [!NOTE]
> **Nếu triển khai theo Phương án B (MySQL 8.4 LTS):** Thay thế `GIN (gin_trgm_ops)` bằng `FULLTEXT INDEX idx_vocab_ft (word, hiragana, meaning_vi) WITH PARSER ngram` (kèm cấu hình `ngram_token_size=2` trong `my.cnf`), bỏ mệnh đề `WHERE` trong Partial Index bằng cách đưa cờ (`is_suspended`, `deleted_at`) vào đầu hoặc cuối Composite Index, và chuyển `UUID` sang `CHAR(36)` hoặc `BINARY(16)`.

---

## 5. Bảo mật Dữ liệu, Sao lưu & Lộ trình Di trú (Migration Plan)

### 5.1. Bảo mật Dữ liệu & Kiểm soát Truy cập (Data Security)

1. **Băm Mật khẩu Chuẩn công nghiệp (`argon2id` ưu tiên / `bcrypt` chi phí >= 12):**
   - Loại bỏ tuyệt đối mật khẩu giả `"$2a$10$abcdefghijklmnopqrstuv"` (`dbController.ts:95`) và trường `password?: string` dạng plaintext truyền về frontend (`src/types.ts:136`).
   - Sử dụng **`argon2id`** (`memoryCost: 65536 KiB`, `timeCost: 3`, `parallelism: 1`, salt ngẫu nhiên 16-byte) hoặc tối thiểu `bcrypt` (`cost = 12`). Cột `password_hash` không bao giờ xuất hiện trong DTO trả về từ API.
2. **Quản lý OTP An toàn phía Server (Khắc phục lỗ hổng `authController.ts:16`):**
   - **Sinh mã trên Server:** Backend tạo mã 6 chữ số bằng `crypto.randomInt(100000, 999999)` — tuyệt đối không nhận `otp` từ `req.body`.
   - **Lưu trữ dạng băm:** Chỉ lưu `HMAC-SHA256(otp, OTP_PEPPER_SECRET)` vào `otp_verifications.otp_hash`.
   - **TTL & Chống Brute-Force:** Thời hạn `expires_at = NOW() + INTERVAL '5 minutes'`; giới hạn tối đa `max_attempts = 5` lần nhập sai; khóa phát hành lại (cooldown 60 giây, tối đa **3 lần / 15 phút & 5 lần / giờ / email** qua Redis).
   - **Tiêu thụ nguyên tử (Atomic Consume):** Dùng `UPDATE otp_verifications SET consumed_at = NOW() WHERE id = $1 AND consumed_at IS NULL AND expires_at > NOW() AND attempt_count < max_attempts RETURNING id` trong transaction để chống race condition dùng lại 1 mã OTP đồng thời.
3. **Phiên Đăng nhập & Refresh Token Rotation:**
   - Access Token (JWT) có thời hạn ngắn (15 phút); Refresh Token (7–30 ngày) được băm SHA-256 trước khi lưu vào `user_sessions.refresh_token_hash`, truyền qua cookie `HttpOnly; Secure; SameSite=Lax`.
   - Khi phát hiện Refresh Token đã thu hồi bị tái sử dụng (Token Reuse Detection), hệ thống lập tức thu hồi toàn bộ phiên của `user_id` đó và ghi bản ghi `severity = 'critical'` vào `system_audit_logs`.
4. **Tách hoàn toàn Tệp Nhị phân khỏi DB & `localStorage`:**
   - Thay vì `fileDataUrl` Base64 trong `localStorage` (`StudyMaterials.tsx:42`), luồng tải lên đi qua:
     1. Kiểm tra định dạng thực (magic bytes), giới hạn dung lượng chuẩn hóa (**Tài liệu PDF/Word/Excel ≤ 25MB**, **Ảnh OCR ≤ 10MB**, **Audio Choukai ≤ 50MB**) và quét virus/nội dung nguy hại.
     2. Tính `checksum_sha256` và tải trực tiếp lên Object Storage (`storage_key = materials/{jlpt_level}/{yyyy}/{mm}/{uuid}.{ext}`).
     3. Lưu metadata và văn bản trích xuất `extracted_text` vào `study_materials`.
     4. Khi người dùng tải xuống, Backend kiểm tra `required_tier` với `users.membership_tier`, tăng `download_count`, và cấp **Pre-signed URL** hết hạn sau 5 phút (hoặc stream có xác thực nếu dùng Local Disk).
5. **Nguyên tắc Đặc quyền Tối thiểu & Chống SQL Injection:**
   - Loại bỏ tài khoản `root`/`123456` trong mã nguồn; tạo riêng tài khoản DB ứng dụng (`shirokoto_app`) chỉ có quyền `SELECT, INSERT, UPDATE, DELETE` (không có quyền `DROP`/`ALTER`) và tài khoản migration riêng (`shirokoto_migrator`).
   - 100% truy vấn bắt buộc dùng Parameterized Query (`$1, $2` hoặc Prisma/Drizzle ORM), mã hóa đường truyền DB bằng **TLS 1.3** (`sslmode=require`), và mã hóa dữ liệu nhạy cảm lưu tĩnh (encryption at rest cấp volume/storage).

### 5.2. Chiến lược Sao lưu & Phục hồi (Backup, Recovery & PITR)

| Hạng mục | Chính sách khuyến nghị | Mục tiêu RPO / RTO |
|---|---|---|
| **Sao lưu Toàn phần (Full Physical Backup)** | Tự động hằng ngày lúc 02:00 UTC+7 bằng `pgBackRest` / Managed Cloud Snapshot (lưu trữ mã hóa AES-256 tại vùng lưu trữ độc lập). | Lưu giữ 30 ngày gần nhất + 12 bản hàng tháng |
| **Lưu trữ WAL liên tục (Continuous Archiving / PITR)** | Đẩy Write-Ahead Log (WAL) liên tục mỗi 5 phút lên Object Storage tách biệt, cho phép **Point-in-Time Recovery (PITR)** khôi phục chính xác đến từng giây trước sự cố xóa nhầm dữ liệu. | **RPO <= 5 phút** / **RTO <= 30 phút** |
| **Sao lưu Logic (Logical Dump)** | `pg_dump --format=custom` trước mỗi đợt chạy migration lớn (release). | Cho phép khôi phục nhanh từng bảng cụ thể |
| **Sao lưu Object Storage** | Bật **Bucket Versioning** + chính sách vòng đời (Lifecycle Rule) chuyển bản xóa sang lưu trữ lạnh 30 ngày trước khi xóa vĩnh viễn. | Chống mất tài liệu PDF/Audio do xóa nhầm |
| **Diễn tập Khôi phục (Restore Drill)** | Tự động khôi phục bản backup định kỳ hàng tháng vào môi trường Staging và chạy kiểm thử checksum + truy vấn kiểm tra toàn vẹn dữ liệu. | Đảm bảo bản backup luôn dùng được thực tế |

### 5.3. Lộ trình Di trú Từng bước An toàn (Zero-Data-Loss Migration Plan)

Lộ trình chuyển đổi từ **7 bảng MySQL hiện hữu (`database-mysql/schema.sql`)** và dữ liệu trình duyệt (`localStorage`) sang **kiến trúc 30 bảng chuẩn hóa** được chia thành **5 giai đoạn kiểm soát chặt**, đảm bảo **không mất dữ liệu** và có thể rollback ở mọi bước:

#### Giai đoạn 0: Chuẩn bị, Dọn dẹp Dữ liệu Nguồn & Đóng băng Schema Cũ
- Thống nhất 1 nguồn kết nối duy nhất (gỡ bỏ cấu hình lệch cổng `3306`/`3307`, hợp nhất `db-connection.ts` & `dbService.ts`, vô hiệu hóa cơ chế silent fallback sang `local_database.json` ở môi trường Staging/Production).
- Chạy bản sao lưu toàn phần (`mysqldump --single-transaction --routines --triggers nihongo_master_db > backup_pre_migration.sql`) và xuất bản sao lưu `database-mysql/local_database.json` (nếu có dữ liệu dev).
- Cài đặt công cụ quản lý version migration chuẩn (**Prisma Migrate** hoặc **Drizzle Kit / node-pg-migrate**).

#### Giai đoạn 1: Khởi tạo Lược đồ 30 Bảng Mới & Seed Danh mục Cốt lõi
- Khởi chạy PostgreSQL 16/17 (hoặc MySQL 8.4 nếu chọn Phương án B) trên hạ tầng mới song song với hệ thống cũ (**Expand Phase**).
- Chạy migration `0001_init_30_tables.sql` và `0002_create_indexes.sql`.
- Nạp dữ liệu danh mục chuẩn (`courses` N5–N1, `lessons`, `badges`, `tags` chuẩn hóa, `kaiwa_scenarios` & `kaiwa_turns` trích xuất từ `src/components/KaiwaPractice.tsx`, ngân hàng câu hỏi `jlpt_exams` & `jlpt_questions`).

#### Giai đoạn 2: Chạy Script ETL Di trú Dữ liệu từ 7 Bảng Cũ sang 30 Bảng Mới
Ánh xạ chuyển đổi chi tiết từng bảng cũ đảm bảo bảo toàn ID và không gãy khóa ngoại:

| Bảng nguồn (MySQL cũ) | Bảng đích (Thiết kế mới) | Quy tắc chuyển đổi & Làm sạch (Transform Rules) |
|---|---|---|
| `users` | `users` | Giữ nguyên `id` (chuyển UUID chuẩn hóa nếu ID cũ dạng `"u_admin"` sang UUID cố định kèm bảng map tạm `legacy_id_map`); sinh `username` duy nhất từ `email`; gán `role = 'admin'` cho admin thực sự; chuẩn hóa `membership_tier` (`'gold'` → `'pro'`); đánh dấu `must_reset_password = TRUE` đối với mọi tài khoản mang hash giả `"$2a$10$abcdefghijklmnopqrstuv"`. |
| `vocabulary` | `vocabulary`, `tags`, `vocabulary_tags` | Chuyển toàn bộ từ vựng; chuẩn hóa mảng JSON `tags` cũ thành bản ghi `tags` + bảng nối `vocabulary_tags`; map `synonyms`/`antonyms` sang `synonyms_json`/`antonyms_json`; giữ đầy đủ giá trị (không ghi đè rỗng như lỗi cũ của `syncAll`). |
| `kanji` | `kanji` | Map cột `kanji` → `character`, `onyomi` → `onyomi_json`, `kunyomi` → `kunyomi_json`; bổ sung `examples_json` và `strokes_path_json` từ nguồn dữ liệu `src/data/kanjiData.ts`. |
| `grammar` | `grammar_points` | Map `grammar_pattern`, `usage` → `usage_rule`, `explanation` → `explanation_vi`, `examples` → `examples_json`; bổ sung `meaning_vi` và `comparisons_json` từ `src/data/grammarData.ts`. |
| `srs_reviews` | `srs_reviews` | Map `interval` → `interval_days`, `repetition` → `repetition_count`, `efactor` → `ease_factor` (chặn dưới `GREATEST(efactor, 1.30)`); suy luận `card_state` (`repetition = 0` → `'learning'`, `>= 1` → `'review'`); ánh xạ `user_id` & `item_id` theo `legacy_id_map`. |
| `exam_results` | `jlpt_exams`, `exam_attempts` | Gom nhóm các `exam_title` + `jlpt_level` cũ tạo bản ghi đề thi kế thừa trong `jlpt_exams` (`is_published = FALSE` gắn cờ `legacy`); di trú toàn bộ lịch sử điểm số sang `exam_attempts` (`status = 'submitted'`, bảo toàn `score`, `total_questions`, `time_spent_seconds`, `submitted_at = created_at`). |
| `study_materials` (+ `localStorage`) | `study_materials` + Object Storage | Tách chuỗi Base64 `fileDataUrl` (nếu có trong dữ liệu xuất) giải mã về tệp nhị phân thực → tải lên Object Storage → tính `checksum_sha256`, `file_size_bytes`, `mime_type` → ghi metadata và `extracted_text` vào `study_materials`. |

#### Giai đoạn 3: Kiểm chứng Đối soát Dữ liệu (Data Reconciliation)
- Chạy bộ kiểm thử đối soát tự động so sánh giữa nguồn cũ và đích mới:
  - Số lượng bản ghi (Row Count) khớp 100% trên cả 7 nhóm bảng gốc.
  - Tổng kiểm tra (`SUM(xp)`, `COUNT(DISTINCT user_id)` trong `srs_reviews`, tổng số câu đúng trong `exam_attempts`).
  - Kiểm tra ngẫu nhiên hiển thị ký tự UTF-8 đa ngôn ngữ (Kanji hiếm, Hiragana, dấu tiếng Việt) và thử tải xuống tài liệu từ Object Storage qua Pre-signed URL.

#### Giai đoạn 4: Chuyển đổi API từ `sync-all` sang RESTful Granular APIs & Cutover
- Thay thế hoàn toàn endpoint đồng bộ thô `POST /api/db/sync-all` và `GET /api/db/load-all` bằng các nhóm API theo miền nghiệp vụ có phân trang, xác thực JWT và phân quyền RBAC (`/api/auth/*`, `/api/vocab`, `/api/kanji`, `/api/grammar`, `/api/srs/due`, `/api/srs/review`, `/api/exams/*`, `/api/materials/*`, `/api/community/*`, `/api/ai/sessions/*`, `/api/admin/*`).
- Thực hiện **Cutover** trong khung cửa sổ bảo trì ngắn (ghi nhật ký vào `system_audit_logs` với `log_category = 'maintenance'`), chạy chế độ chỉ-đọc trên DB cũ, đồng bộ delta cuối cùng, chuyển traffic sang CSDL mới.
- **Kế hoạch Rollback:** Giữ nguyên CSDL MySQL cũ ở trạng thái read-only trong tối thiểu **14 ngày** sau cutover; chỉ tiến hành gỡ bỏ bảng/hạ tầng cũ (**Contract Phase**) khi toàn bộ chỉ số lỗi (error rate), độ trễ truy vấn (p95 latency) và đối soát nghiệp vụ đều ổn định.
