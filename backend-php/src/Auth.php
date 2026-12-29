<?php

declare(strict_types=1);

namespace SourceVibe;

use SourceVibe\Models\User;

/**
 * Guard xác thực + phân quyền, tương đương auth.middleware.ts
 * và role.middleware.ts của backend Node.
 */
final class Auth
{
    /**
     * Xác thực token Bearer và (tuỳ chọn) kiểm tra vai trò.
     * Nếu sai sẽ Response::error() và chấm dứt request (401/403).
     *
     * @param string[] $allowedRoles Ví dụ ['admin', 'manager']. Rỗng = chỉ cần đăng nhập.
     * @return array Dòng user từ DB (đã định dạng).
     */
    public static function guard(Request $request, array $allowedRoles = []): array
    {
        if ($request->bearerToken === '') {
            Response::error('Unauthorized', 401);
        }

        $claims = Jwt::verify($request->bearerToken);
        if ($claims === null || empty($claims['id'])) {
            Response::error('Invalid token', 401);
        }

        $user = User::findById((int)$claims['id']);
        if ($user === null) {
            Response::error('Invalid token', 401);
        }

        $request->authClaims = $claims;

        // Kiểm tra role theo claim trong JWT (đúng hành vi của requireRole phía Node)
        if ($allowedRoles !== []) {
            $roleName = isset($claims['role']) ? (string)$claims['role'] : null;
            if ($roleName === null || !in_array($roleName, $allowedRoles, true)) {
                Response::error('Forbidden', 403);
            }
        }

        return $user;
    }
}
