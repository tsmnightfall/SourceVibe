<?php

declare(strict_types=1);

namespace SourceVibe\Models;

use SourceVibe\Database;
use SourceVibe\Util;

/**
 * Model bảng users. Cột trong DB là camelCase (do Sequelize tạo):
 * id, name, email, password, roleId, createdAt, updatedAt.
 *
 * Mọi nơi đều KHÔNG trả về cột password ra JSON.
 */
final class User
{
    /**
     * @return array<string, mixed>|null
     */
    public static function findById(int $id): ?array
    {
        $row = self::findByIdRaw($id);
        if ($row === null) {
            return null;
        }
        return self::format($row);
    }

    /**
     * Lấy row NGUYÊN (chưa định dạng) — chỉ dùng nội bộ (vd verify mật khẩu).
     * Không dùng để trả JSON ra ngoài.
     *
     * @return array<string, mixed>|null
     */
    public static function findByIdRaw(int $id): ?array
    {
        $stmt = Database::pdo()->prepare('SELECT * FROM users WHERE id = ?');
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    /**
     * @return array<string, mixed>|null
     */
    public static function findByEmail(string $email): ?array
    {
        $row = self::findByEmailRaw($email);
        if ($row === null) {
            return null;
        }
        return self::format($row);
    }

    /**
     * Lấy row NGUYÊN theo email (dùng nội bộ để verify mật khẩu).
     *
     * @return array<string, mixed>|null
     */
    public static function findByEmailRaw(string $email): ?array
    {
        $stmt = Database::pdo()->prepare('SELECT * FROM users WHERE email = ?');
        $stmt->execute([$email]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    /**
     * Lấy nhiều user theo id (để join assignee/batch queries).
     *
     * @param int[] $ids
     * @return array<int, array<string, mixed>> keyed by id
     */
    public static function findByIds(array $ids): array
    {
        if ($ids === []) {
            return [];
        }
        $placeholders = implode(',', array_fill(0, count($ids), '?'));
        $stmt = Database::pdo()->prepare("SELECT * FROM users WHERE id IN ($placeholders)");
        $stmt->execute(array_values($ids));
        $out = [];
        foreach ($stmt->fetchAll() as $row) {
            $out[(int)$row['id']] = self::format($row);
        }
        return $out;
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public static function all(): array
    {
        $rows = Database::pdo()->query('SELECT * FROM users ORDER BY id')->fetchAll();
        return array_map(static function ($r) {
            return self::format($r);
        }, $rows);
    }

    /**
     * @return array<string, mixed>
     */
    public static function create(string $name, string $email, string $passwordHash, int $roleId): array
    {
        $now = date('Y-m-d H:i:s');
        $stmt = Database::pdo()->prepare(
            'INSERT INTO users (name, email, password, roleId, createdAt, updatedAt)
             VALUES (?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([$name, $email, $passwordHash, $roleId, $now, $now]);
        return self::findById((int)Database::pdo()->lastInsertId()) ?? [
            'id' => 0,
            'name' => $name,
            'email' => $email,
            'roleId' => $roleId,
        ];
    }

    /**
     * @param array<string, mixed> $fields Các field cho phép: name, email, password, roleId
     */
    public static function update(int $id, array $fields): void
    {
        $allowed = ['name', 'email', 'password', 'roleId'];
        $sets = [];
        $values = [];
        foreach ($fields as $key => $value) {
            if (in_array($key, $allowed, true)) {
                $sets[] = "$key = ?";
                $values[] = $value;
            }
        }
        if ($sets === []) {
            return;
        }
        $sets[] = 'updatedAt = ?';
        $values[] = date('Y-m-d H:i:s');
        $values[] = $id;
        $sql = 'UPDATE users SET ' . implode(', ', $sets) . ' WHERE id = ?';
        Database::pdo()->prepare($sql)->execute($values);
    }

    public static function delete(int $id): void
    {
        Database::pdo()->prepare('DELETE FROM users WHERE id = ?')->execute([$id]);
    }

    public static function count(): int
    {
        return (int)Database::pdo()->query('SELECT COUNT(*) AS c FROM users')->fetch()['c'];
    }

    /**
     * Định dạng row DB → JSON shape giống backend Node
     * (bỏ cột password, kèm role: {name}).
     *
     * @param array<string, mixed> $row
     * @return array<string, mixed>
     */
    private static function format(array $row): array
    {
        $roleId = (int)$row['roleId'];
        return [
            'id' => (int)$row['id'],
            'name' => $row['name'],
            'email' => $row['email'],
            'roleId' => $roleId,
            'role' => self::roleObject($roleId),
            'createdAt' => Util::iso($row['createdAt'] ?? null),
            'updatedAt' => Util::iso($row['updatedAt'] ?? null),
        ];
    }

    /** @return array{name:string}|null */
    private static function roleObject(int $roleId): ?array
    {
        $name = Role::nameById($roleId);
        return $name === null ? null : ['name' => $name];
    }
}
