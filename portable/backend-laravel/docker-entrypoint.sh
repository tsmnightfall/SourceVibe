#!/bin/sh
set -e

# 1) Chờ MySQL sẵn sàng (cần khi chạy trong docker-compose)
echo "Waiting for MySQL at ${DB_HOST:-127.0.0.1}:${DB_PORT:-3306} ..."
until php -r "
    try {
        new PDO(
            sprintf('mysql:host=%s;port=%s;dbname=%s', getenv('DB_HOST') ?: '127.0.0.1', getenv('DB_PORT') ?: '3306', getenv('DB_DATABASE') ?: 'sourcevibe'),
            getenv('DB_USERNAME') ?: 'root',
            getenv('DB_PASSWORD') ?: ''
        );
    } catch (Throwable \$e) { exit(1); }
" 2>/dev/null
do
    echo "  - DB chưa sẵn sàng, thử lại sau 2s ..."
    sleep 2
done
echo "MySQL is up."

cd /var/www/html

# 2) Ghi .env TỪ biến môi trường (do docker compose inject).
#    Cần vì `php artisan serve` spawn `php -S` với môi trường "sạch" —
#    subprocess KHÔNG thừa kế DB_HOST & co từ container.
{
    echo "APP_NAME=SourceVibeLaravel"
    echo "APP_ENV=local"
    echo "APP_DEBUG=true"
    echo "APP_TIMEZONE=${APP_TIMEZONE:-UTC}"
    echo "APP_URL=http://localhost:4000"
    echo "LOG_CHANNEL=stack"
    echo "LOG_LEVEL=debug"
    echo "DB_CONNECTION=mysql"
    echo "DB_HOST=${DB_HOST:-127.0.0.1}"
    echo "DB_PORT=${DB_PORT:-3306}"
    echo "DB_DATABASE=${DB_DATABASE:-sourcevibe}"
    echo "DB_USERNAME=${DB_USERNAME:-root}"
    echo "DB_PASSWORD=${DB_PASSWORD:-}"
    echo "JWT_SECRET=${JWT_SECRET:-SuperSecretKey123}"
} > .env

# 3) Sinh app key (tương đương: php artisan key:generate)
php artisan key:generate --force

# 4) Tạo bảng + seed (idempotent — an toàn với DB dùng chung backend Node)
php artisan migrate --force
php artisan db:seed --force

# 5) Khởi động server (port 4000 như backend Node)
exec php artisan serve --host=0.0.0.0 --port=4000
