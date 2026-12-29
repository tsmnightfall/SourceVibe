<?php

namespace App\Http\Controllers;

use App\Http\Support\ApiResponse;
use App\Models\Role;
use App\Models\User;
use App\Services\JwtService;
use App\Services\PasswordService;
use Illuminate\Http\Request;

/**
 * /api/auth/* — logic 1:1 với auth.controller.ts + auth.service.ts (Node).
 */
class AuthController extends Controller
{
    /** POST /api/auth/register */
    public function register(Request $request)
    {
        $name = trim((string) $request->input('name', ''));
        $email = trim((string) $request->input('email', ''));
        $password = (string) $request->input('password', '');

        $errors = [];
        if ($name === '') {
            $errors[] = ['msg' => 'name is required', 'param' => 'name', 'location' => 'body'];
        }
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $errors[] = ['msg' => 'email is not a valid email', 'param' => 'email', 'location' => 'body'];
        }
        if (strlen($password) < 6) {
            $errors[] = ['msg' => 'password must be at least 6 characters', 'param' => 'password', 'location' => 'body'];
        }
        if ($errors !== []) {
            return ApiResponse::validation($errors);
        }

        if (User::where('email', $email)->exists()) {
            return ApiResponse::error('Email already exists', 409);
        }

        // Register công khai luôn dùng vai trò 'client' (fallback id 2 — manager),
        // đúng hành vi mặc định của backend Node.
        $role = Role::where('name', 'client')->first() ?? Role::find(2);
        $roleId = $role ? (int) $role->id : 2;

        $user = User::create([
            'name' => $name,
            'email' => $email,
            'password' => PasswordService::hash($password),
            'roleId' => $roleId,
        ]);

        return ApiResponse::success(
            ['id' => (int) $user->id, 'name' => $user->name, 'email' => $user->email],
            201
        );
    }

    /** POST /api/auth/login */
    public function login(Request $request)
    {
        $email = trim((string) $request->input('email', ''));
        $password = (string) $request->input('password', '');

        $errors = [];
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $errors[] = ['msg' => 'email is not a valid email', 'param' => 'email', 'location' => 'body'];
        }
        if ($password === '') {
            $errors[] = ['msg' => 'password is required', 'param' => 'password', 'location' => 'body'];
        }
        if ($errors !== []) {
            return ApiResponse::validation($errors);
        }

        $user = User::where('email', $email)->first();
        if ($user === null || !PasswordService::verify($password, $user->password)) {
            return ApiResponse::error('Invalid credentials', 401);
        }

        $roleName = $user->role?->name ?? 'client';
        $token = JwtService::create([
            'id' => (int) $user->id,
            'role' => $roleName,
            'roleId' => (int) $user->roleId,
        ]);

        return ApiResponse::success([
            'token' => $token,
            'user' => [
                'id' => (int) $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $roleName,
                'roleId' => (int) $user->roleId,
            ],
        ]);
    }

    /** GET /api/auth/me */
    public function me(Request $request)
    {
        $claims = $this->authClaims($request);
        $user = User::with('role:id,name')
            ->select('id', 'name', 'email', 'roleId')
            ->find($claims['id'] ?? 0);
        if ($user === null) {
            return ApiResponse::error('User not found', 404);
        }

        return ApiResponse::success($user);
    }

    /** PUT /api/auth/me */
    public function updateProfile(Request $request)
    {
        $claims = $this->authClaims($request);
        $fields = [];

        if ($request->has('email') && $request->input('email') !== null && $request->input('email') !== '') {
            if (!filter_var((string) $request->input('email'), FILTER_VALIDATE_EMAIL)) {
                return ApiResponse::validation([
                    ['msg' => 'email is not a valid email', 'param' => 'email', 'location' => 'body'],
                ]);
            }
            $existing = User::where('email', $request->input('email'))->first();
            if ($existing !== null && (int) $existing->id !== (int) $claims['id']) {
                return ApiResponse::error('Email already in use', 409);
            }
            $fields['email'] = (string) $request->input('email');
        }
        if ($request->has('name') && $request->input('name') !== null && $request->input('name') !== '') {
            if (trim((string) $request->input('name')) === '') {
                return ApiResponse::validation([
                    ['msg' => 'name is required', 'param' => 'name', 'location' => 'body'],
                ]);
            }
            $fields['name'] = (string) $request->input('name');
        }

        $user = User::find($claims['id'] ?? 0);
        if ($user === null) {
            return ApiResponse::error('User not found', 404);
        }
        if ($fields !== []) {
            $user->update($fields);
        }

        return ApiResponse::success([
            'id' => (int) $user->id,
            'name' => $user->name,
            'email' => $user->email,
        ]);
    }

    /** POST /api/auth/forgot */
    public function forgot(Request $request)
    {
        $email = trim((string) $request->input('email', ''));
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return ApiResponse::validation([
                ['msg' => 'email is not a valid email', 'param' => 'email', 'location' => 'body'],
            ]);
        }
        $user = User::where('email', $email)->first();
        if ($user === null) {
            return ApiResponse::error('User not found', 404);
        }
        $token = JwtService::create(['id' => (int) $user->id, 'type' => 'reset']);

        return ApiResponse::success(['token' => $token]);
    }

    /** POST /api/auth/verify-reset-token */
    public function verifyResetToken(Request $request)
    {
        $token = (string) $request->input('token', '');
        if ($token === '') {
            return ApiResponse::validation([
                ['msg' => 'token is required', 'param' => 'token', 'location' => 'body'],
            ]);
        }
        $claims = JwtService::verify($token);
        if ($claims === null || ($claims['type'] ?? null) !== 'reset') {
            return ApiResponse::error('Invalid or expired token', 400);
        }

        return ApiResponse::success(['valid' => true, 'userId' => (int) $claims['id']]);
    }

    /** POST /api/auth/reset */
    public function reset(Request $request)
    {
        $token = (string) $request->input('token', '');
        $newPassword = (string) $request->input('newPassword', '');
        $email = $request->input('email');

        $errors = [];
        if ($token === '') {
            $errors[] = ['msg' => 'token is required', 'param' => 'token', 'location' => 'body'];
        }
        if (strlen($newPassword) < 6) {
            $errors[] = ['msg' => 'newPassword must be at least 6 characters', 'param' => 'newPassword', 'location' => 'body'];
        }
        if ($errors !== []) {
            return ApiResponse::validation($errors);
        }

        $claims = JwtService::verify($token);
        if ($claims === null || ($claims['type'] ?? null) !== 'reset') {
            return ApiResponse::error('Invalid or expired token', 400);
        }
        $user = User::find((int) $claims['id']);
        if ($user === null) {
            return ApiResponse::error('Invalid or expired token', 400);
        }
        if ($email !== null && $email !== '' && $user->email !== $email) {
            return ApiResponse::error('Email mismatch', 400);
        }

        $user->update(['password' => PasswordService::hash($newPassword)]);

        return ApiResponse::message('Password reset');
    }

    /** POST /api/auth/change-password */
    public function changePassword(Request $request)
    {
        $claims = $this->authClaims($request);
        $oldPassword = (string) $request->input('oldPassword', '');
        $newPassword = (string) $request->input('newPassword', '');

        $errors = [];
        if ($oldPassword === '') {
            $errors[] = ['msg' => 'oldPassword is required', 'param' => 'oldPassword', 'location' => 'body'];
        }
        if (strlen($newPassword) < 6) {
            $errors[] = ['msg' => 'newPassword must be at least 6 characters', 'param' => 'newPassword', 'location' => 'body'];
        }
        if ($errors !== []) {
            return ApiResponse::validation($errors);
        }

        $user = User::find($claims['id'] ?? 0);
        if ($user === null) {
            return ApiResponse::error('User not found', 404);
        }
        if (!PasswordService::verify($oldPassword, $user->password)) {
            return ApiResponse::error('Invalid current password', 401);
        }

        $user->update(['password' => PasswordService::hash($newPassword)]);

        return ApiResponse::message('Password changed');
    }
}
