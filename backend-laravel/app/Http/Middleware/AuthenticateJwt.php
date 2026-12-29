<?php

namespace App\Http\Middleware;

use App\Services\JwtService;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Verify token Bearer (JWT HS256) — tương đương auth.middleware.ts (Node).
 * Đặt claims vào $request->attributes['auth'] để controller dùng.
 */
class AuthenticateJwt
{
    public function handle(Request $request, Closure $next): Response
    {
        $header = (string) $request->header('Authorization', '');

        if (!str_starts_with($header, 'Bearer ')) {
            return response()->json(['success' => false, 'message' => 'Unauthorized'], 401);
        }

        $claims = JwtService::verify(substr($header, 7));
        if ($claims === null || empty($claims['id'])) {
            return response()->json(['success' => false, 'message' => 'Invalid token'], 401);
        }

        $request->attributes->set('auth', $claims);

        return $next($request);
    }
}
