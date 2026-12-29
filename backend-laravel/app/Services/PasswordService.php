<?php

namespace App\Services;

/**
 * Hash mật khẩu dùng password_hash/bcrypt (chuẩn của PHP).
 *
 * Lưu ý khi dùng CHUNG DB sourcevibe với backend Node:
 * user tạo bằng backend Node bị hash bằng scrypt thì backend PHP
 * không verify được; cách xử lý thực tế là reset mật khẩu hoặc
 * tạo lại user (xem README).
 */
final class PasswordService
{
    public static function hash(string $password): string
    {
        return password_hash($password, PASSWORD_BCRYPT);
    }

    public static function verify(string $password, string $hash): bool
    {
        return password_verify($password, $hash);
    }
}
