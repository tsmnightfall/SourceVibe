# SourceVibe — Backend Node.js: Cài đặt môi trường & lệnh kiểm tra

Tài liệu cài đặt + bảng lệnh kiểm tra cho backend **Node.js + Express + Sequelize
(MySQL)** — backend gốc của SourceVibe (2 backend PHP còn lại: `../backend-laravel/SETUP.md`,
`../backend-php/SETUP.md`).

> ⚠️ Cả 3 backend đều chạy ở **port 4000** — mỗi thời điểm chỉ chạy MỘT
> rồi mới chạy frontend.

---

## 1. Phần mềm cần thiết

| Phần mềm | Phiên bản | Ghi chú | Kiểm tra |
|---|---|---|---|
| Node.js | **18+** (Docker: `node:20-alpine`; máy demo đang chạy: v24.20.0) | Runtime + có sẵn `fetch` | `node -v` |
| npm | 9+ (đi kèm Node) | Cài package | `npm -v` |
| MySQL | **8.0+** (hoặc MariaDB 10.4+) | CSDL `sourcevibe` dùng chung cả 3 backend | `mysql --version` |
| Docker Desktop | bất kỳ | Cách chạy A — không cần cài MySQL riêng | `docker --version` |

Backend **không cần** PHP, Composer hay framework nào khác — toàn bộ
dependency khai báo trong `package.json`.

---

## 2. Các lib / package cần thiết (npm)

### Runtime (`dependencies` — `npm install` tự tải theo `package-lock.json`)

| Package | Version | Vai trò |
|---|---|---|
| `express` | ^4.21.2 | Web server framework (routing, middleware) |
| `sequelize` | ^6.37.5 | ORM — tạo bảng, query, relation |
| `mysql2` | ^3.14.1 | Driver MySQL cho Sequelize |
| `jsonwebtoken` | ^9.0.2 | Ký/verify JWT HS256 (secret `SuperSecretKey123` — dùng chung token với 2 backend PHP) |
| `socket.io` | ^4.8.1 | Real-time (notify client khi có thay đổi) |
| `swagger-ui-express` | ^5.0.1 | Swagger UI tại `/api/docs` (file `swagger.yaml`) |
| `express-validator` | ^7.2.1 | Validate body/query (vd: `dueDate` bắt buộc khi tạo task) |
| `multer` | ^2.0.0 | Xử lý file upload |
| `cors` | ^2.8.5 | CORS cho frontend |
| `helmet` | ^8.1.0 | HTTP security headers |
| `morgan` | ^1.10.0 | Log request |
| `dotenv` | ^16.4.5 | Đọc file `.env` |
| `yamljs` | ^0.3.0 | Đọc `swagger.yaml` |

### Dev (`devDependencies` — chỉ khi dev/lint/build)

`typescript` ^5.8.2 · `ts-node` / `ts-node-dev` (chạy thẳng code TypeScript) ·
`eslint` + `@typescript-eslint/*` (lint) · `@types/*` (type definitions:
`node`, `express`, `cors`, `jsonwebtoken`, `morgan`, `multer`)

> Toàn bộ ~60 package (gồm dependency gián tiếp) đã được khoá trong
> `package-lock.json` — `npm install` cài đúng phiên bản, không cần khai báo thêm.

---

## 3. Biến môi trường (file `.env` trong `backend/`)

| Biến | Mặc định (`.env.example`) | Ý nghĩa |
|---|---|---|
| `PORT` | `4000` | Port HTTP server |
| `NODE_ENV` | `development` | Môi trường |
| `JWT_SECRET` | `SuperSecretKey123` | **Giữ nguyên** để token dùng chung với 2 backend PHP |
| `DB_HOST` | `localhost` | Host MySQL — **trong Docker compose phải là `db`** (compose đã inject sẵn) |
| `DB_USER` | `root` | User MySQL |
| `DB_PASSWORD` | `password` | Password MySQL (Docker compose: `password`) |
| `DB_NAME` | `sourcevibe` | Tên database |
| `DB_PORT` | `3306` | Port MySQL — compose chạy DB ở `3306`; nếu `.env` để `3307` (cấu hình cũ) thì chỉnh lại |

> **Ưu tiên:** biến môi trường thật (do Docker/CI inject) thắng file `.env`
> (dotenv không ghi đè biến đã có).

---

## 4. Cài đặt

### Cách A — Docker (khuyến nghị nếu máy chưa có MySQL)

Chạy từ **gốc project** (`SourceVibe-main/SourceVibe-main/` — nơi có
`docker-compose.yml`):

```bash
docker compose up backend db --build
```

Root `Dockerfile` (`node:20-alpine`): `npm install` → `npm run build` (tsc) →
chạy `node backend/dist/server.js`. Kết quả mong đợi:

```
Server running on http://localhost:4000
```

> **Mạng công ty (không có internet trực tiếp):**
> 1. Cấu hình proxy cho Docker Desktop (Settings → Resources → Proxies).
> 2. `node:20-alpine` cần được pull sẵn qua daemon: `docker pull node:20-alpine`
>    (daemon có proxy, BuildKit thì không).
> 3. Bước `RUN npm install` trong root Dockerfile **chưa có sẵn** dòng proxy —
>    build lần đầu cần thêm tạm 3 dòng ngay trước nó:
>    ```dockerfile
>    ARG HTTP_PROXY=http://10.26.2.55:8080
>    ARG HTTPS_PROXY=http://10.26.2.55:8080
>    ENV HTTP_PROXY=$HTTP_PROXY HTTPS_PROXY=$HTTPS_PROXY
>    ```
>    (hoặc sửa `npm config set proxy` trong Dockerfile). Build xong có thể giữ lại —
>    dòng này không ảnh hưởng runtime.

### Cách B — Native (Node + MySQL chạy trên máy)

**Bước 1.** Cài Node.js LTS từ [nodejs.org](https://nodejs.org/) (kiểm tra
`node -v` ≥ 18), npm đi kèm.

**Bước 2.** MySQL 8.0+ (MySQL Installer hoặc XAMPP), tạo database:

```sql
CREATE DATABASE sourcevibe CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

**Bước 3.** Cài + cấu hình backend (trong thư mục `backend/`):

```bash
npm install
copy .env.example .env     # Windows (Linux/macOS: cp .env.example .env)
# sửa .env: DB_HOST / DB_USER / DB_PASSWORD / DB_PORT cho đúng MySQL của bạn
```

**Bước 4.** Khởi động:

```bash
npm run dev                # dev: ts-node-dev, tự restart khi sửa code
# hoặc build + chạy production:
npm run build && npm start
```

**Bước 5.** Chạy frontend: `cd ..\frontend && npm install && npm start`
→ `http://localhost:4200`.

> Backend tự `sequelize.sync()` (tạo bảng nếu thiếu) + `findOrCreate` 4 vai trò
> khi khởi động — **không seed user nào**. Muốn có user: đăng ký qua API
> (`POST /api/auth/register`) hoặc tạo bằng backend khác (lưu ý phần hash
> mật khẩu ở mục 6).

---

## 5. Bảng lệnh kiểm tra môi trường

Mọi lệnh đã được chạy thử trên máy demo (13/10/2026) — kết quả mong đợi ghi kèm.

### 5.1. Phần mềm (máy host)

| Lệnh | Kết quả mong đợi |
|---|---|
| `node -v` | `v24.x` / `v20.x` (≥ 18) |
| `npm -v` | `11.x` (≥ 9) |
| `mysql --version` | `mysql  Ver 8.0.x` (không có client thì bỏ qua) |
| `docker --version` | `Docker version 2x.x.x` (chỉ Cách A) |

### 5.2. Dự án (trong thư mục `backend/`)

| Lệnh | Kết quả mong đợi |
|---|---|
| `npm install` | kết thúc `added N packages`, không lỗi |
| `npm run build` | tsc chạy xong, tạo thư mục `dist/` (có `dist/server.js`) |
| `npm run lint` | không lỗi (eslint) |
| `npm run dev` | `Server running on http://localhost:4000` |

### 5.3. Database

```bash
# DB trong Docker:
docker compose exec -T db mysql -uroot -ppassword sourcevibe -e "SHOW TABLES; SELECT id,name FROM roles;"
```

Kết quả mong đợi: 7 bảng (`roles, users, projects, tasks, comments,
notifications, files`) + 4 roles (`1 admin, 2 manager, 3 client, 4 developer`).

> LƯU Ý cột là **camelCase** (`roleId`, `ownerId`, `createdAt`...) — do Sequelize
> tạo, 2 backend PHP phải khớp chuẩn này.

### 5.4. API (server chạy ở `http://localhost:4000`)

```bash
# 1) Swagger UI (công khai, không cần token)
curl http://localhost:4000/api/docs
# → 301 chuyển tới /api/docs/ → 200 (trang Swagger)

# 2) Không token → phải bị chặn
curl http://localhost:4000/api/projects
# → 401 {"success":false,"message":"Unauthenticated"}

# 3) Đăng ký user mới (mới đăng ký là vai trò client)
curl -X POST http://localhost:4000/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"Dev 1\",\"email\":\"dev1@sv.com\",\"password\":\"123456\"}"
# → 201 {"success":true,...}

# 4) Đăng nhập lấy token
curl -X POST http://localhost:4000/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"dev1@sv.com\",\"password\":\"123456\"}"
# → 200 {"success":true,"data":{"token":"eyJ...",...}}

# 5) Gọi API có auth
curl http://localhost:4000/api/auth/me -H "Authorization: Bearer <token>"
# → 200 {"success":true,"data":{"id":...,"email":"dev1@sv.com",...}}
```

> ⚠️ **User admin:** backend Node KHÔNG seed user mặc định. Nếu DB đang dùng
> chung với 2 backend PHP thì admin có thể do seeder Laravel tạo
> (`admin@sourcevibe.com` — hash **bcrypt**) → backend Node (hash **scrypt**)
> sẽ trả `401 Invalid credentials` (đã kiểm chứng). Cách xử lý: reset mật khẩu
> qua chính API Node (`POST /api/auth/forgot` → `verify-reset-token` →
> `POST /api/auth/reset`) để hash chuyển sang scrypt, hoặc tạo user mới.

### 5.5. Frontend end-to-end

1. `cd ..\frontend && npm install && npm start`
2. Mở `http://localhost:4200`, đăng nhập
3. Dashboard hiện thống kê = pipeline frontend → API → DB hoạt động.

---

## 6. Xử lý sự cố nhanh

| Triệu chứng | Nguyên nhân | Cách xử lý |
|---|---|---|
| `Database connection failed: Access denied for user 'root'@'...'` | Sai `DB_USER`/`DB_PASSWORD`, hoặc **dư khoảng trắng** ở cuối giá trị biến env (trên Windows: dùng `set "DB_PASSWORD=value"`, không dùng `set DB_PASSWORD=value && ...`) | Kiểm tra `.env`; chạy lại với `set "BIE=value"` có nháy |
| `ECONNREFUSED` (mysql) | MySQL chưa chạy hoặc sai `DB_PORT` | Khởi động MySQL; Docker DB chạy ở `3306` (`.env` cũ có thể để `3307`) |
| `EADDRINUSE` port 4000 | Backend khác đang chạy | `docker compose stop` backend kia (hoặc kill tiến trình Node) |
| `401 Invalid credentials` với user tạo bằng backend PHP/Laravel | PHP/Laravel hash bằng **bcrypt**, Node bằng **scrypt** — không verify chéo được | Reset mật khẩu qua API của chính backend Node đang chạy |
| `422` khi tạo task | Thiếu `dueDate` (bắt buộc, ISO 8601) hoặc field sai kiểu | Đọc mảng `errors` trong response |
| Build Docker lỗi `ENOTFOUND registry.npmjs.org` (mạng công ty) | BuildKit không theo proxy daemon | Xem phần proxy ở mục 4 Cách A |
| Frontend báo CORS/network | Backend chưa chạy hoặc sai port 4000 | Kiểm tra `http://localhost:4000/api/docs` trước |
