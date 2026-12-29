# SourceVibe — Setup & Chạy (copy-paste là chạy)

Chỉ cần **Docker Desktop** trên máy. Không cần cài PHP, Composer, Node/npm, MySQL —
tất cả tự build trong Docker.

## 0. Docker Desktop (nếu máy chưa có)

- Tải: https://www.docker.com/products/docker-desktop/ → cài → mở lên 1 lần,
  chờ góc màn hình báo **"Docker Desktop is running"**.

## 1. Chạy app

Mở terminal (Win+R → `cmd`), cd vào thư mục chứa file này:

```bat
cd /d F:\duong\dan\den\thư\mục\này
```

Chọn 1 trong 3 lệnh (mỗi lúc chỉ 1 backend — cùng port 4000):

| Lệnh | Backend |
|---|---|
| `docker compose up backend-laravel backend-frontend db --build -d` | **Laravel 12 (môn PFL)** — khuyến nghị chạy cái này trước |
| `docker compose up backend-php backend-frontend db --build -d` | **PHP thuần + PDO (môn PSQL)** |
| `docker compose up backend backend-frontend db --build -d` | **Node + TS + Express (bản gốc)** |

(Hoặc double-click `run-laravel.bat` / `run-php.bat` / `run-node.bat` — cùng 1 việc,
tự tắt backend khác đang chạy.)

Lần đầu build mất vài phút (tải image). Lần sau chạy lại rất nhanh.

Xong thì mở trình duyệt:

- **Frontend:** http://localhost:4200
- **API:** http://localhost:4000/api
- **(Node) Swagger:** http://localhost:4000/api/docs

Đăng nhập admin:

| Email | Password |
|---|---|
| admin@sourcevibe.com | Admin@123 |

> Admin do seeder Laravel tạo (chỉ tạo khi DB chưa có user admin).
> DB mới 100% mà muốn chạy PHP/Node trước: chạy dòng Laravel 1 lần để có admin, sau đó đổi sang backend khác.

## 2. Xem data trong DB — MySQL Workbench

Tạo connection trong Workbench:

| Field | Giá trị |
|---|---|
| Hostname | `127.0.0.1` |
| Port | `3306` |
| Username | `root` |
| Password | `password` |

Mở database **`sourcevibe`** — các table: `roles`, `users`, `projects`, `tasks`,
`comments`, `notifications`, `files` (+ `migrations` của Laravel).

Nếu port 3306 bị chiếm (máy cài sẵn MySQL server): sửa trong `docker-compose.yml`
dòng `'3306:3306'` → `'3307:3306'`, rồi Workbench trỏ port `3307`.

Không muốn mở GUI:

```bat
docker exec -it portable-db-1 mysql -uroot -ppassword sourcevibe
```

## 3. Tắt

```bat
docker compose stop        (tắt, giữ data trong volume)
docker compose down -v     (tắt + XOA SẠCH data — cân nhắc kỹ)
```

(Hoặc double-click `stop-all.bat`.)

## 4. Mạng công ty có proxy — chỉ khi build báo lỗi mạng

Hai chỗ cần khai proxy (Docker Desktop KHÔNG tự dùng proxy của Windows):

1. **Pull image** — Docker Desktop: Settings → Resources → Proxies → khai proxy
   (ví dụ `http://10.26.2.55:8080`) → Apply, đợi Docker restart.
2. **Build (npm ci / composer update)** — BuildKit lấy proxy từ biến môi trường máy
   (các Dockerfile trong bundle đã khai sẵn `ARG`). Thêm 3 biến hệ thống
   (System environment variables):

   | Biến | Giá trị |
   |---|---|
   | `HTTP_PROXY` | `http://10.26.2.55:8080` |
   | `HTTPS_PROXY` | `http://10.26.2.55:8080` |
   | `NO_PROXY` | `localhost,127.0.0.1` |

   (hoặc set trong terminal trước khi chạy lệnh build.)

## 5. Cấu trúc

| Thư mục | Nội dung |
|---|---|
| `backend/` | Node + TypeScript + Express + MySQL (Sequelize) — bản gốc, có Socket.IO + Swagger |
| `backend-laravel/` | Laravel 12 (PDO/Eloquent), API 1:1 với Node — môn PFL |
| `backend-php/` | PHP thuần + PDO (không framework), API 1:1 với Node — môn PSQL |
| `frontend/` | Angular 17 (build trong Docker image, nginx serve) |
| `Dockerfile` | Image cho backend Node (build context = thư mục gốc) |

Ghi chú:

- Ba backend dùng **chung 1 DB** `sourcevibe` + chung `JWT_SECRET=SuperSecretKey123`
  → token đăng nhập dùng chéo được giữa 3 backend.
- Mật khẩu: Node verify bằng **scrypt**, PHP bằng **bcrypt** → user tạo ở backend này
  login ở backend kia KHÔNG được — dùng forgot password → reset để dùng chéo.
- Data nằm trong volume Docker `portable_db_data` — tắt/mở máy vẫn còn.
