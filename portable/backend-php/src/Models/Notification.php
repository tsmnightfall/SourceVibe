<?php

declare(strict_types=1);

namespace SourceVibe\Models;

use SourceVibe\Database;

/**
 * Model bảng notifications (frontend hiện chỉ dùng số lượng trong dashboard).
 */
final class Notification
{
    public static function count(): int
    {
        return (int)Database::pdo()->query('SELECT COUNT(*) AS c FROM notifications')->fetch()['c'];
    }
}
