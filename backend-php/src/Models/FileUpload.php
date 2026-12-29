<?php

declare(strict_types=1);

namespace SourceVibe\Models;

use SourceVibe\Database;
use SourceVibe\Util;

/**
 * Model bảng files (file đính kèm task).
 */
final class FileUpload
{
    /**
     * @return array<string, mixed>
     */
    public static function create(int $taskId, string $filename, string $url): array
    {
        $now = date('Y-m-d H:i:s');
        $stmt = Database::pdo()->prepare(
            'INSERT INTO files (filename, url, taskId, createdAt, updatedAt)
             VALUES (?, ?, ?, ?, ?)'
        );
        $stmt->execute([$filename, $url, $taskId, $now, $now]);
        $id = (int)Database::pdo()->lastInsertId();
        return [
            'id' => $id,
            'filename' => $filename,
            'url' => $url,
            'taskId' => $taskId,
            'createdAt' => Util::iso($now),
            'updatedAt' => Util::iso($now),
        ];
    }

    public static function deleteByTask(int $taskId): void
    {
        Database::pdo()->prepare('DELETE FROM files WHERE taskId = ?')->execute([$taskId]);
    }
}
