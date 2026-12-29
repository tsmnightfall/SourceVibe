# SourceVibe — Backend Laravel (môn PFL)

Backend thứ 3 của SourceVibe, viết bằng **PHP + framework Laravel 12**,
triển khai **đúng API contract** như backend Node (`../backend`) để frontend Angular
(`../frontend`) dùng được mà **không cần sửa 1 dòng code nào**.

> 📘 **Phần mềm/lib cần thiết + hướng dẫn cài đặt + bảng lệnh kiểm tra**
> môi trường: xem **[`SETUP.md`](./SETUP.md)**.

## Tính năng

- 20 endpoints REST đầy đủ: auth (login, register, forgot/verify/reset password,
  change-password, me), projects, tasks, comments, dashboard, admin (users/roles), uploads
- **Eloquent ORM** + **migration** + **seeder** chuẩn Laravel
- JWT **HS256** (tự viết `app/Services/JwtService.php` bằng `hash_hmac`) —
  cùng secret, cùng payload (`{id, role, roleId}`, hạn 8h) với backend Node
  → token đăng nhập chéo được giữa các backend
- Middleware chuẩn Laravel: `jwt.auth` (verify Bearer token), `role:admin,manager`
  (phân quyền), `CorsMiddleware` (CORS cho frontend)
- Phân quyền đúng logic backend Node:
  - admin, manager: toàn quyền CRUD project/task
  - developer: chỉ xem task được giao, chỉ sửa status task của mình
  - client: chỉ xem
  - phân công task phải đúng tầng bậc (`currentRoleId < assigneeRoleId`)

## Chạy bằng Docker (khuyến nghị — không cần cài PHP)

Chạy từ **gốc project** (`SourceVibe-main/` — nơi có `docker-compose.yml`):

```bash
docker compose up backend-laravel db --build
```

Tự động: build image (Composer cài dependencies Laravel) → chờ MySQL → viết `.env`
từ biến môi trường → `key:generate` + `migrate` + `seed` → server chạy ở **port 4000**.
Tắt bằng `Ctrl+C` (hoặc `docker compose stop backend-laravel`).

> ⚠️ Port 4000 dùng chung cho cả 3 backend — mỗi thời điểm chỉ chạy **MỘT**:
> Node: `docker compose up backend db` · PHP thuần: `docker compose up backend-php db` ·
> Laravel: lệnh trên.

> **Mạng công ty (không có internet trực tiếp):** máy này đã cấu hình proxy
> `10.26.2.55:8080` trong Docker Desktop (`%USERPROFILE%\.docker\settings-store.json`)
> và trong `build.args` của `docker-compose.yml` (3 dòng `HTTP_PROXY/HTTPS_PROXY/NO_PROXY`,
> chỉ có tác dụng khi build image). Máy khác có internet trực tiếp: không cần làm gì thêm.

## Yêu cầu (chỉ khi chạy native, không dùng Docker)

- **PHP 8.2+** với extension: `pdo_mysql`, `mbstring`, `openssl`, `tokenizer`, `xml`
  (Windows: tải PHP from windows.php.net, bật trong `php.ini`)
- **Composer** (getcomposer.org)
- **MySQL 8.0+** — dùng chung database `sourcevibe` với backend Node

## Cách chạy

### 1. Cài dependencies

```bash
cd backend-laravel
composer install
```

### 2. Cấu hình

```bash
# Windows
copy .env.example .env
# Linux/macOS
cp .env.example .env
```

- Chỉnh `DB_HOST/DB_PORT/DB_DATABASE/DB_USERNAME/DB_PASSWORD` theo MySQL của bạn
- `JWT_SECRET` giữ nguyên `SuperSecretKey123` (để dùng chung token với backend Node)
- Sinh app key:

```bash
php artisan key:generate
```

### 3. Migration + seed

```bash
php artisan migrate --seed
```

> **An toàn với DB dùng chung:** mọi migration đều có guard `Schema::hasTable()`,
> seeder dùng `firstOrCreate` — nếu backend Node đã tạo sẵn bảng thì migration
> bỏ qua, seeder chỉ bổ sung vai trò/user admin còn thiếu.
> (User admin chỉ được tạo khi DB **chưa có** user roleId=1 nào.)

Seeder tạo sẵn 4 vai trò (id khớp Node: 1=admin, 2=manager, 3=client, 4=developer)
và **user admin mặc định** nếu chưa có:

| Email | Mật khẩu |
|---|---|
| `admin@sourcevibe.com` | `Admin@123` |

### 4. Khởi động (port 4000 như backend Node)

```bash
php artisan serve --host=0.0.0.0 --port=4000
```

> ⚠️ Cả 3 backend (Node, Laravel, PHP thuần) đều chạy ở **port 4000** —
> mỗi thời điểm chỉ chạy MỘT backend rồi mới chạy frontend.

### 5. Chạy frontend

```bash
cd ../frontend
npm install
npm start
```

Truy cập `http://localhost:4200` và đăng nhập.

## Kiểm thử nhanh

```bash
# Đăng nhập admin mặc định
curl -X POST http://localhost:4000/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"admin@sourcevibe.com\",\"password\":\"Admin@123\"}"

# Tạo project (dùng token từ bước trên)
curl -X POST http://localhost:4000/api/projects ^
  -H "Content-Type: application/json" -H "Authorization: Bearer <token>" ^
  -d "{\"name\":\"Website công ty\"}"
```

## Cấu trúc thư mục (khác với skeleton Laravel chuẩn: bỏ tests, giữ tối giản)

```
backend-laravel/
├── app/
│   ├── Http/
│   │   ├── Controllers/   # 7 controllers (Auth, Project, Task, Comment,
│   │   │                  #   Dashboard, Admin, Upload)
│   │   ├── Middleware/    # AuthenticateJwt, RoleMiddleware, CorsMiddleware
│   │   └── Support/       # ApiResponse (định dạng {success, data} giống Node)
│   ├── Models/            # 7 Eloquent models (cột camelCase khớp DB chung)
│   ├── Services/          # JwtService (HS256), PasswordService (bcrypt)
│   ├── Support/           # DateUtil
│   └── Providers/
├── bootstrap/app.php      # Đăng ký routing, middleware, exception handler
├── database/
│   ├── migrations/        # 7 bảng (guard hasTable cho DB dùng chung)
│   └── seeders/           # 4 vai trò + admin mặc định
├── public/                # Document root (index.php, uploads/)
├── routes/
│   ├── api.php            # Toàn bộ 20 endpoints (prefix /api tự động)
│   ├── web.php
│   └── console.php
├── storage/               # cache, sessions, views, logs
├── Dockerfile             # multi-stage: composer:2 (deps) + php:8.2-cli (runtime)
└── docker-entrypoint.sh   # chờ DB → viết .env → key:generate → migrate+seed → serve
```

## Ghi chú khi dùng CHUNG DB với backend Node

| Điểm | Chi tiết |
|---|---|
| Dữ liệu | Chung 7 bảng (users, roles, projects, tasks, comments, notifications, files) — tạo ở backend nào cũng thấy ở backend kia |
| JWT | Cùng secret + HS256 + payload → **token dùng chéo được** giữa Node ↔ Laravel |
| Mật khẩu | ⚠️ Backend Node hash bằng **scrypt** (`salt:hashHex`), Laravel dùng **bcrypt**. User tạo bằng Node thì Laravel không verify được (và ngược lại). Cách xử lý: reset mật khẩu (forgot → reset chạy được cả 2 phía) hoặc tạo lại user bằng backend đang demo |
