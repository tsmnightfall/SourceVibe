<?php

declare(strict_types=1);

namespace SourceVibe\Models;

use SourceVibe\Database;
use SourceVibe\Util;

/**
 * Model bảng comments (kèm quan hệ author).
 */
final class Comment
{
    /**
     * @return array<int, array<string, mixed>>
     */
    public static function findByTask(int $taskId): array
    {
        $grouped = self::groupByTaskIds([$taskId]);
        return $grouped[$taskId] ?? [];
    }

    /**
     * @return array<string, mixed>|null
     */
    public static function findById(int $id, bool $withAuthor = true): ?array
    {
        $stmt = Database::pdo()->prepare('SELECT * FROM comments WHERE id = ?');
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        if (!$row) {
            return null;
        }
        $out = self::format($row);
        if ($withAuthor && $row['authorId'] !== null) {
            $out['author'] = User::findById((int)$row['authorId']);
        }
        return $out;
    }

    /**
     * Lấy comments của nhiều task, group theo taskId, kèm author (batch).
     *
     * @param int[] $taskIds
     * @return array<int, array<int, array<string, mixed>>> keyed by taskId
     */
    public static function groupByTaskIds(array $taskIds): array
    {
        if ($taskIds === []) {
            return [];
        }
        $placeholders = implode(',', array_fill(0, count($taskIds), '?'));
        $stmt = Database::pdo()->prepare(
            "SELECT * FROM comments WHERE taskId IN ($placeholders) ORDER BY id"
        );
        $stmt->execute(array_values($taskIds));

        $rows = $stmt->fetchAll();
        $authorIds = array_unique(array_filter(array_map(static function ($r) {
            return $r['authorId'] === null ? null : (int)$r['authorId'];
        }, $rows)));
        $authors = User::findByIds(array_values($authorIds));

        $grouped = [];
        foreach ($rows as $r) {
            $out = self::format($r);
            $out['author'] = $r['authorId'] === null ? null : ($authors[(int)$r['authorId']] ?? null);
            $grouped[(int)$r['taskId']][] = $out;
        }
        return $grouped;
    }

    /**
     * @return array<string, mixed>
     */
    public static function create(string $body, int $taskId, int $authorId): array
    {
        $now = date('Y-m-d H:i:s');
        $stmt = Database::pdo()->prepare(
            'INSERT INTO comments (body, taskId, authorId, createdAt, updatedAt)
             VALUES (?, ?, ?, ?, ?)'
        );
        $stmt->execute([$body, $taskId, $authorId, $now, $now]);
        return self::findById((int)Database::pdo()->lastInsertId(), false) ?? [];
    }

    public static function delete(int $id): void
    {
        Database::pdo()->prepare('DELETE FROM comments WHERE id = ?')->execute([$id]);
    }

    public static function deleteByTask(int $taskId): void
    {
        Database::pdo()->prepare('DELETE FROM comments WHERE taskId = ?')->execute([$taskId]);
    }

    public static function count(): int
    {
        return (int)Database::pdo()->query('SELECT COUNT(*) AS c FROM comments')->fetch()['c'];
    }

    /**
     * @param array<string, mixed> $row
     * @return array<string, mixed>
     */
    private static function format(array $row): array
    {
        return [
            'id' => (int)$row['id'],
            'body' => $row['body'],
            'taskId' => (int)$row['taskId'],
            'authorId' => $row['authorId'] === null ? null : (int)$row['authorId'],
            'createdAt' => Util::iso($row['createdAt'] ?? null),
            'updatedAt' => Util::iso($row['updatedAt'] ?? null),
        ];
    }
}
