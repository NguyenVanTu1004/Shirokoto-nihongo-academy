# Hướng dẫn Kết nối & Tạo Cơ sở Dữ liệu MySQL cho Dự án Nihongo Master

Tài liệu này hướng dẫn chi tiết các bước thiết lập cơ sở dữ liệu (CSDL) **MySQL** trên máy tính cá nhân (Localhost) của bạn hoặc trên máy chủ thật, chạy các câu lệnh SQL tự khởi tạo bảng và thực hiện đồng bộ lưu trữ thông tin thực từ giao diện người học (SRS, tài liệu tải lên, chép từ vựng...).

---

## 1. Thông số Cấu hình MySQL của Bạn
- **Hệ quản trị CSDL**: MySQL
- **Địa chỉ Máy chủ (DB_HOST)**: `127.0.0.1` (localhost)
- **Cổng kết nối (DB_PORT)**: `3306`
- **Tên cơ sở dữ liệu (DB_DATABASE)**: `nihongo_master_db`
- **Tài khoản (DB_USERNAME)**: `root`
- **Mật khẩu (DB_PASSWORD)**: `YOUR_DB_PASSWORD`

---

## 2. Các Bước Tạo CSDL và Bảng biểu (Database & Schema Creation)

### Bước 1: Mở công cụ quản lý cơ sở dữ liệu
Bạn có thể sử dụng các công cụ giao diện trực quan phổ biến như:
- **DBeaver** (Khuyên dùng - miễn phí, nhẹ)
- **MySQL Workbench**
- **Navicat**
- Hoặc thông qua cửa sổ dòng lệnh Terminal/CMD.

### Bước 2: Thiết lập cơ sỡ dữ liệu và tạo bảng biểu bằng SQL
Nếu sử dụng dòng lệnh CMD/Terminal, hãy đăng nhập vào MySQL:
```bash
mysql -u root -p
```
*(Nhập mật khẩu MySQL của bạn khi được yêu cầu)*

Sau đó sao chép toàn bộ nội dung trong tệp thư mục `/database-mysql/schema.sql` dán vào cửa sổ SQL Client và chạy. Kịch bản SQL này sẽ tự động:
1. Tạo CSDL `nihongo_master_db`.
2. Tạo bảng người dùng (`users`).
3. Tạo bảng học tập chữ cứng (`vocabulary`), chữ Hán (`kanji`), ngữ pháp (`grammar`).
4. Thiết lập khóa ngoại và chỉ mục cho cấu trúc ôn tập giãn cách (`srs_reviews`).
5. Tạo các bảng ghi thành tích, kỳ thi (`exam_results`) và quản lý tài liệu trích xuất (`study_materials`).

---

## 3. Cách Kết Nối Cơ Sở Dữ Liệu Thật Với Backend Node.js / Express

Để các tính năng trong ứng dụng (như Tải lên tài liệu hoặc Lưu lịch sử thẻ nhớ SRS) giao tiếp với CSDL thật, chúng ta tuân thủ mô hình **Full-Stack (Client -> Server -> Database)** để bảo vệ an toàn cho thông tin mật khẩu MySQL của bạn.

### Bước 1: Khởi tạo biến môi trường trong tệp `.env` ở máy chủ
Tạo hoặc bổ sung vào tệp `.env` ở thư mục gốc của server các thông số sau:
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=nihongo_master_db
DB_USERNAME=root
DB_PASSWORD=YOUR_DB_PASSWORD

# Bạn cần thêm khóa API của Google Gemini để sử dụng sinh trợ lý học tập AI
GEMINI_API_KEY=your_gemini_api_key_here
```

### Bước 2: Cài đặt thư viện kết nối MySQL trong Node.js
Chạy câu lệnh sau tại thư mục chứa dự án Back-end để cài đặt Driver kết nối:
```bash
npm install mysql2 dotenv
```

### Bước 3: Tạo Module kết nối CSDL (tham khảo tệp mẫu `db-connection.ts`)
Tệp kết nối sẽ tạo một **Connection Pool** để tái sử dụng các kết nối cũ, tăng tốc độ truy vấn đáng kể:
```typescript
import mysql from 'mysql2/promise';

export const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  database: process.env.DB_DATABASE || 'nihongo_master_db',
  user: process.env.DB_USERNAME || 'root',
  password: process.env.DB_PASSWORD || '',
  waitForConnections: true,
  connectionLimit: 15,
  queueLimit: 0
});
```

---

## 4. Viết các API lưu dữ liệu Học tập Thật (Ví dụ Minh Họa)

Khi người dùng upload tài liệu hoặc tạo thẻ bài học mới, React (giao diện Front-end) sẽ gọi API `POST /api/...`. Dưới đây là cách lập trình API để lưu các thông tin đó vào MySQL của bạn:

### Ví dụ 1: Lưu tài liệu trích xuất học tập (Materials) vào Database
Trong file định nghĩa các tuyến đường API / Controller, bạn bổ sung tuyến đường xử lý lưu trữ tài liệu:

```typescript
import { Request, Response } from 'express';
import { pool } from './db-connection'; // Link tới file kết nối pool vừa tạo
import { v4 as uuidv4 } from 'uuid';      // Sử dụng uuid để sinh định danh duy nhất

export const saveDocumentContent = async (req: Request, res: Response) => {
  const { userId, filename, fileType, extractedText } = req.body;
  const id = uuidv4(); // Sinh ID ngẫu nhiên N-1

  try {
    const query = `
      INSERT INTO study_materials (id, user_id, filename, file_type, extracted_text)
      VALUES (?, ?, ?, ?, ?)
    `;
    
    await pool.execute(query, [id, userId, filename, fileType, extractedText]);
    
    return res.status(201).json({
      success: true,
      message: "Tài liệu học tập đã được lưu trữ thành công vào MySQL!",
      materialId: id
    });
  } catch (error: any) {
    console.error("Lỗi lưu trữ CSDL:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
};
```

### Ví dụ 2: Lưu kết quả Ôn tập Lặp lại Ngắt quãng (SRS Evaluation)
Khi học viên bấm chọn mức nhớ bài học: **Again (1)**, **Hard (2)**, **Good (3)**, **Easy (4)**, bạn gửi cập nhật xuống MySQL để tính toán lịch ôn tập tiếp theo:

```typescript
export const updateSRSRecall = async (req: Request, res: Response) => {
  const { userId, itemType, itemId, score } = req.body;
  // điểm đánh giá: 1 = Again, 2 = Hard, 3 = Good, 4 = Easy
  
  // Áp dụng thuật toán Spaced Repetition (Ví dụ SM-2 phổ biến)
  // Tính toán interval, repetition, efactor mới...
  const nextInterval = score === 1 ? 1 : score === 2 ? 2 : score === 3 ? 6 : 12;
  const nextEfactor = 1.3 + (score * 0.3); // Điều hướng mức độ dễ
  const nextReviewDate = new Date();
  nextReviewDate.setDate(nextReviewDate.getDate() + nextInterval);

  try {
    const query = `
      INSERT INTO srs_reviews (id, user_id, item_type, item_id, \`interval\`, repetition, efactor, next_review_date)
      VALUES (UUID(), ?, ?, ?, ?, 1, ?, ?)
      ON DUPLICATE KEY UPDATE
        \`interval\` = VALUES(\`interval\`),
        repetition = repetition + 1,
        efactor = VALUES(efactor),
        next_review_date = VALUES(next_review_date);
    `;

    await pool.execute(query, [
      userId,
      itemType,
      itemId,
      nextInterval,
      nextEfactor,
      nextReviewDate
    ]);

    res.json({
      success: true,
      message: "Thông số ghi nhớ đã đồng bộ tới MySQL!",
      nextReviewDate: nextReviewDate.toISOString()
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
};
```

---

## 5. Đồng Bộ Hóa Dữ Liệu Từ Giao Diện Học Tập (React Frontend)

Tại giao diện React Front-end, bạn kết nối với CSDL bằng cách thực hiện các hàm `async/await fetch`:

```javascript
// Hàm gửi kết quả ôn tập SRS xuống CSDL sau khi học sinh click hoặc bấm phím tắt (1-4)
async function sendSRSProgressToDatabase(userId, itemType, itemId, score) {
  try {
    const response = await fetch('/api/srs/review', {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, itemType, itemId, score })
    });
    const result = await response.json();
    if (result.success) {
      console.log("Đã đồng bộ lên cơ sỡ dữ liệu thực:", result.message);
    }
  } catch (error) {
    console.error("Không thể kết nối Server để lưu dữ liệu:", error);
  }
}
```

Chúc bạn phát triển ứng dụng Nihongo Master thành công rực rỡ! Toàn bộ file Schema SQL và file cấu hình mẫu đã được lưu sẵn trong thư mục ứng dụng `/database-mysql` để bạn sử dụng ngay khi export dự án.
