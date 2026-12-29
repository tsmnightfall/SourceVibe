<?php

declare(strict_types=1);

namespace SourceVibe;

/**
 * JWT HS256 tương thích 1:1 với backend Node (jsonwebtoken):
 *  - secret lấy từ JWT_SECRET (mặc định SuperSecretKey123),
 *  - thời hạn 8 giờ (exp = iat + 8h),
 *  - payload đăng nhập: { id, role, roleId }; reset password: { id, type: 'reset' }.
 *
 * Nhờ dùng chung secret + thuật toán, token tạo từ backend Node
 * (cùng DB sourcevibe) vẫn đăng nhập được ở đây và ngược lại.
 */
final class Jwt
{
    public static function secret(): string
    {
        return (string)Config::get('JWT_SECRET', 'SuperSecretKey123');
    }

    /** Tạo token HS256. */
    public static function create(array $payload, int $ttlHours = 8): string
    {
        $now = time();
        $header = ['alg' => 'HS256', 'typ' => 'JWT'];
        $claims = array_merge($payload, ['iat' => $now, 'exp' => $now + $ttlHours * 3600]);

        $h = self::b64url((string)json_encode($header));
        $p = self::b64url((string)json_encode($claims));
        $s = self::b64url(hash_hmac('sha256', $h . '.' . $p, self::secret(), true));

        return $h . '.' . $p . '.' . $s;
    }

    /**
     * Xác thực token (chu ký + hạn dùng).
     * Trả về mảng claims hoặc null nếu token sai/hết hạn.
     */
    public static function verify(string $token): ?array
    {
        $parts = explode('.', $token);
        if (count($parts) !== 3) {
            return null;
        }
        [$h, $p, $s] = $parts;

        $expected = self::b64url(hash_hmac('sha256', $h . '.' . $p, self::secret(), true));
        if (!hash_equals($expected, $s)) {
            return null;
        }

        $json = base64_decode(strtr($p, '-_', '+/'), false);
        if ($json === false) {
            return null;
        }
        $claims = json_decode($json, true);
        if (!is_array($claims)) {
            return null;
        }
        if (isset($claims['exp']) && (int)$claims['exp'] < time()) {
            return null;
        }
        return $claims;
    }

    private static function b64url(string $data): string
    {
        return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
    }
}
