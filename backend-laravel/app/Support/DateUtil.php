<?php

namespace App\Support;

/**
 * Chuẩn hoá input ngày từ client (chấp nhận "Y-m-d" hoặc ISO 8601 đầy đủ)
 * về dạng "Y-m-d" để lưu cột DATE — tương đương cách backend Node
 * nhận dueDate (isISO8601) rồi lưu vào cột DATE.
 */
final class DateUtil
{
    public static function normalizeDate($value): ?string
    {
        if (!is_string($value)) {
            return null;
        }
        if (preg_match('/^(\d{4})-(\d{2})-(\d{2})/', $value, $m)) {
            if (checkdate((int) $m[2], (int) $m[3], (int) $m[1])) {
                return $m[1].'-'.$m[2].'-'.$m[3];
            }
        }

        return null;
    }
}
