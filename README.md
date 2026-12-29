# SourceVibe

Fullstack task management application scaffold.

## 📁 Phân tích cấu trúc dự án

SourceVibe là một ứng dụng quản lý công việc (Task Management) fullstack bao gồm:
- **`backend/`**: Node.js + Express + TypeScript + Sequelize ORM (MySQL). Kiến trúc chuẩn theo Repository, Service, Factory, Middleware và Singleton patterns. Cung cấp API đầy đủ và tài liệu Swagger tại `/api/docs`.
- **`backend-laravel/`**: Backend tương đương viết bằng PHP Laravel 12 (môn PFL), tuân thủ đúng API contract để chạy chung với frontend.
- **`backend-php/`**: Backend tương đương viết bằng PHP thuần + MySQL PDO (môn PSQL), tuân thủ đúng API contract.
- **`frontend/`**: Giao diện ứng dụng viết bằng Angular 17, Angular Material, Tailwind CSS, hỗ trợ Authentication (JWT), Route Guards, Interceptors và Responsive UI.
- **`portable/`**: Bộ công cụ chạy độc lập/portable kèm script batch cho các hệ thống offline.

---

## 🛠️ Hướng dẫn cài đặt và khởi chạy chi tiết

### 1. Khởi động Database (MySQL)
- Đảm bảo MySQL Server (hoặc XAMPP MySQL) đã khởi động trên máy (ví dụ cổng mặc định `3306`).
- Tạo database tên `sourcevibe`:
  ```sql
  CREATE DATABASE IF NOT EXISTS sourcevibe;
  ```
- Kiểm tra file `.env` trong thư mục `backend/` đã cấu hình đúng thông tin kết nối (ví dụ: `DB_USER=root`, `DB_PASSWORD=root` hoặc `''`, `DB_PORT=3306`).

---

### 2. Cách bật từng Backend

#### Lựa chọn A: Backend Node.js + Express (Mặc định chính)
1. Di chuyển vào thư mục backend:
   ```bash
   cd backend
   ```
2. Cài đặt các gói phụ thuộc (nếu chưa cài):
   ```bash
   npm install
   ```
3. Cấu hình file `.env` (copy từ `.env.example` nếu chưa có):
   ```env
   PORT=4000
   NODE_ENV=development
   JWT_SECRET=SuperSecretKey123
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=root
   DB_NAME=sourcevibe
   DB_PORT=3306
   ```
4. Khởi động server ở chế độ phát triển:
   ```bash
   npm run dev
   ```
   *(Server sẽ chạy tại `http://localhost:4000`, tự động tạo các bảng và dữ liệu vai trò/admin mặc định).*

---

#### Lựa chọn B: Backend Laravel 12 (`backend-laravel/`)
1. Di chuyển vào thư mục:
   ```bash
   cd backend-laravel
   ```
2. Cài đặt dependencies bằng Composer:
   ```bash
   composer install
   ```
3. Cấu hình file `.env` và sinh khóa ứng dụng:
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```
4. Chạy migration và seeder (tương thích với database `sourcevibe` chung):
   ```bash
   php artisan migrate --seed
   ```
5. Khởi động server ở cổng `4000`:
   ```bash
   php artisan serve --host=0.0.0.0 --port=4000
   ```

---

#### Lựa chọn C: Backend PHP Thuần (`backend-php/`)
1. Di chuyển vào thư mục:
   ```bash
   cd backend-php
   ```
2. Cấu hình file `.env` từ `.env.example`:
   ```bash
   cp .env.example .env
   ```
3. Khởi động server PHP built-in ở cổng `4000`:
   ```bash
   php -S 0.0.0.0:4000 -t public router.php
   ```

---

### 3. Cách bật Frontend (Angular 17)
1. Mở terminal mới và di chuyển vào thư mục `frontend`:
   ```bash
   cd frontend
   ```
2. Cài đặt các gói phụ thuộc:
   ```bash
   npm install
   ```
3. Khởi động ứng dụng Angular:
   ```bash
   npm start
   ```
4. Mở trình duyệt và truy cập: `http://localhost:4200`

---

## 🔑 Tài khoản đăng nhập hệ thống (Quyền cao nhất)
Bạn có thể sử dụng các tài khoản sau để truy cập với quyền **Admin** (đã được tạo tự động bởi Seeder khi khởi chạy backend):

| Vai trò | Email | Mật khẩu |
| :--- | :--- | :--- |
| **Administrator** | `admin@sourcevibe.com` | `Admin@123` |
| **Manager** | `manager@sourcevibe.com` | `Manager@123` |

---

## 🐳 Chạy toàn bộ hệ thống bằng Docker
Nếu máy đã cài Docker & Docker Compose:
```bash
docker-compose up --build
```

## 4. Quản lý Backend (Tắt/Bật nhanh)
Vì các Backend dùng chung cổng `4000`, hãy dùng bộ lệnh sau để chuyển đổi:

### Kiểm tra và tắt Backend đang chạy (Windows CMD)
```cmd
:: Kiểm tra xem có tiến trình nào đang chiếm cổng 4000 không
netstat -ano | findstr :4000

:: Nếu có, hãy tắt tiến trình đó (thay PID bằng số lấy được từ lệnh trên)
taskkill /PID <PID> /F
```

### Chạy Backend cụ thể
Sau khi đã chắc chắn cổng 4000 trống, hãy chạy một trong các lệnh sau:

* **Node.js**: `cd backend && npm run dev`
* **Laravel**: `cd backend-laravel && php artisan serve --port=4000`
* **PHP Thuần**: `cd backend-php && C:\xampp\php\php.exe -S 0.0.0.0:4000 -t public router.php`

### Script Batch chuyển đổi nhanh (Copy & Paste vào CMD)
Để chuyển đổi Backend, bạn chỉ cần copy đoạn script này, dán vào CMD và nhấn Enter:

```cmd
:: Tắt tiến trình đang chiếm cổng 4000
for /f "tokens=5" %a in ('netstat -aon ^| findstr :4000') do taskkill /PID %a /F
```

### Lệnh tắt toàn bộ hệ thống (dọn dẹp nhanh)
Khi muốn tắt hết các backend đang chạy:

```cmd
:: Tắt toàn bộ tiến trình php hoặc node (backend) đang chạy
taskkill /F /IM php.exe /T
taskkill /F /IM node.exe /T
```

---

### 3. Cách bật Frontend (Angular 17)
1. Mở terminal mới và di chuyển vào thư mục `frontend`:
   ```cmd
   cd /d D:\CodeApp\SourceVibe\frontend
   ```
2. Cài đặt các gói phụ thuộc (chỉ làm lần đầu):
   ```cmd
   npm install
   ```
3. Khởi động ứng dụng Angular:
   ```cmd
   npm start
   ```
4. Mở trình duyệt và truy cập: `http://localhost:4200`



