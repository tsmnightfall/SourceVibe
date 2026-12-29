# SourceVibe — backend Laravel (môn PFL)
# Chạy:  docker build -t sourcevibe-laravel .   (hoặc dùng docker-compose.yml ở gốc project)

# ---- Stage 1: cài dependencies Laravel qua Composer ----
FROM composer:2 AS vendor
WORKDIR /app
COPY composer.json ./
# Proxy cho máy nằm trong mạng có tường lửa (truyền qua build args của
# docker-compose). Mạng thường không cần proxy: để args trống là được.
ARG HTTP_PROXY=""
ARG HTTPS_PROXY=""
ARG NO_PROXY="localhost,127.0.0.1"
ENV HTTP_PROXY=$HTTP_PROXY HTTPS_PROXY=$HTTPS_PROXY NO_PROXY=$NO_PROXY
# Ảnh composer:2 chạy PHP 8.4 — chốt platform 8.2 để Composer chọn đúng
# các version package tương thích với runtime php:8.2-cli
RUN composer config platform.php 8.2.99 \
    && composer update --no-dev --no-scripts --no-interaction --prefer-dist --no-progress

# ---- Stage 2: runtime ----
FROM php:8.2-cli

# Ảnh php:8.2-cli có sẵn mbstring, openssl, tokenizer, xml...
# nhưng KHÔNG có sẵn pdo_mysql — phải cài thêm (source đã có trong image)
RUN docker-php-ext-install pdo_mysql

WORKDIR /var/www/html
COPY . .
COPY --from=vendor /app/vendor ./vendor
RUN cp .env.example .env \
    && mkdir -p storage/framework/cache/data storage/framework/sessions \
                storage/framework/views storage/logs storage/app/public

COPY docker-entrypoint.sh /app/docker-entrypoint.sh

EXPOSE 4000
# Chạy qua sh để không phụ thuộc vào quyền execute (git trên Windows)
ENTRYPOINT ["/bin/sh", "/app/docker-entrypoint.sh"]
