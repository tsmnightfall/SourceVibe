# SourceVibe — Backend Laravel: Cài đặt môi trường & lệnh kiểm tra

Tài liệu này đi kèm `README.md`: liệt kê **phần mềm + lib cần thiết**,
hướng dẫn **cài đặt** (2 cách: Docker hoặc native), và **bảng lệnh kiểm tra**
môi trường sau khi cài.

> ⚠️ Cả 3 backend (Node, Laravel, PHP thuần) đều chạy ở **port 4000** —
> mỗi thời điểm chỉ chạy MỘT backend rồi mới chạy frontend.

---

## 1. Phần mềm cần thiết

| Phần mềm | Phiên bản tối thiểu | Dùng làm gì | Kiểm tra |
|---|---|---|---|
| PHP | **8.2+** (chạy trong Docker: 8.2.34) | Runtime của Laravel | `php -v` |
| Composer | 2.x | Cài các package PHP | `composer -V` |
| MySQL | **8.0+** (hoặc MariaDB 10.4+) | CSDL `sourcevibe` dùng chung | `mysql --version` |
| Docker Desktop | bất kỳ (khuyến nghị 24+) | Cách chạy A — không cần cài PHP/Composer/MySQL | `docker --version` |
| Node.js | 18+ (chỉ cho **frontend**, không cần cho backend) | Chạy `npm start` ở `../frontend` | `node -v` |

### PHP extensions bắt buộc (native)

Laravel cần các extension này BẬT trong `php.ini`:

| Extension | Ghi chú |
|---|---|
| `pdo_mysql` + `mysqlnd` | Kết nối MySQL — **ảnh Docker `php:8.2-cli` KHÔNG có sẵn** (Dockerfile đã `docker-php-ext-install pdo_mysql`) |
| `mbstring` | Xử lý chuỗi Unicode |
| `openssl` | Cần cho app key / crypto |
| `tokenizer` | Composer + Laravel parse code |
| `xml` | Composer, config |
| `ctype`, `filter`, `hash`, `session` | Laravel yêu cầu chuẩn |

Kiểm tra extension đang bật:

```bash
php -m
# Kết quả đúng phải có: pdo_mysql, mbstring, openssl, tokenizer, xml
```

---

## 2. Các lib / package cần thiết (Composer)

Package **trực tiếp** khai báo trong `composer.json` (toàn bộ phần còn lại là
dependency gián tiếp, đã khoá trong `composer.lock` — `composer install` tự tải):

| Package | Version | Vai trò |
|---|---|---|
| `php` | `^8.2` | Runtime tối thiểu |
| `laravel/framework` | `^12.0` (đang chạy: **v12.69.3**) | Framework chính (routing, Eloquent, middleware, Blade, artisan CLI) |
| `fakerphp/faker` (dev) | `^1.23` | Dữ liệu giả khi seed/test |
| `phpunit/phpunit` (dev) | `^11.0.1` | Chạy unit test |

> **Lưu ý:** project KHÔNG dùng package JWT của bên thứ ba — JWT HS256 được
> tự viết bằng `hash_hmac` trong `app/Services/JwtService.php`, cùng secret
> `SuperSecretKey123` với backend Node để token dùng chéo được.

<details>
<summary>Full list package đã cài (66 package, trong image/container)</summary>

brick/math 0.14.8 · carbonphp/carbon-doctrine-types 3.2.1 · dflydev/dot-access-data v3.0.3 ·
doctrine/inflector 2.1.0 · doctrine/lexer 3.0.3 · dragonmantank/cron-expression v3.6.0 ·
egulias/email-validator 4.0.4 · fruitcake/php-cors v1.4.0 · graham-campbell/result-type v1.2.0 ·
guzzlehttp/guzzle 7.15.5 · guzzlehttp/promises 2.5.3 · guzzlehttp/psr7 2.13.1 ·
guzzlehttp/uri-template v1.0.11 · laravel/framework v12.69.3 · laravel/prompts v0.3.25 ·
laravel/serializable-closure v2.1.0 · league/commonmark 2.10.3 · league/config v1.2.0 ·
league/flysystem 3.36.0 · league/flysystem-local 3.35.3 · league/mime-type-detection 1.17.0 ·
league/uri 7.8.1 · league/uri-interfaces 7.8.1 · monolog/monolog 3.12.1 · nesbot/carbon 3.14.2 ·
nette/schema v1.3.6 · nette/utils v4.1.5 · nunomaduro/termwind v2.4.0 · phpoption/phpoption 1.10.0 ·
psr/clock 1.0.0 · psr/container 2.0.2 · psr/event-dispatcher 1.0.0 · psr/http-client 1.0.3 ·
psr/http-factory 1.1.0 · psr/http-message 2.0 · psr/log 3.0.2 · psr/simple-cache 3.0.0 ·
ralouphie/getallheaders 3.0.3 · ramsey/collection 2.1.1 · ramsey/uuid 4.9.4 · symfony/clock v7.4.8 ·
symfony/console v7.4.20 · symfony/css-selector v7.4.18 · symfony/deprecation-contracts v3.7.1 ·
symfony/error-handler v7.4.20 · symfony/event-dispatcher v7.4.17 · symfony/event-dispatcher-contracts v3.7.1 ·
symfony/finder v7.4.20 · symfony/http-foundation v7.4.20 · symfony/http-kernel v7.4.20 ·
symfony/mailer v7.4.19 · symfony/mime v7.4.19 · symfony/polyfill-ctype v1.37.0 ·
symfony/polyfill-intl-grapheme v1.43.0 · symfony/polyfill-intl-idn v1.43.0 ·
symfony/polyfill-intl-normalizer v1.43.0 · symfony/polyfill-mbstring v1.43.0 · symfony/polyfill-php80 v1.43.0 ·
symfony/polyfill-php83 v1.43.0 · symfony/polyfill-php84 v1.43.0 · symfony/polyfill-php85 v1.43.0 ·
symfony/polyfill-uuid v1.43.0 · symfony/process v7.4.19 · symfony/routing v7.4.20 ·
symfony/service-contracts v3.7.3 · symfony/string v7.4.19 · symfony/translation v7.4.17 ·
symfony/translation-contracts v3.7.1 · symfony/uid v7.4.20 · symfony/var-dumper v7.4.18 ·
tijsverkoyen/css-to-inline-styles v2.4.0 · vlucas/phpdotenv v5.7.0 · voku/portable-ascii 2.1.1

</details>

---

## 3. Cài đặt

### Cách A — Docker (KHUYẾN NGHỊ, không cần cài PHP/Composer/MySQL)

**Bước 1.** Cài [Docker Desktop](https://www.docker.com/products/docker-desktop/)
(cần bật WSL2: `wsl --install` theo hướng dẫn của Docker). Khởi động Docker Desktop.

**Bước 2.** (Chỉ máy trong mạng công ty KHÔNG có internet trực tiếp) cấu hình proxy
cho Docker Desktop — Settings → Resources → Proxies → HTTP/HTTPS proxy
(trên máy này: `10.26.2.55:8080`). Ngoài ra `docker-compose.yml` ở gốc project
đã có sẵn 3 dòng `HTTP_PROXY/HTTPS_PROXY/NO_PROXY` trong `build.args` của service
`backend-laravel` — chỉ dùng khi **build image lần đầu** (Composer tải package).
Máy có internet trực tiếp: không cần làm gì thêm.

**Bước 3.** Chạy (từ **gốc project** `SourceVibe-main/SourceVibe-main/` — nơi có
`docker-compose.yml`):

```bash
docker compose up backend-laravel db --build
```

**Kết quả mong đợi** (trong console):

```
Waiting for MySQL at db:3306 ...
MySQL is up.
... INFO  Server running on [http://0.0.0.0:4000].
```

Dừng: `Ctrl+C` hoặc `docker compose stop`.

### Cách B — Native (cài PHP + Composer + MySQL trực tiếp trên Windows)

**Bước 1. Cài PHP 8.2+** — tải [windows.php.net/download](https://windows.php.net/download/)
bản **VC15 x64 No Zip**, giải nén (vd `C:\php`), thêm `C:\php` vào PATH.
Sửa `php.ini` — xoá `;` ở đầu các dòng:

```ini
extension=pdo_mysql
extension=mbstring
extension=openssl
; tokenizer, xml, ctype, filter, hash, session: thường đã bật sẵn
```

Kiểm tra: `php -v` → phải hiện `PHP 8.2.x`, và `php -m` phải có `pdo_mysql`.

**Bước 2. Cài Composer** — chạy [composer-setup.exe](https://getcomposer.org/).
Kiểm tra: `composer -V`.

**Bước 3. Cài MySQL 8.0+** — MySQL Installer hoặc XAMPP. Tạo database:

```sql
CREATE DATABASE sourcevibe CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

**Bước 4. Cấu hình + chạy backend** (trong thư mục `backend-laravel`):

```bash
composer install                  # tải 66 package theo composer.lock
copy .env.example .env            # (Linux/macOS: cp .env.example .env)
# sửa .env: DB_HOST / DB_PORT / DB_DATABASE / DB_USERNAME / DB_PASSWORD
#           (JWT_SECRET giữ SuperSecretKey123 để dùng chung token với backend Node)

php artisan key:generate          # sinh APP_KEY
php artisan migrate --seed        # tạo 7 bảng + 4 vai trò + admin mặc định
php artisan serve --host=0.0.0.0 --port=4000
```

> Seeder tạo user admin `admin@sourcevibe.com` / `Admin@123` **chỉ khi** DB
> chưa có user roleId=1 nào.

**Bước 5. Chạy frontend:**

```bash
cd ..\frontend
npm install
npm start
```

Truy cập `http://localhost:4200`.

---

## 4. Bảng lệnh kiểm tra môi trường

Mọi lệnh dưới đây đã được chạy thử và ghi lại kết quả mong đợi.

### 4.1. Kiểm tra phần mềm (máy host)

| Lệnh | Kết quả mong đợi |
|---|---|
| `php -v` | `PHP 8.2.x (cli)` |
| `php -m` | liệt kê có `pdo_mysql`, `mbstring`, `openssl`, `tokenizer`, `xml` |
| `composer -V` | `Composer version 2.x` |
| `mysql --version` | `mysql  Ver 8.0.x` |
| `docker --version` | `Docker version 2x.x.x` (chỉ Cách A) |
| `docker compose version` | `Docker Compose version v2.x` (chỉ Cách A) |

### 4.2. Kiểm tra dự án Laravel

| Lệnh (chạy trong `backend-laravel`, native) | Kết quả mong đợi |
|---|---|
| `php artisan --version` | `Laravel Framework 12.69.3` |
| `php artisan route:list` | hiện 29 route, gồm 20 endpoint `api/...` (auth, projects, tasks, comments, dashboard/stats, admin, uploads) |
| `php artisan migrate:status` | 7 migration, cột Status = `Ran` |

Bản tương đương **trong container** (Cách A) — chạy từ gốc project:

```bash
docker compose exec -T backend-laravel php artisan --version
docker compose exec -T backend-laravel php artisan route:list
docker compose exec -T backend-laravel php artisan migrate:status
docker compose exec -T backend-laravel php -m
```

### 4.3. Kiểm tra database

```bash
# Cách A (MySQL trong Docker):
docker compose exec -T db mysql -uroot -ppassword sourcevibe -e "SHOW TABLES; SELECT id,name FROM roles;"
```

Kết quả mong đợi: 7 bảng (`roles, users, projects, tasks, comments,
notifications, files`) và 4 roles (`1 admin, 2 manager, 3 client, 4 developer`).

```sql
-- Cách B (MySQL native): mở mysql client
mysql -u root -p sourcevibe -e "SHOW TABLES; SELECT id,name FROM roles;"
```

### 4.4. Kiểm tra API (server đang chạy ở `http://localhost:4000`)

```bash
# 1) Server trả lời? (không cần token — kỳ vọng 401 = server sống, auth đang chặn)
curl http://localhost:4000/api/projects
# → {"success":false,"message":"Unauthenticated"}

# 2) Đăng nhập admin mặc định (kỳ vọng success=true + token)
curl -X POST http://localhost:4000/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"admin@sourcevibe.com\",\"password\":\"Admin@123\"}"
# → {"success":true,"data":{"token":"eyJ...","user":{...}}}

# 3) Gọi API có auth (thay <token> bằng token ở bước 2)
curl http://localhost:4000/api/auth/me -H "Authorization: Bearer <token>"
# → 200 {"success":true,"data":{"id":12,"email":"admin@sourcevibe.com","role":"admin",...}}

curl http://localhost:4000/api/dashboard/stats -H "Authorization: Bearer <token>"
# → 200 {"success":true,"data":{"users":1,"projects":0,"tasks":0,"comments":0,"notifications":0}}
```

> Gợi ý nhanh (Node 18+, chạy 1 lần lấy token + gọi stats):
>
> ```
> node -e "fetch('http://localhost:4000/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:'admin@sourcevibe.com',password:'Admin@123'})}).then(r=>r.json()).then(async j=>{const r2=await fetch('http://localhost:4000/api/dashboard/stats',{headers:{Authorization:'Bearer '+j.data.token}});const d=await r2.json();console.log('HTTP',r2.status,'success='+d.success,'data=',JSON.stringify(d.data))})"
> ```
> → `HTTP 200 success=true data= {"users":1,"projects":0,...}`

### 4.5. Kiểm tra frontend kết nối được

1. `cd frontend && npm install && npm start`
2. Mở `http://localhost:4200`, đăng nhập `admin@sourcevibe.com` / `Admin@123`
3. Dashboard hiện thống kê (users/projects/tasks...) = **toàn bộ pipeline
   frontend → API → DB hoạt động**.

---

## 5. Xử lý sự cố nhanh

| Triệu chứng | Nguyên nhân | Cách xử lý |
|---|---|---|
| `could not find driver` | PHP thiếu extension `pdo_mysql` | Bật `extension=pdo_mysql` trong `php.ini`; Docker: Dockerfile đã cài sẵn |
| `SQLSTATE[HY000] [2002] Connection refused` | MySQL chưa chạy hoặc sai `DB_HOST` | Khởi động MySQL; trong compose phải là `DB_HOST=db` (không phải `127.0.0.1`) |
| `EADDRINUSE` / port 4000 bị chiếm | Backend khác (Node/PHP) đang chạy | `docker compose stop` backend kia, hoặc đổi port trong compose |
| Build Docker lỗi DNS / `Could not resolve host` (mạng công ty) | BuildKit không theo proxy của Docker daemon | 3 dòng proxy trong `build.args` (đã có sẵn) hoặc pull trước `php:8.2-cli`, `composer:2` |
| `Your Composer dependencies require a PHP version ">= 8.4"` | Composer resolve trên PHP 8.4 (ảnh `composer:2`) trong khi runtime 8.2 | Dockerfile đã chốt `composer config platform.php 8.2.99` — nếu build tay: làm tương tự |
| HTTP 401 | Thiếu/sai Bearer token, hoặc token hết hạn (8h) | Đăng nhập lại để lấy token mới |
| HTTP 422 | Body sai format (vd: tạo task thiếu `dueDate` ISO 8601) | Đọc trường `errors` trong response để biết thiếu/sai field nào |
| HTTP 403 | Vai trò không đủ quyền (vd: client tạo project) | Đúng phân quyền — kiểm tra `roleId` của user |
| Login sai mật khẩu với user tạo bằng backend Node | Node hash bằng scrypt, Laravel bằng bcrypt | Reset mật khẩu qua forgot → reset, hoặc tạo lại user |
