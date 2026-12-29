<?php

declare(strict_types=1);

namespace SourceVibe;

/**
 * Hash mật khẩu dùng password_hash/bcrypt (chuẩn của PHP).
 *
 * Lưu ý khi dùng CHUNG DB sourcevibe với backend Node:
 *  - User TẠO MỚI bằng backend PHP (bcrypt) có thể đăng nhập bằng
 *    backend PHP bình thường.
 *  - User tạo bằng backend Node bị hash bằng scrypt (`salt:hashHex`)
 *    thì backend PHP không verify được (pure-PHP scrypt N=16384 quá chậm
 *    để chạy trong request). Với những user này, cách xử lý thực tế là
 *    reset mật khẩu hoặc tạo lại user.
 */
final class Password
{
    public static function hash(string $password): string
    {
        return password_hash($password, PASSWORD_BCRYPT);
    }

    public static function verify(string $password, string $storedHash): bool
    {
        return password_verify($password, $storedHash);
    }
}
