-- =============================================================
-- SourceVibe - backend PHP thuần (PSQL)
-- Schema database `sourcevibe` — dùng CHUNG với backend Node.
--
-- LƯU Ý: tên cột là camelCase (roleId, ownerId, createdAt, ...)
-- vì backend Node (Sequelize) tạo ra như vậy.
--
-- Tất cả lệnh đều IF NOT EXISTS / INSERT IGNORE nên an toàn
-- (idempotent) khi chạy lại hoặc khi bảng đã có sẵn.
--
-- Chạy thủ công (nếu muốn):
--   mysql -u root -p < sql/schema.sql
-- (Không bắt buộc: backend tự tạo bảng khi khởi động.)
-- =============================================================

CREATE DATABASE IF NOT EXISTS sourcevibe
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE sourcevibe;

CREATE TABLE IF NOT EXISTS roles (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY roles_name_unique (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  password VARCHAR(255) NOT NULL,
  roleId INT UNSIGNED NOT NULL,
  createdAt DATETIME NULL,
  updatedAt DATETIME NULL,
  PRIMARY KEY (id),
  UNIQUE KEY users_email_unique (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS projects (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  description TEXT NULL,
  ownerId INT UNSIGNED NOT NULL,
  completed TINYINT(1) NOT NULL DEFAULT 0,
  createdAt DATETIME NULL,
  updatedAt DATETIME NULL,
  PRIMARY KEY (id),
  KEY projects_ownerId (ownerId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS tasks (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  description TEXT NULL,
  status VARCHAR(255) NOT NULL DEFAULT 'todo',
  projectId INT UNSIGNED NOT NULL,
  assigneeId INT UNSIGNED NULL,
  dueDate DATE NULL,
  createdAt DATETIME NULL,
  updatedAt DATETIME NULL,
  PRIMARY KEY (id),
  KEY tasks_projectId (projectId),
  KEY tasks_assigneeId (assigneeId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS comments (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  body TEXT NOT NULL,
  taskId INT UNSIGNED NOT NULL,
  authorId INT UNSIGNED NULL,
  createdAt DATETIME NULL,
  updatedAt DATETIME NULL,
  PRIMARY KEY (id),
  KEY comments_taskId (taskId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS notifications (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  message VARCHAR(255) NOT NULL,
  userId INT UNSIGNED NOT NULL,
  `read` TINYINT(1) NOT NULL DEFAULT 0,
  createdAt DATETIME NULL,
  updatedAt DATETIME NULL,
  PRIMARY KEY (id),
  KEY notifications_userId (userId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS files (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  filename VARCHAR(255) NOT NULL,
  url VARCHAR(255) NOT NULL,
  taskId INT UNSIGNED NOT NULL,
  createdAt DATETIME NULL,
  updatedAt DATETIME NULL,
  PRIMARY KEY (id),
  KEY files_taskId (taskId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4 vai trò, id khớp thứ tự backend Node seed:
-- 1=admin, 2=manager, 3=client, 4=developer
INSERT IGNORE INTO roles (id, name) VALUES
  (1, 'admin'),
  (2, 'manager'),
  (3, 'client'),
  (4, 'developer');
