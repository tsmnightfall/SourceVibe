# Frontend Angular — build trong image (máy chạy KHÔNG cần cài Node/npm)
FROM node:20-alpine AS build
# Proxy cho máy nằm trong mạng có tường lửa (truyền qua build args của
# docker-compose). Mạng thường không cần proxy: để args trống là được.
ARG HTTP_PROXY=""
ARG HTTPS_PROXY=""
ARG NO_PROXY="localhost,127.0.0.1"
ENV HTTP_PROXY=$HTTP_PROXY HTTPS_PROXY=$HTTPS_PROXY NO_PROXY=$NO_PROXY
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/sourcevibe /usr/share/nginx/html
EXPOSE 80
