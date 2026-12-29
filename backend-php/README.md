# SourceVibe — Backend PHP thuần + MySQL (môn PSQL)

Backend thứ 3 của SourceVibe, viết bằng **PHP thuần (không framework) + MySQL (PDO)**,
triển khai **đúng API contract** như backend Node (`../backend`) để frontend Angular
(`../frontend`) dùng được mà **không cần sửa 1 dòng code nào**.

> 📘 **Phần mềm cần thiết + hướng dẫn cài đặt + bảng lệnh kiểm tra**
> môi trường: xem **[`SETUP.md`](./SETUP.md)**.

## Tính năng

- 20 endpoints REST đầy đủ: auth (login, register, forgot/verify/reset password,
  change-password, me), projects, tasks, comments, dashboard, admin (users/roles), uploads
- JWT **HS256** tự viết bằng `hash_hmac` — cùng secret, cùng payload
  (`{id, role, roleId}`, hạn 8h) với backend Node → token đăng nhập chéo được
- Phân quyền theo vai trò (admin/manager/client/developer) đúng logic backend Node:
  - admin, manager: toàn quyền CRUD project/task
  - developer: chỉ xem task được giao, chỉ sửa status task của mình
  - client: chỉ xem
  - phân công task phải đúng tầng bậc (`currentRoleId < assigneeRoleId`)
- MySQL **PDO** với prepared statements chống SQL injection
- Bảng tự tạo idempotent (`CREATE TABLE IF NOT EXISTS`) → an toàn với DB dùng chung
- CORS permissive như backend Node

## Chạy bằng Docker (khuyến nghị — không cần cài PHP)

Chạy từ **gốc project** (`SourceVibe-main/` — nơi có `docker-compose.yml`):

```bash
docker compose up backend-php db --build
```

Tự động: build image (php:8.2-cli + cài extension `pdo_mysql`) → chờ MySQL →
server chạy ở **port 4000** (`php -S`). Tắt bằng `Ctrl+C`
(hoặc `docker compose stop backend-php`).

> ⚠️ Port 4000 dùng chung cho cả 3 backend — mỗi thời điểm chỉ chạy **MỘT**:
> Node: `docker compose up backend db` · Laravel: `docker compose up backend-laravel db` ·
> PHP thuần: lệnh trên.

## Yêu cầu (chỉ khi chạy native, không dùng Docker)

- **PHP 8.0+** (khuyến nghị 8.1/8.2), bật extension: `pdo_mysql`
  (XAMPP/Windows PHP thường có sẵn; ảnh `php:8.2-cli` trên Docker thì KHÔNG có
  nên Dockerfile cài thêm)
- **MySQL 8.0+** (hoặc MariaDB 10.4+) — dùng chung database `sourcevibe`
  với backend Node
- Không cần Composer, không cần cài thêm package nào

## Cách chạy

### 1. Chuẩn bị database

Backend **tự tạo bảng + seed 4 vai trò** khi khởi động, nên chỉ cần MySQL đang chạy
và database `sourcevibe` có thể truy cập được (tạo sẵn hoặc để MySQL tự tạo theo
user quyền của bạn). Muốn chạy thủ công:

```bash
mysql -u root -p < sql/schema.sql
```

> LƯU Ý DB dùng chung: tên cột là **camelCase** (`roleId`, `ownerId`, `createdAt`...)
> vì backend Node (Sequelize) tạo ra như vậy.

### 2. Cấu hình

```bash
# Windows
copy .env.example .env
# Linux/macOS
cp .env.example .env
```

Chỉnh `.env` theo MySQL của bạn (mặc định: `127.0.0.1:3306`, user `root`,
password trống, DB `sourcevibe`). `JWT_SECRET` giữ nguyên
`SuperSecretKey123` để token dùng chung với backend Node.

### 3. Khởi động (port 4000 như backend Node)

```bash
php -S 0.0.0.0:4000 -t public router.php
```

Hoặc với Apache/XAMPP: đặt document root vào thư mục `public/`
(có sẵn `.htaccess` rewrite).

> ⚠️ Cả 3 backend (Node, Laravel, PHP thuần) đều chạy ở **port 4000** —
> mỗi thời điểm chỉ chạy MỘT backend rồi mới chạy frontend.

### 4. Chạy frontend

```bash
cd ../frontend
npm install
npm start
```

Truy cập `http://localhost:4200` và đăng nhập.

## Kiểm thử nhanh (cURL)

```bash
# Đăng ký user
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Dev 1","email":"dev1@sv.com","password":"123456"}'

# Đăng nhập (lấy token)
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"dev1@sv.com","password":"123456"}'

# Gọi API có auth
curl http://localhost:4000/api/auth/me -H "Authorization: Bearer <token>"
```

## Cấu trúc thư mục

```
backend-php/
├── public/
│   ├── index.php          # Front controller (CORS, exception handler, dispatch)
│   ├── .htaccess          # Rewrite cho Apache
│   └── uploads/           # File upload
├── src/
│   ├── bootstrap.php      # Autoload PSR-4 + .env
│   ├── routes.php         # Bảng route (tất cả 20 endpoints)
│   ├── Config.php         # Đọc .env
│   ├── Database.php       # PDO singleton + tự tạo bảng
│   ├── Router.php         # Router tối giản (hỗ trợ {id})
│   ├── Request.php        # Body JSON/form, query, Bearer token
│   ├── Response.php       # JSON {success, data/message} giống Node
│   ├── Jwt.php            # JWT HS256 (tương thích jsonwebtoken)
│   ├── Password.php       # bcrypt (password_hash/verify)
│   ├── Auth.php           # Guard auth + role
│   ├── Util.php           # ISO 8601, validate email, normalize date
│   ├── Controllers/       # 7 controllers (Auth, Project, Task, Comment,
│   │                      #   Dashboard, Admin, Upload)
│   └── Models/            # 7 models (User, Role, Project, Task, Comment,
│                          #   Notification, FileUpload) — PDO prepared statements
├── sql/schema.sql         # Schema + seed roles (idempotent)
├── router.php             # Router cho php -S (serve static + front controller)
├── Dockerfile             # php:8.2-cli + pdo_mysql
├── docker-entrypoint.sh   # chờ DB → exec php -S 0.0.0.0:4000
└── .env.example
```

## Ghi chú khi dùng CHUNG DB với backend Node

| Điểm | Chi tiết |
|---|---|
| Dữ liệu | Chung 7 bảng (users, roles, projects, tasks, comments, notifications, files) — tạo ở backend nào cũng thấy ở backend kia |
| JWT | Cùng secret + HS256 + payload → **token dùng chéo được** giữa Node ↔ PHP |
| Mật khẩu | ⚠️ Backend Node hash bằng **scrypt** (`salt:hashHex`), backend PHP dùng **bcrypt**. User tạo bằng Node thì PHP không verify được (và ngược lại). Cách xử lý: reset mật khẩu (quá trình forgot → reset chạy được cả 2 phía) hoặc tạo lại user bằng backend đang demo |
