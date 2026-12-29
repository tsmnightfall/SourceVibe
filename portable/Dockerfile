# Backend Node + TypeScript + Express (bản gốc) — build context là thư mục gốc bundle
FROM node:20-alpine
# Proxy cho máy nằm trong mạng có tường lửa (truyền qua build args của
# docker-compose). Mạng thường không cần proxy: để args trống là được.
ARG HTTP_PROXY=""
ARG HTTPS_PROXY=""
ARG NO_PROXY="localhost,127.0.0.1"
ENV HTTP_PROXY=$HTTP_PROXY HTTPS_PROXY=$HTTPS_PROXY NO_PROXY=$NO_PROXY
WORKDIR /app
COPY backend/package.json backend/package-lock.json* ./backend/
COPY backend/tsconfig.json ./backend/
RUN cd backend && npm install
COPY backend ./backend
RUN cd backend && npm run build
# Chạy với CWD = backend/ để multer (ghi 'uploads/' theo CWD) và
# express.static (dist/../uploads) trỏ cùng một thư mục; tạo sẵn uploads.
RUN mkdir -p backend/uploads
WORKDIR /app/backend
EXPOSE 4000
CMD ["node", "dist/server.js"]
