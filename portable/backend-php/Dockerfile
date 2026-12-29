# SourceVibe — backend PHP thuần + MySQL (môn PSQL)
# Chạy:  docker build -t sourcevibe-php .   (hoặc dùng docker-compose.yml ở gốc project)
FROM php:8.2-cli

# Ảnh php:8.2-cli có sẵn mbstring, openssl, json...
# nhưng KHÔNG có sẵn pdo_mysql — phải cài thêm (source đã có trong image)
RUN docker-php-ext-install pdo_mysql

WORKDIR /app
COPY . .

COPY docker-entrypoint.sh /app/docker-entrypoint.sh

EXPOSE 4000
# Chạy qua sh để không phụ thuộc vào quyền execute (git trên Windows)
ENTRYPOINT ["/bin/sh", "/app/docker-entrypoint.sh"]
