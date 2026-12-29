# SourceVibe — Backend PHP thuần + MySQL: Cài đặt môi trường & lệnh kiểm tra

Tài liệu cài đặt + bảng lệnh kiểm tra cho backend **PHP thuần (không framework) +
MySQL (PDO)** — môn PSQL. Các backend khác: `../backend/SETUP.md` (Node),
`../backend-laravel/SETUP.md` (Laravel).

> ⚠️ Cả 3 backend đều chạy ở **port 4000** — mỗi thời điểm chỉ chạy MỘT
> rồi mới chạy frontend.

---

## 1. Phần mềm cần thiết

| Phần mềm | Phiên bản | Ghi chú | Kiểm tra |
|---|---|---|---|
| PHP | **8.0+** (Docker: 8.2.34) | Runtime | `php -v` |
| MySQL | **8.0+** (hoặc MariaDB 10.4+) | CSDL `sourcevibe` dùng chung cả 3 backend | `mysql --version` |
| Docker Desktop | bất kỳ | Cách chạy A — không cần cài PHP/MySQL riêng | `docker --version` |
| Composer | **KHÔNG cần** | Project dùng 0 package bên ngoài (mục 2) | — |

### PHP extensions bắt buộc

| Extension | Dùng cho | Có sẵn? |
|---|---|---|
| `pdo_mysql` | Kết nối MySQL (PDO) | **Ảnh Docker `php:8.2-cli` KHÔNG có sẵn** — Dockerfile đã `docker-php-ext-install pdo_mysql`; XAMPP/PHP Windows thường có sẵn |
| `hash` | `hash_hmac('sha256', ...)` — JWT HS256 | Built-in, luôn bật |
| `json` | Encode/decode JSON | Built-in, luôn bật |

`password_hash`/`password_verify` (bcrypt) là hàm built-in của PHP, không cần
extension. Kiểm tra:

```bash
php -m
# Kết quả đúng phải có: pdo_mysql (và hash, json)
```

---

## 2. Các lib / package cần thiết

**Không có.** Đây là điểm khác biệt với 2 backend kia:

- KHÔNG dùng Composer, KHÔNG có `composer.json`/`vendor/`
- Router, JWT (HS256 bằng `hash_hmac`), bcrypt (`password_hash`), CORS,
  validation... đều **tự viết** bằng PHP thuần trong `src/` (tham khảo
  `src/Router.php`, `src/Jwt.php`, `src/Password.php`)
- Chỉ cần **PHP + extension `pdo_mysql` + MySQL**

→ Cài đặt rất nhẹ: không bước nào tải package.

---

## 3. Biến môi trường (file `.env` trong `backend-php/`)

| Biến | Mặc định (`.env.example`) | Ý nghĩa |
|---|---|---|
| `DB_HOST` | `127.0.0.1` | Host MySQL — **trong Docker compose phải là `db`** (compose đã inject sẵn) |
| `DB_PORT` | `3306` | Port MySQL |
| `DB_NAME` | `sourcevibe` | Tên database (dùng chung với 2 backend kia) |
| `DB_USER` | `root` | User MySQL |
| `DB_PASSWORD` | *(trống)* | Password MySQL (Docker compose: `password`) |
| `JWT_SECRET` | `SuperSecretKey123` | **Giữ nguyên** để token dùng chung với 2 backend kia |

> **Ưu tiên:** biến môi trường thật (do Docker/CI inject) thắng file `.env`
> (`Config::get()` đọc `getenv()` trước).

---

## 4. Cài đặt

### Cách A — Docker (khuyến nghị)

Chạy từ **gốc project** (`SourceVibe-main/SourceVibe-main/` — nơi có
`docker-compose.yml`):

```bash
docker compose up backend-php db --build
```

Image `php:8.2-cli` + `docker-php-ext-install pdo_mysql`; entrypoint chờ MySQL
rồi chạy `php -S 0.0.0.0:4000 -t public router.php`. Kết quả mong đợi:

```
Waiting for MySQL at db:3306 ...
MySQL is up.
[Wed Oct ... ] PHP 8.2.34 Development Server (http://0.0.0.0:4000) started
```

> **Mạng công ty (không có internet trực tiếp):** proxy `10.26.2.55:8080` đã
> được cấu hình trong Docker Desktop (`%USERPROFILE%\.docker\settings-store.json`).
> Nếu build lần đầu trên máy khác: cấu hình proxy tương tự, và pull trước
> `php:8.2-cli` qua daemon (`docker pull php:8.2-cli`) vì BuildKit không theo
> proxy daemon.

### Cách B — Native (cài PHP trực tiếp trên Windows)

**Bước 1.** Cài PHP 8.x — 2 lựa chọn:
- **XAMPP** (dễ nhất): có sẵn PHP 8 + MySQL, chỉ cần bật Apache/MySQL trong
  control panel và kiểm tra `extension=pdo_mysql` trong `php.ini` (XAMPP bật sẵn)
- **PHP riêng**: tải [windows.php.net/download](https://windows.php.net/download/)
  bản **VC15 x64 No Zip** → giải nén (vd `C:\php`) → thêm vào PATH → sửa
  `php.ini`: bỏ `;` ở đầu `extension=pdo_mysql`

Kiểm tra: `php -v` (≥ 8.0) và `php -m` (có `pdo_mysql`).

**Bước 2.** MySQL 8.0+ (kèm XAMPP hoặc MySQL Installer), tạo database:

```sql
CREATE DATABASE sourcevibe CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

**Bước 3.** Cấu hình backend (trong thư mục `backend-php/`):

```bash
copy .env.example .env     # Windows (Linux/macOS: cp .env.example .env)
# sửa .env: DB_HOST / DB_PORT / DB_USER / DB_PASSWORD cho đúng MySQL của bạn
```

> Không cần bước "tạo bảng": backend **tự tạo 7 bảng + seed 4 vai trò**
> (idempotent — `CREATE TABLE IF NOT EXISTS`) ngay lần request đầu tiên.

**Bước 4.** Khởi động (port 4000 như backend Node):

```bash
php -S 0.0.0.0:4000 -t public router.php
```

Hoặc Apache/XAMPP: trỏ document root vào thư mục `public/` (đã có `.htaccess`).

**Bước 5.** Chạy frontend: `cd ..\frontend && npm install && npm start`
→ `http://localhost:4200`.

---

## 5. Bảng lệnh kiểm tra môi trường

Mọi lệnh đã được chạy thử (13/10/2026) — kết quả mong đợi ghi kèm.

### 5.1. Phần mềm (máy host)

| Lệnh | Kết quả mong đợi |
|---|---|
| `php -v` | `PHP 8.x.x` |
| `php -m` | có `pdo_mysql` |
| `mysql --version` | `mysql  Ver 8.0.x` (không có client thì bỏ qua) |
| `docker --version` | `Docker version 2x.x.x` (chỉ Cách A) |

### 5.2. Lint code PHP (tìm lỗi cú pháp — làm quen lệnh `php -l`)

```bash
# Lint 1 file:
php -l public\index.php
# → No syntax errors detected in public\index.php

# Lint toàn bộ src (Windows — PowerShell):
Get-ChildItem -Recurse -Filter *.php src,public | ForEach-Object { php -l $_.FullName } | Select-String -NotMatch "No syntax errors"
# → không in dòng nào = tất cả file sạch lỗi
```

### 5.3. Database

```bash
# DB trong Docker:
docker compose exec -T db mysql -uroot -ppassword sourcevibe -e "SHOW TABLES; SELECT id,name FROM roles;"
```

Kết quả mong đợi: 7 bảng (`roles, users, projects, tasks, comments,
notifications, files`) + 4 roles (`1 admin, 2 manager, 3 client, 4 developer`).

> LƯU Ý cột là **camelCase** (`roleId`, `ownerId`, `createdAt`...) — khớp chuẩn
> backend Node (Sequelize). Cột `read` (notifications) là **từ khoá MySQL** —
> code đã bọc backtick, nếu tự viết SQL nhớ làm tương tự.

### 5.4. API (server chạy ở `http://localhost:4000`)

```bash
# 1) Không token → phải bị chặn
curl http://localhost:4000/api/projects
# → 401 {"success":false,"message":"Unauthenticated"}

# 2) Đăng nhập (admin do seeder Laravel tạo — backend PHP verify bcrypt bình thường)
curl -X POST http://localhost:4000/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"admin@sourcevibe.com\",\"password\":\"Admin@123\"}"
# → 200 {"success":true,"data":{"token":"eyJ...",...}}

# 3) Gọi API có auth
curl http://localhost:4000/api/auth/me -H "Authorization: Bearer <token>"
# → 200 {"success":true,"data":{"id":...,"email":"admin@sourcevibe.com","role":"admin",...}}

# 4) Dashboard (chỉ admin/manager)
curl http://localhost:4000/api/dashboard/stats -H "Authorization: Bearer <token>"
# → 200 {"success":true,"data":{"users":...,"projects":...,...}}

# 5) Đăng ký user mới (mới đăng ký là vai trò client — roleId 3)
curl -X POST http://localhost:4000/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"Dev 1\",\"email\":\"dev1@sv.com\",\"password\":\"123456\"}"
# → 201 {"success":true,...}
```

> Khác với backend Node: backend PHP **không có** Swagger UI (không có
> `/api/docs`). Muốn xem API: đọc `src/routes.php` (20 endpoints) hoặc
> `../backend/swagger.yaml`.

### 5.5. Frontend end-to-end

1. `cd ..\frontend && npm install && npm start`
2. Mở `http://localhost:4200`, đăng nhập
3. Dashboard hiện thống kê = pipeline frontend → API → DB hoạt động.

---

## 6. Xử lý sự cố nhanh

| Triệu chứng | Nguyên nhân | Cách xử lý |
|---|---|---|
| `SQLSTATE[HY000] ... could not find driver` | PHP thiếu extension `pdo_mysql` | Bật `extension=pdo_mysql` trong `php.ini`; Docker: Dockerfile đã cài sẵn |
| `500` body rỗng khi khởi động | Lỗi boot bị nuốt (error logging) | Xem log PHP; lỗi thường gặp đã sửa trong code: thứ tự autoloader ở `bootstrap.php`, backtick cột `read` |
| `SQL syntax error near 'read TINYINT(1)'` (chỉ khi tự viết SQL) | `read` là từ khoá MySQL | Bọc backtick: `` `read` `` |
| `EADDRINUSE` / port 4000 bị chiếm | Backend khác đang chạy | `docker compose stop` backend kia (hoặc kill `php -S`) |
| Login sai với user tạo bằng backend **Node** | Node hash bằng **scrypt**, PHP bằng **bcrypt** — không verify chéo | Reset mật khẩu qua forgot → reset (chạy được cả 2 phía) hoặc tạo lại user |
| Build Docker lỗi DNS (mạng công ty) | BuildKit không theo proxy daemon | Xem mục 4 Cách A (cấu hình proxy Docker Desktop + pull trước `php:8.2-cli`) |
| `422` khi tạo task | Thiếu `dueDate` (bắt buộc, ISO 8601) | Đọc trường `errors` trong response |
