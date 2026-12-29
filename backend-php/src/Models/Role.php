<?php

declare(strict_types=1);

namespace SourceVibe\Models;

use SourceVibe\Database;

/**
 * Model bảng roles (id, name). Không có timestamp (giống backend Node).
 */
final class Role
{
    public static function findById(int $id): ?array
    {
        $stmt = Database::pdo()->prepare('SELECT id, name FROM roles WHERE id = ?');
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        if (!$row) {
            return null;
        }
        return ['id' => (int)$row['id'], 'name' => $row['name']];
    }

    public static function findByName(string $name): ?array
    {
        $stmt = Database::pdo()->prepare('SELECT id, name FROM roles WHERE name = ?');
        $stmt->execute([$name]);
        $row = $stmt->fetch();
        if (!$row) {
            return null;
        }
        return ['id' => (int)$row['id'], 'name' => $row['name']];
    }

    public static function nameById(int $id): ?string
    {
        $role = self::findById($id);
        return $role === null ? null : $role['name'];
    }

    /** @return array<int, array{id:int, name:string}> */
    public static function all(): array
    {
        $rows = Database::pdo()->query('SELECT id, name FROM roles ORDER BY id')->fetchAll();
        return array_map(static function ($r) {
            return ['id' => (int)$r['id'], 'name' => $r['name']];
        }, $rows);
    }
}
