-- CHÚ Ý: Đây là kịch bản khởi tạo cơ sở dữ liệu MySQL (DDL Schema) dành cho dự án Nihongo Master của bạn.
-- Thông tin kết nối của bạn:
--   DB_CONNECTION=mysql
--   DB_HOST=127.0.0.1
--   DB_PORT=3306
--   DB_DATABASE=nihongo_master_db
--   DB_USERNAME=root
--   DB_PASSWORD=YOUR_DB_PASSWORD

-- 1. Tạo cơ sở dữ liệu nếu chưa tồn tại
CREATE DATABASE IF NOT EXISTS nihongo_master_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE nihongo_master_db;

-- 2. Bảng quản lý Người dùng (users)
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(36) NOT NULL PRIMARY KEY, -- Sử dụng định dạng UUID v4 (36 ký tự)
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  display_name VARCHAR(100) NOT NULL,
  avatar_url TEXT DEFAULT NULL,
  xp INT DEFAULT 0,
  level INT DEFAULT 1,
  streak INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Bảng Từ vựng (vocabulary)
CREATE TABLE IF NOT EXISTS vocabulary (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  word VARCHAR(100) NOT NULL,
  hiragana VARCHAR(100) NOT NULL,
  meaning_vi TEXT NOT NULL,
  meaning_en TEXT NOT NULL,
  jlpt_level VARCHAR(5) NOT NULL,
  example_sentence TEXT NOT NULL,
  example_sentence_vi TEXT NOT NULL,
  tags JSON DEFAULT NULL,                      -- Lưu mảng string dưới dạng JSON trong MySQL
  synonyms JSON DEFAULT NULL,                  -- Đồng nghĩa
  antonyms JSON DEFAULT NULL,                  -- Trái nghĩa
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Bảng Chữ Hán (kanji)
CREATE TABLE IF NOT EXISTS kanji (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  kanji CHAR(5) NOT NULL UNIQUE,
  onyomi JSON DEFAULT NULL,                    -- Đọc âm On dưới dạng mảng JSON
  kunyomi JSON DEFAULT NULL,                   -- Đọc âm Kun dưới dạng mảng JSON
  meaning_vi TEXT NOT NULL,
  meaning_en TEXT NOT NULL,
  stroke_count INT NOT NULL,
  jlpt_level VARCHAR(5) NOT NULL,
  radicals VARCHAR(50) DEFAULT NULL,           -- Bộ thủ chữ Hán
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Bảng Ngữ pháp (grammar)
CREATE TABLE IF NOT EXISTS grammar (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  grammar_pattern VARCHAR(100) NOT NULL,
  `usage` TEXT NOT NULL,
  explanation TEXT NOT NULL,
  jlpt_level VARCHAR(5) NOT NULL,
  examples JSON NOT NULL,                      -- Chứa danh sách các câu ví dụ dưới dạng mảng JSON
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Bảng Quản lý ôn tập Lặp lại ngắt quãng (srs_reviews)
CREATE TABLE IF NOT EXISTS srs_reviews (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  item_type VARCHAR(20) NOT NULL,              -- 'vocab' hoặc 'kanji'
  item_id VARCHAR(36) NOT NULL,
  `interval` INT DEFAULT 1,                     -- Khoảng thời gian lặp (ngày)
  repetition INT DEFAULT 0,                    -- Số lần lặp lại liên tiếp thành công
  efactor DECIMAL(5,2) DEFAULT 2.50,            -- Hệ số dễ/khó (Easiness Factor)
  next_review_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP, -- Ngày ôn tập tiếp theo
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_user_item (user_id, item_type, item_id),
  CONSTRAINT fk_srs_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Bảng kết quả kỳ thi thử JLPT (exam_results)
CREATE TABLE IF NOT EXISTS exam_results (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  exam_title VARCHAR(150) NOT NULL,
  jlpt_level VARCHAR(5) NOT NULL,
  score INT NOT NULL,
  total_questions INT NOT NULL,
  time_spent_seconds INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_exam_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Bảng Tài liệu Học tập người dùng tải lên (study_materials)
CREATE TABLE IF NOT EXISTS study_materials (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  filename VARCHAR(255) NOT NULL,
  file_type VARCHAR(50) NOT NULL,              -- 'xlsx', 'docx', 'pdf', etc.
  extracted_text LONGTEXT DEFAULT NULL,        -- Nội dung chữ được AI / Tool trích xuất từ file
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_material_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
