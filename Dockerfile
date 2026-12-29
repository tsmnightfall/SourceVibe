FROM node:20-alpine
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
