# TỔNG QUAN KIẾN TRÚC & BÁO CÁO THẨM ĐỊNH CHẤT LƯỢNG
## Hệ thống: ShiroKoto — Nihongo Academy

| Thuộc tính tài liệu | Thông tin chi tiết |
| :--- | :--- |
| **Dự án** | **ShiroKoto — Nihongo Academy** (Nền tảng tự học tiếng Nhật trực tuyến toàn diện JLPT N5–N1) |
| **Mã tài liệu** | `SK-ARCH-00-OVERVIEW-REVIEW` |
| **Phiên bản** | `1.0` (Đã qua rà soát đối chiếu chéo & đồng bộ toàn bộ 4 tài liệu) |
| **Ngày thẩm định** | `2026-12-18` |
| **Vai trò thực hiện** | Lead Architecture Reviewer & Quality Verifier (`verifier`) |
| **Phạm vi kho mã nguồn** | `<project-root>` *(Chỉ phân tích & thiết kế kiến trúc — chưa sửa mã nguồn ứng dụng hay `database-mysql/schema.sql`)* |
| **Trạng thái thẩm định** | **ĐẠT CHUẨN (PASSED — READY FOR STAKEHOLDER REVIEW & IMPLEMENTATION PLANNING)** |

---

## 1. Tóm tắt Điều hành (Executive Summary) & Bản đồ Điều hướng Tài liệu

Bộ hồ sơ Phân tích & Thiết kế Kiến trúc này cung cấp bản thiết kế kỹ thuật hoàn chỉnh, nhất quán từ yêu cầu nghiệp vụ đến cơ sở dữ liệu vật lý cho giai đoạn nâng cấp toàn diện **ShiroKoto — Nihongo Academy** từ bản MVP hiện tại (với `src/App.tsx` nguyên khối 8.389 dòng, 8 endpoint API cơ bản và lược đồ MySQL 7 bảng) lên một nền tảng **Fullstack MVC chuẩn hóa, bảo mật phía server, lưu trữ bền vững và mở rộng lâu dài**.

```mermaid
flowchart LR
    D0["00-architecture-overview-and-review.md\nTổng quan, Truy vết & Báo cáo Thẩm định"]
    D1["01-requirements-srs.md\nSRS: 40 FR, 22 NFR, 10 BR, 8 RSK"]
    D2["02-use-cases-user-stories-backlog.md\n9 Actors, 20 UC, 48 US, 48 BL (265 SP)"]
    D3["03-architecture-views.md\nSystem Context, MVC, C&C, Allocation, 5 ADRs"]
    D4["04-database-design-and-dbms.md\nDBMS Selection, 30 Bảng 3NF+JSONB, DDL & Migration"]

    D0 --> D1
    D0 --> D2
    D0 --> D3
    D0 --> D4
    D1 -->|"Ánh xạ FR/NFR/BR"| D2
    D2 -->|"Luồng tương tác & Sprint"| D3
    D3 -->|"API, Services & Repositories"| D4
```

### Bản đồ Điều hướng Bộ 5 Tài liệu Kiến trúc

| STT | Tài liệu | Vai trò phụ trách | Quy mô & Sơ đồ | Nội dung trọng tâm |
| :---: | :--- | :--- | :--- | :--- |
| **00** | [00-architecture-overview-and-review.md](./00-architecture-overview-and-review.md) | Lead Reviewer (`verifier`) | Tài liệu này (1 sơ đồ) | Tóm tắt điều hành, bản đồ điều hướng, ma trận truy vết tổng hợp 5 lớp, tóm tắt quyết định kiến trúc/DBMS và biên bản kiểm định chất lượng. |
| **01** | [01-requirements-srs.md](./01-requirements-srs.md) | Senior BA (`ba-srs`) | 471 dòng · 1 sơ đồ Mermaid | Đặc tả SRS chuẩn IEEE 830 / ISO 29148 & ISO 25010: định vị thương hiệu, 5 Personas, Gap Analysis 8 khoảng trống từ mã nguồn thực tế, **10 Quy tắc nghiệp vụ (`BR-01`–`BR-10`)**, **40 FR (`FR-01`–`FR-40`)**, **22 NFR (`NFR-01`–`NFR-22`)**, 5 phụ thuộc ngoài, 8 rủi ro, 17 thuật ngữ & RTM. |
| **02** | [02-use-cases-user-stories-backlog.md](./02-use-cases-user-stories-backlog.md) | Product Owner (`ux-backlog`) | 1.258 dòng · 7 sơ đồ Mermaid | **9 Actors** (5 người dùng + 4 hệ thống ngoài), 6 sơ đồ Use Case + 1 sơ đồ Roadmap, **20 Đặc tả Use Case (`UC-01`–`UC-20`)** kèm 26 quy tắc nghiệp vụ cấp UC (`UC-BR-01`–`UC-BR-26`), **9 Epics (`EP-01`–`EP-09`)**, **48 User Stories (`US-01`–`US-48`)** kèm AC checklist, **48 Product Backlog Items (`BL-01`–`BL-48`, tổng 265 SP)** chia **6 Sprint / 12 tuần**. |
| **03** | [03-architecture-views.md](./03-architecture-views.md) | Chief Architect (`arch-views`) | 791 dòng · 9 sơ đồ Mermaid | Đặc tả kiến trúc đa góc nhìn ISO/IEC/IEEE 42010: 5 Quality Attribute Scenarios (`QA-01`–`QA-05`), **System Context View**, **Module View (Fullstack MVC)** + Ma trận phụ thuộc + Lộ trình tách `App.tsx` Strangler Fig 5 pha, **C&C View** + 4 Sequence Diagrams trọng tâm, **Allocation View** (Dev/Prod Deployment, Work Assignment) & **5 ADRs (`ADR-01`–`ADR-05`)**. |
| **04** | [04-database-design-and-dbms.md](./04-database-design-and-dbms.md) | Principal DB Architect (`db-architect`) | 1.842 dòng · 5 sơ đồ ERD | Đánh giá 7 bảng cũ & 9 lỗ hổng dữ liệu thực tế; Ma trận chọn DBMS có trọng số 8 tiêu chí (**PostgreSQL 16/17** dẫn đầu `9.44/10` + Redis + Object Storage, đối chiếu phương án kế thừa **MySQL 8.4** `8.19/10`); Thiết kế 3 mức **30 bảng chuẩn 3NF + JSONB** (1 ERD tổng quan + 4 ERD miền), Data Dictionary, DDL chuẩn mẫu, Indexing nâng cao (`pg_trgm`, `unaccent`, Partial Composite) & Lộ trình di trú 5 giai đoạn không mất dữ liệu. |

> **Tổng quy mô bộ hồ sơ:** **4.362+ dòng đặc tả tiếng Việt chuẩn hóa** (chưa tính tài liệu tổng quan này) và **23 sơ đồ Mermaid hợp lệ** (22 sơ đồ trong `01`–`04` + 1 sơ đồ điều hướng tại `00`).

---

## 2. Ma trận Truy vết Liên Tài liệu (Cross-Document Traceability Snapshot)

Bảng dưới đây xác nhận luồng truy vết khép kín 5 tầng từ **Miền nghiệp vụ → Yêu cầu (`01`) → Use Case / Backlog (`02`) → Module MVC (`03`) → Bảng CSDL chuẩn (`04`)**, bảo phủ đầy đủ 40 FR, 20 UC và toàn bộ 30 bảng CSDL:

| Miền nghiệp vụ (Domain) | Mã FR / NFR chính (`01`) | Use Case & Epic / Sprint (`02`) | Module MVC Frontend & Backend (`03`) | Bảng CSDL chuẩn tương ứng (`04` — đủ 30 bảng) |
| :--- | :--- | :--- | :--- | :--- |
| **1. Trang đích & Học thử** | `FR-01`–`FR-03` · `NFR-02`, `NFR-12`, `NFR-13` | `UC-01` · `EP-01` (`US-01`–`US-02`, Sprint 1) | FE: `GuestLandingView`, `GuestLayout` · BE: Public catalog routes | `courses`, `lessons` *(chế độ `is_free_preview`)* |
| **2. Xác thực, Hồ sơ, OTP & RBAC** | `FR-04`–`FR-08` · `NFR-04`–`NFR-06`, `NFR-08`, `NFR-18` | `UC-02`–`UC-04` · `EP-01` (`US-03`–`US-06`, Sprint 1) | FE: `AuthModal`, `useAuthStore`, `httpClient` · BE: `auth.routes`, `auth/rbac/rateLimit.middleware`, `auth.controller`, `auth.service`, `user/otpSession.repository`, `smtp.mailer` | `users`, `user_sessions`, `otp_verifications`, `system_audit_logs` |
| **3. Đồng bộ N5–N1, Dashboard & Gamification** | `FR-09`–`FR-11` · `NFR-01`, `NFR-02`, `NFR-12` | `UC-05`, `UC-18` · `EP-02`, `EP-08` (`US-07`–`US-10`, `US-41`–`US-42`, Sprint 2 & 5) | FE: `MainAppLayout`, `useCourseLevelStore`, `DashboardView`, `CompanionPet` · BE: `notification.routes/controller/service` | `users` (`target_jlpt_level`, `xp`, `level`, `current_streak`), `daily_study_logs`, `badges`, `user_badges` |
| **4. Từ vựng Swipe Deck & Nhập liệu nhanh** | `FR-12`–`FR-16` · `NFR-01`, `NFR-02`, `NFR-19`–`NFR-21` | `UC-06`, `UC-07` · `EP-03` (`US-11`–`US-16`, Sprint 2) | FE: `VocabHubView`, `useVocabSwipeController` · BE: `learning.routes`, `vocab.controller/service/repository`, `documentParser.service` | `courses`, `lessons`, `vocabulary` (`owner_user_id`), `tags`, `vocabulary_tags`, `user_learning_progress` |
| **5. Thư viện Kanji & Bảng tập viết Canvas** | `FR-17`–`FR-19` · `NFR-01`, `NFR-02`, `NFR-20` | `UC-08` · `EP-04` (`US-17`–`US-18`, Sprint 2) | FE: `KanjiLibraryView`, `useKanjiCanvasController` · BE: `kanji.controller/repository` | `kanji`, `user_learning_progress` |
| **6. Trung tâm Ngữ pháp N5–N1** | `FR-20`–`FR-21` · `NFR-01`, `NFR-20` | `UC-09` · `EP-04` (`US-19`, Sprint 2) | FE: `GrammarHubView` · BE: `grammar.controller/repository` | `grammar_points`, `user_learning_progress` |
| **7. Ôn tập SM-2 SRS & Quick Review** | `FR-22`–`FR-24` · `NFR-01`, `NFR-11`, `NFR-16`, `NFR-19` | `UC-10` · `EP-04` (`US-20`–`US-22`, Sprint 2 & 3) | FE: `SrsReviewView`, `QuickReviewModal`, `useSrsController` · BE: `srs.routes/controller/service/repository` | `srs_reviews`, `user_learning_progress`, `daily_study_logs` |
| **8. Trung tâm Ôn luyện & Thi thử JLPT N5–N1** | `FR-25`–`FR-29` · `NFR-01`, `NFR-10`, `NFR-11`, `NFR-20`, `NFR-21` | `UC-11`–`UC-13` · `EP-05` (`US-23`–`US-29`, Sprint 3) | FE: `JlptExamCenterView`, `useExamController` · BE: `exam.routes/controller/service/repository`, `storage.adapter` (Audio) | `jlpt_exams`, `jlpt_questions`, `exam_attempts`, `exam_attempt_answers` |
| **9. AI Sensei, OCR, Parser & Kaiwa** | `FR-30`–`FR-33` · `NFR-03`, `NFR-06`, `NFR-07`, `NFR-10`, `NFR-21` | `UC-14`, `UC-15` · `EP-06` (`US-30`–`US-34`, Sprint 4) | FE: `AiSenseiView`, `KaiwaPracticeView`, `useAiSenseiController` · BE: `ai.routes`, `kaiwa.routes`, `ai.controller`, `aiOrchestrator.service`, `documentParser.service`, `gemini.client` | `ai_chat_sessions`, `ai_chat_messages`, `kaiwa_scenarios`, `kaiwa_turns`, `user_learning_progress` |
| **10. Kho Tài liệu Học tập thực tế** | `FR-34`–`FR-35` · `NFR-07`, `NFR-11` | `UC-16` · `EP-07` (`US-35`–`US-37`, Sprint 4) | FE: `StudyMaterialsView`, `useMaterialsController` · BE: `material.routes`, `upload.middleware`, `material.controller/service/repository`, `storage.adapter` | `study_materials`, `vocabulary` |
| **11. Cộng đồng, Phản hồi & Gói Premium** | `FR-36`–`FR-37`, `FR-39` · `NFR-05`, `NFR-11` | `UC-17`, `UC-18` · `EP-07`, `EP-08` (`US-38`–`US-40`, Sprint 5) | FE: `CommunityView`, `SubscriptionView` · BE: `community.routes/controller/repository`, `notification.service` | `community_posts`, `community_comments`, `community_post_likes`, `feedback_reports`, `subscription_transactions` |
| **12. Quản trị Admin, Bảo mật, Bảo trì & Nền tảng** | `FR-38`, `FR-40` · `NFR-09`, `NFR-15`–`NFR-18` | `UC-19`, `UC-20` · `EP-09` (`US-43`–`US-48`, Sprint 1 & 6) | FE: `AdminPanelView` · BE: `admin.routes/controller/service`, `auditLog.repository`, `error.middleware` | `users`, `feedback_reports`, `system_audit_logs` *(và quyền CRUD toàn bộ danh mục học liệu/đề thi)* |

---

## 3. Tóm tắt Các Quyết định Kiến trúc & DBMS Trọng tâm

### 3.1. Các Quyết định Kiến trúc Cốt lõi (`ADR-01` – `ADR-05`)

1. **Kiến trúc Fullstack MVC (Modular Monolith) & Tách `src/App.tsx` (`ADR-01`):**
   - Tách tệp đơn khối `src/App.tsx` (8.389 dòng) theo chiến lược **Strangler Fig 5 pha** về vỏ định tuyến & lazy-load (`≤ 150` dòng), tổ chức rõ `src/models/`, `src/controllers/` (Stores, Hooks, Typed API Clients), `src/views/` (13 Pages + Components) và hợp đồng dùng chung `shared/`.
   - Backend tuân thủ chặt luồng một chiều: `Routes → Middlewares (Auth/RBAC/Quota/RateLimit/Upload) → Validators (Zod) → Thin Controllers → Domain Services → Repositories → Integrations/DB`.
2. **Loại bỏ hoàn toàn `load-all` / `sync-all` sang REST API `/api/v1/*` (`ADR-02`):**
   - Thay thế cơ chế đồng bộ toàn cục dễ gây ghi đè, lỗi bind tham số `undefined` và lệch kiểu (`"gold"` vs `"pro"`) bằng hệ thống API tài nguyên có phân trang, lọc `?level=N5..N1`, giao dịch ACID nguyên tử, và bổ sung đầy đủ nhóm `/api/v1/notifications/*` (khắc phục lỗi 404 hiện tại).
3. **Lưu trữ tệp nhị phân tách khỏi `localStorage` & CSDL (`ADR-03`):**
   - Chấm dứt hoàn toàn việc nhúng Base64 `fileDataUrl` vào `localStorage` (~5 MB limit). Sử dụng **Multipart Streaming Upload** kết hợp `IStorageProvider` (**Object Storage S3/R2/MinIO** cho Production và **Local Disk** ngoài webroot cho Dev), CSDL chỉ lưu metadata, `storage_key`, `checksum_sha256` và `extracted_text`.
4. **Bảo mật Xác thực, RBAC & OTP 100% Server-side (`ADR-04`):**
   - Mật khẩu băm `Argon2id` (hoặc `bcrypt` cost ≥ 12), phiên đăng nhập dùng JWT Access Token (15 phút) + Refresh Token xoay vòng trong cookie `HttpOnly; Secure; SameSite=Lax`, OTP 6 số sinh bằng CSPRNG trên server (lưu HMAC-SHA256, TTL 5 phút, atomic consume, tối đa 5 lần sai).
5. **Khuyến nghị Hệ quản trị CSDL (DBMS Selection) & Hạ tầng Dữ liệu (`ADR-05` & Tài liệu `04`):**
   - **Lựa chọn chính thức (Option A — 9.44/10):** **PostgreSQL 16/17** kết hợp **Redis 7.x** (rate-limit, OTP TTL, JWT revocation, cache học liệu) và **Object Storage S3-compatible**. Ưu thế vượt trội nhờ `JSONB + GIN`, `Partial Composite Index` cho truy vấn thẻ SRS đến hạn `(user_id, next_review_date) WHERE is_suspended = FALSE`, và tìm kiếm đa ngôn ngữ Nhật–Việt bằng `pg_trgm + unaccent` (sẵn sàng nâng lên `PGroonga`).
   - **Phương án kế thừa (Option B — 8.19/10):** **MySQL 8.4 LTS** (tận dụng driver `mysql2` hiện hữu và `FULLTEXT ... WITH PARSER ngram`) nếu giai đoạn đầu ưu tiên giữ hạ tầng MySQL sẵn có; tầng `Repositories` đóng gói giúp chuyển đổi an toàn.
   - **Lộ trình triển khai:** 6 Sprint (12 tuần, tổng 265 Story Points), ưu tiên **Sprint 1 (50 SP)** cho Di trú 30 bảng CSDL + Tái cấu trúc Fullstack MVC + Bảo mật Auth/OTP trước khi mở rộng Vocab Swipe Deck (Sprint 2), Trung tâm JLPT đủ 5 dạng bài gồm `★` & Dokkai song ngữ (Sprint 3), AI/Kaiwa/Kho Tài liệu thực (Sprint 4), Cộng đồng & Premium (Sprint 5), và Admin/Golive (Sprint 6).

### 3.2. Các Chuẩn Kỹ thuật Thống nhất Xuyên suốt Toàn Bộ Hồ sơ

Trong quá trình thẩm định chéo, toàn bộ 4 tài liệu đã được căn chỉnh về cùng một chuẩn kỹ thuật duy nhất:

| Hạng mục kỹ thuật | Chuẩn thống nhất toàn hệ thống |
| :--- | :--- |
| **Tên thương hiệu** | **ShiroKoto — Nihongo Academy** *(chỉ nhắc tên cũ khi mô tả hiện trạng As-Is cần loại bỏ)* |
| **Hạng gói thành viên** | `standard` (0đ) · `plus` (79.000đ/tháng) · `pro` (149.000đ/tháng) *(loại bỏ `"gold"`)* |
| **Danh mục 30 bảng CSDL** | Lấy `04-database-design-and-dbms.md` làm nguồn chân lý duy nhất (Single Source of Truth) |
| **Giới hạn tải lên tệp** | Tài liệu PDF/DOCX/XLSX **≤ 25 MB** · Ảnh OCR **≤ 10 MB** · Audio Choukai **≤ 50 MB** |
| **Quy tắc OTP bảo mật** | 6 chữ số CSPRNG phía server · TTL **5 phút** · tối đa **5 lần sai** · cooldown **60 giây** · giới hạn **3 lần/15 phút & 5 lần/giờ/email** |
| **Quy tắc Swipe & SM-2 SRS** | Ngưỡng kéo Swipe **≥ 90px** · Kéo phải **+10 XP** (`mastered`) · Kéo trái đẩy vào SM-2 SRS · Thang đánh giá chất lượng SM-2 **`q ∈ {1, 3, 4, 5}`** (`1: Again`, `3: Hard`, `4: Good`, `5: Easy`), `ease_factor ≥ 1.30` |
| **Hiện trạng API gốc** | `server/routes/apiRoutes.ts` gồm **4 nhóm / 8 endpoints** (`/health`, 3 `/db/*`, `/auth/send-otp`, 3 `/gemini/*`) |

---

## 4. Biên bản Kiểm định Chất lượng (Verification Audit Sign-off Checklist)

### 4.1. Tổng hợp Rà soát & Khắc phục Liên tài liệu (Vòng 1 → Vòng 2)

Trong vòng kiểm định đầu tiên, đội ngũ thẩm định đã phát hiện và yêu cầu 4 tác giả đồng bộ dứt điểm **16 điểm lệch liên tài liệu** (tất cả đều đã được chỉnh sửa và kiểm chứng lại đạt 100% ở vòng 2):

- **`01-requirements-srs.md`:** Sửa thống kê `apiRoutes.ts` sang 4 nhóm / 8 endpoints; đồng bộ 100% tên bảng CSDL tại `BR-08`, `BR-10`, `FR-40`, `NFR-06` và bảng RTM khớp 30 bảng của `04`; thống nhất hạn mức upload 25 MB / 10 MB / 50 MB và hạn mức OTP 3 lần/15 phút & 5 lần/giờ.
- **`02-use-cases-user-stories-backlog.md`:** Đổi tiền tố quy tắc nghiệp vụ cấp UC từ `BR-01..26` sang `UC-BR-01..26` để không trùng `BR-01..10` của SRS; bổ sung 2 mục còn thiếu (*Ưu tiên*, *Tiền điều kiện*) cho `UC-11`; đồng bộ tên bảng (`srs_reviews`, `daily_study_logs`, `subscription_transactions`, `otp_verifications`, `system_audit_logs`), ngưỡng kéo Swipe `90px` và hạn mức upload 25/10/50 MB.
- **`03-architecture-views.md`:** Sửa đếm route `apiRoutes.ts` từ 7 thành 8 route; đồng bộ toàn bộ tên bảng/cột trong 4 Sequence Diagrams (`system_audit_logs`, `otp_verifications`, `user_learning_progress`, `swipe_known_count`/`swipe_unknown_count`, `uploaded_by`, `scaled_score`/`section_scores_json`/`is_passed`), điểm thưởng Swipe `+10 XP`, và hạn mức upload 25/10/50 MB.
- **`04-database-design-and-dbms.md`:** Bổ sung cột `target_jlpt_level` và `must_reset_password` vào `users`; bổ sung `owner_user_id` (+ Partial Index `idx_vocab_owner_level`) vào `vocabulary` cho từ vựng cá nhân học viên tự import; đồng bộ `srs_reviews.last_grade CHECK IN (1, 3, 4, 5)` theo chuẩn SM-2; bổ sung `passage_translation_vi`, `audio_transcript_vi`, `question_metadata_json` vào `jlpt_questions` cho Dokkai song ngữ, Choukai transcript và dạng sắp xếp dấu sao `★`.

### 4.2. Bảng Kiểm duyệt Ký xác nhận (Sign-off Checklist)

| Hạng mục kiểm định | Tiêu chí kiểm tra | Kết quả | Bằng chứng kiểm chứng |
| :--- | :--- | :---: | :--- |
| **1. Đầy đủ phạm vi yêu cầu** | Đủ SRS, Phân tích yêu cầu chi tiết, Use Case & Sơ đồ, User Stories, Product Backlog, System Context, C&C, Module (MVC), Allocation, Thiết kế CSDL & Lựa chọn DBMS bằng tiếng Việt | **ĐẠT** | Toàn bộ 4 tài liệu (`01`–`04`) + tổng quan (`00`) hoàn chỉnh 100% bằng tiếng Việt chuyên sâu. |
| **2. Truy vết FR/NFR ↔ UC/US/BL** | `FR-01`–`FR-40` & `NFR-01`–`NFR-22` khớp mã liên kết tại `UC-01`–`UC-20` & `BL-01`–`BL-48`; tổng SP chính xác | **ĐẠT** | Kiểm toán tự động xác nhận đúng 48 BL = 265 SP (Must 31/189, Should 15/71, Could 2/5; S1 50 + S2 66 + S3 56 + S4 46 + S5 24 + S6 23 = 265 SP). |
| **3. Nhất quán CSDL ↔ MVC ↔ API** | 30 bảng trong `04` khớp tuyệt đối với bảng RTM (`01`), đặc tả UC/US (`02`) và 4 Sequence Diagrams (`03`) | **ĐẠT** | Quét toàn văn 4 tài liệu: **0** tham chiếu tên bảng cũ/lệch (`otp_tokens`, `user_vocab_progress`, `security_audit_logs`, `srs_review_logs`, `subscription_orders`, `study_history` = 0). |
| **4. An toàn cú pháp Mermaid** | Tất cả khối Mermaid dùng loại sơ đồ được hỗ trợ (`flowchart`, `sequenceDiagram`, `erDiagram`), quote nhãn có ngoặc, không chứa HTML tag | **ĐẠT** | Kiểm toán tự động toàn bộ **23/23 sơ đồ Mermaid** (1 ở `00`, 1 ở `01`, 7 ở `02`, 9 ở `03`, 5 ở `04`): **0** lỗi HTML tag, **0** lỗi ngoặc chưa quote. |
| **5. Nhất quán thương hiệu** | Thống nhất **ShiroKoto — Nihongo Academy** xuyên suốt thiết kế mục tiêu; chỉ đề cập tên cũ khi mô tả hiện trạng As-Is cần thay thế | **ĐẠT** | Đã rà soát toàn bộ 4 tài liệu; mọi mẫu email, UI mục tiêu, DDL và cấu hình mới đều mang thương hiệu ShiroKoto. |
| **6. Trung thực với mã nguồn thực tế** | Mọi nhận định về hiện trạng khớp `package.json`, `src/App.tsx` (8.389 dòng), `server/routes/apiRoutes.ts` (8 endpoints), `server/controllers/*.ts`, `database-mysql/schema.sql` (7 bảng) | **ĐẠT** | Đối chiếu trực tiếp với từng tệp thực tế trong kho mã nguồn dự án. |
| **7. Bảo toàn mã nguồn hiện tại** | Không chỉnh sửa mã nguồn ứng dụng (`src/`, `server/`) hay `database-mysql/schema.sql` trong giai đoạn thiết kế kiến trúc | **ĐẠT** | Kiểm tra dấu thời gian tệp xác nhận không có bất kỳ tệp nào ngoài `docs/architecture/` bị thay đổi. |

---

> **Khuyến nghị bước tiếp theo cho Chủ dự án:**  
> Sau khi xem xét và phê duyệt bộ hồ sơ thiết kế `00`–`04` (đặc biệt xác nhận lựa chọn **Phương án A: PostgreSQL 16/17** hay **Phương án B: MySQL 8.4 LTS** ở [04-database-design-and-dbms.md](./04-database-design-and-dbms.md)), đội ngũ kỹ thuật có thể bắt đầu ngay **Sprint 1 (Release 0.9)** để khởi tạo lược đồ CSDL mới, tái cấu trúc Fullstack MVC và triển khai luồng Auth/OTP bảo mật phía server.
