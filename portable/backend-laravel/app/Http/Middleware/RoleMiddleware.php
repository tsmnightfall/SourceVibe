<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Kiểm tra vai trò theo claim 'role' trong JWT —
 * tương đương role.middleware.ts (Node).
 * Dùng: ->middleware('role:admin,manager')
 */
class RoleMiddleware
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $claims = $request->attributes->get('auth', []);
        $role = $claims['role'] ?? null;

        if ($role === null || !in_array($role, $roles, true)) {
            return response()->json(['success' => false, 'message' => 'Forbidden'], 403);
        }

        return $next($request);
    }
}
