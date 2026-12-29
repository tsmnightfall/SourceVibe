<?php

declare(strict_types=1);

namespace SourceVibe;

/**
 * Kết nối MySQL (\PDO) dạng singleton.
 *
 * Lưu ý quan trọng: database `sourcevibe` được dùng CHUNG với backend Node.
 * Vì vậy:
 *  - Tên cột trong DB là camelCase (roleId, ownerId, createdAt...) do
 *    Sequelize tạo ra, code PHP phải dùng y hệt các tên cột này.
 *  - ensureSchema() dùng CREATE TABLE IF NOT EXISTS nên an toàn khi bảng
 *    đã tồn tại do backend Node tạo sẵn.
 */
final class Database
{
    /** @var \PDO|null */
    private static ?\PDO $pdo = null;

    public static function pdo(): \PDO
    {
        if (self::$pdo === null) {
            $dsn = sprintf(
                'mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4',
                Config::get('DB_HOST', '127.0.0.1'),
                Config::get('DB_PORT', '3306'),
                Config::get('DB_NAME', 'sourcevibe')
            );
            self::$pdo = new \PDO(
                $dsn,
                Config::get('DB_USER', 'root'),
                Config::get('DB_PASSWORD', ''),
                [
                    \PDO::ATTR_ERRMODE => \PDO::ERRMODE_EXCEPTION,
                    \PDO::ATTR_DEFAULT_FETCH_MODE => \PDO::FETCH_ASSOC,
                    \PDO::ATTR_EMULATE_PREPARES => false,
                ]
            );
            self::ensureSchema(self::$pdo);
        }
        return self::$pdo;
    }

    /**
     * Tự động tạo bảng nếu chưa có + seed 4 vai trò.
     * Chạy idempotent: không phá dữ liệu đã có trong DB dùng chung.
     */
    private static function ensureSchema(\PDO $pdo): void
    {
        $statements = [
            "CREATE TABLE IF NOT EXISTS roles (
                id INT UNSIGNED NOT NULL AUTO_INCREMENT,
                name VARCHAR(255) NOT NULL,
                PRIMARY KEY (id),
                UNIQUE KEY roles_name_unique (name)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
            "CREATE TABLE IF NOT EXISTS users (
                id INT UNSIGNED NOT NULL AUTO_INCREMENT,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) NOT NULL,
                password VARCHAR(255) NOT NULL,
                roleId INT UNSIGNED NOT NULL,
                createdAt DATETIME NULL,
                updatedAt DATETIME NULL,
                PRIMARY KEY (id),
                UNIQUE KEY users_email_unique (email)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
            "CREATE TABLE IF NOT EXISTS projects (
                id INT UNSIGNED NOT NULL AUTO_INCREMENT,
                name VARCHAR(255) NOT NULL,
                description TEXT NULL,
                ownerId INT UNSIGNED NOT NULL,
                completed TINYINT(1) NOT NULL DEFAULT 0,
                createdAt DATETIME NULL,
                updatedAt DATETIME NULL,
                PRIMARY KEY (id),
                KEY projects_ownerId (ownerId)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
            "CREATE TABLE IF NOT EXISTS tasks (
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
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
            "CREATE TABLE IF NOT EXISTS comments (
                id INT UNSIGNED NOT NULL AUTO_INCREMENT,
                body TEXT NOT NULL,
                taskId INT UNSIGNED NOT NULL,
                authorId INT UNSIGNED NULL,
                createdAt DATETIME NULL,
                updatedAt DATETIME NULL,
                PRIMARY KEY (id),
                KEY comments_taskId (taskId)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
            "CREATE TABLE IF NOT EXISTS notifications (
                id INT UNSIGNED NOT NULL AUTO_INCREMENT,
                message VARCHAR(255) NOT NULL,
                userId INT UNSIGNED NOT NULL,
                `read` TINYINT(1) NOT NULL DEFAULT 0,
                createdAt DATETIME NULL,
                updatedAt DATETIME NULL,
                PRIMARY KEY (id),
                KEY notifications_userId (userId)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
            "CREATE TABLE IF NOT EXISTS files (
                id INT UNSIGNED NOT NULL AUTO_INCREMENT,
                filename VARCHAR(255) NOT NULL,
                url VARCHAR(255) NOT NULL,
                taskId INT UNSIGNED NOT NULL,
                createdAt DATETIME NULL,
                updatedAt DATETIME NULL,
                PRIMARY KEY (id),
                KEY files_taskId (taskId)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
            // Thu tự id khớp với backend Node (admin=1, manager=2, client=3, developer=4)
            "INSERT IGNORE INTO roles (id, name) VALUES (1, 'admin'), (2, 'manager'), (3, 'client'), (4, 'developer')",
        ];
        foreach ($statements as $sql) {
            $pdo->exec($sql);
        }
    }
}
