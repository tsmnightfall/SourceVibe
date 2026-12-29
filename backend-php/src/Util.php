<?php

declare(strict_types=1);

namespace SourceVibe;

/**
 * Hàm tiện ích: định dạng ngày ISO 8601 (giống Sequelize), validate email,
 * chuẩn hoá giá trị ngày từ client.
 */
final class Util
{
    /**
     * Chuyển giá trị ngày/giờ từ MySQL (DATETIME, ví dụ "2026-10-09 08:00:00")
     * sang định dạng ISO 8601 UTC "2026-10-09T08:00:00.000Z" giống cách
     * Sequelize của backend Node trả về, để Angular render đúng.
     */
    public static function iso(?string $datetime): ?string
    {
        if ($datetime === null || $datetime === '') {
            return null;
        }
        $ts = strtotime($datetime);
        if ($ts === false) {
            return $datetime;
        }
        return date('Y-m-d\TH:i:s.000\Z', $ts);
    }

    public static function isValidEmail(string $email): bool
    {
        return filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
    }

    /**
     * Chuẩn hoá input ngày (chấp nhận "Y-m-d" hoặc chuỗi ISO 8601 đầy đủ)
     * về dạng "Y-m-d" để lưu cột DATE. Trả về null nếu không hợp lệ.
     */
    public static function normalizeDate($value): ?string
    {
        if (!is_string($value)) {
            return null;
        }
        if (preg_match('/^(\d{4})-(\d{2})-(\d{2})/', $value, $m)) {
            if (checkdate((int)$m[2], (int)$m[3], (int)$m[1])) {
                return $m[1] . '-' . $m[2] . '-' . $m[3];
            }
        }
        return null;
    }
}
