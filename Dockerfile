FROM node:20-alpine
WORKDIR /app
COPY backend/package.json backend/package-lock.json* ./backend/
COPY backend/tsconfig.json ./backend/
RUN cd backend && npm install
COPY backend ./backend
RUN cd backend && npm run build
EXPOSE 4000
CMD ["node", "backend/dist/server.js"]
