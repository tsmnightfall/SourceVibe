#!/bin/sh
# Chờ MySQL sẵn sàng rồi mới bật built-in server
# (cần khi chạy trong docker-compose: container có thể chạy trước DB)

DB_HOST_VAL="${DB_HOST:-127.0.0.1}"
DB_PORT_VAL="${DB_PORT:-3306}"

echo "Waiting for MySQL at ${DB_HOST_VAL}:${DB_PORT_VAL} ..."
until php -r "
    try {
        new PDO(
            sprintf('mysql:host=%s;port=%s', getenv('DB_HOST') ?: '127.0.0.1', getenv('DB_PORT') ?: '3306'),
            getenv('DB_USER') ?: 'root',
            getenv('DB_PASSWORD') ?: ''
        );
    } catch (Throwable \$e) { exit(1); }
" 2>/dev/null
do
    echo "  - DB chưa sẵn sàng, thử lại sau 2s ..."
    sleep 2
done
echo "MySQL is up."

exec php -S 0.0.0.0:4000 -t public router.php
