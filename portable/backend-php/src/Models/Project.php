<?php

declare(strict_types=1);

namespace SourceVibe\Models;

use SourceVibe\Database;
use SourceVibe\Util;

/**
 * Model bảng projects.
 */
final class Project
{
    /**
     * @return array<string, mixed>|null
     */
    public static function findById(int $id): ?array
    {
        $stmt = Database::pdo()->prepare('SELECT * FROM projects WHERE id = ?');
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        if (!$row) {
            return null;
        }
        return self::format($row);
    }

    /**
     * @param int[] $ids
     * @return array<int, array<string, mixed>> keyed by id
     */
    public static function findByIds(array $ids): array
    {
        if ($ids === []) {
            return [];
        }
        $placeholders = implode(',', array_fill(0, count($ids), '?'));
        $stmt = Database::pdo()->prepare("SELECT * FROM projects WHERE id IN ($placeholders)");
        $stmt->execute(array_values($ids));
        $out = [];
        foreach ($stmt->fetchAll() as $row) {
            $out[(int)$row['id']] = self::format($row);
        }
        return $out;
    }

    /**
     * Danh sách project của 1 owner, kèm thông tin owner
     * (giống Project.findAll include: 'owner' của backend Node).
     *
     * @return array<int, array<string, mixed>>
     */
    public static function listByOwner(int $ownerId): array
    {
        $stmt = Database::pdo()->prepare('SELECT * FROM projects WHERE ownerId = ? ORDER BY id');
        $stmt->execute([$ownerId]);
        $rows = $stmt->fetchAll();
        $ownerIds = array_unique(array_map(static function ($r) {
            return (int)$r['ownerId'];
        }, $rows));
        $owners = User::findByIds(array_values($ownerIds));

        return array_map(static function ($r) use ($owners) {
            $out = self::format($r);
            $out['owner'] = $owners[(int)$r['ownerId']] ?? null;
            return $out;
        }, $rows);
    }

    /**
     * @return array<string, mixed>
     */
    public static function create(string $name, ?string $description, int $ownerId): array
    {
        $now = date('Y-m-d H:i:s');
        $stmt = Database::pdo()->prepare(
            'INSERT INTO projects (name, description, ownerId, completed, createdAt, updatedAt)
             VALUES (?, ?, ?, 0, ?, ?)'
        );
        $stmt->execute([$name, $description, $ownerId, $now, $now]);
        return self::findById((int)Database::pdo()->lastInsertId()) ?? [
            'id' => 0,
            'name' => $name,
            'description' => $description,
            'ownerId' => $ownerId,
            'completed' => false,
        ];
    }

    /**
     * @param array<string, mixed> $fields Cho phép: name, description
     */
    public static function update(int $id, array $fields): void
    {
        $allowed = ['name', 'description'];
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
        Database::pdo()->prepare('UPDATE projects SET ' . implode(', ', $sets) . ' WHERE id = ?')
            ->execute($values);
    }

    public static function delete(int $id): void
    {
        Database::pdo()->prepare('DELETE FROM projects WHERE id = ?')->execute([$id]);
    }

    public static function setCompleted(int $id, bool $completed): void
    {
        Database::pdo()->prepare('UPDATE projects SET completed = ?, updatedAt = ? WHERE id = ?')
            ->execute([$completed ? 1 : 0, date('Y-m-d H:i:s'), $id]);
    }

    public static function count(): int
    {
        return (int)Database::pdo()->query('SELECT COUNT(*) AS c FROM projects')->fetch()['c'];
    }

    /** Cập nhật cờ completed khi task thay đổi (giống refreshProjectCompletion của Node). */
    public static function refreshCompletion(int $projectId): void
    {
        if ($projectId <= 0) {
            return;
        }
        $stmt = Database::pdo()->prepare(
            "SELECT COUNT(*) AS c FROM tasks WHERE projectId = ? AND status <> 'completed'"
        );
        $stmt->execute([$projectId]);
        self::setCompleted($projectId, (int)$stmt->fetch()['c'] === 0);
    }

    /**
     * @param array<string, mixed> $row
     * @return array<string, mixed>
     */
    private static function format(array $row): array
    {
        return [
            'id' => (int)$row['id'],
            'name' => $row['name'],
            'description' => $row['description'],
            'ownerId' => (int)$row['ownerId'],
            'completed' => (bool)$row['completed'],
            'createdAt' => Util::iso($row['createdAt'] ?? null),
            'updatedAt' => Util::iso($row['updatedAt'] ?? null),
        ];
    }
}
