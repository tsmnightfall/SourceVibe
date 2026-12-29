<?php

declare(strict_types=1);

namespace SourceVibe\Controllers;

use SourceVibe\Auth;
use SourceVibe\Jwt;
use SourceVibe\Models\Role;
use SourceVibe\Models\User;
use SourceVibe\Password;
use SourceVibe\Request;
use SourceVibe\Response;
use SourceVibe\Util;

/**
 * /api/auth/* — logic 1:1 với auth.controller.ts + auth.service.ts (Node).
 */
final class AuthController
{
    /** POST /api/auth/register */
    public static function register(Request $req): void
    {
        $name = trim((string)$req->input('name', ''));
        $email = trim((string)$req->input('email', ''));
        $password = (string)$req->input('password', '');

        $errors = [];
        if ($name === '') {
            $errors[] = ['msg' => 'name is required', 'param' => 'name', 'location' => 'body'];
        }
        if (!Util::isValidEmail($email)) {
            $errors[] = ['msg' => 'email is not a valid email', 'param' => 'email', 'location' => 'body'];
        }
        if (strlen($password) < 6) {
            $errors[] = ['msg' => 'password must be at least 6 characters', 'param' => 'password', 'location' => 'body'];
        }
        if ($errors !== []) {
            Response::validation($errors);
        }

        if (User::findByEmail($email) !== null) {
            Response::error('Email already exists', 409);
        }

        // Register công khai luôn dùng vai trò 'client' (fallback id 2 — manager),
        // đúng hành vi mặc định của backend Node.
        $role = Role::findByName('client') ?? Role::findById(2);
        $roleId = $role === null ? 2 : (int)$role['id'];

        $user = User::create($name, $email, Password::hash($password), $roleId);
        Response::json(
            ['id' => $user['id'], 'name' => $user['name'], 'email' => $user['email']],
            201
        );
    }

    /** POST /api/auth/login */
    public static function login(Request $req): void
    {
        $email = trim((string)$req->input('email', ''));
        $password = (string)$req->input('password', '');

        $errors = [];
        if (!Util::isValidEmail($email)) {
            $errors[] = ['msg' => 'email is not a valid email', 'param' => 'email', 'location' => 'body'];
        }
        if ($password === '') {
            $errors[] = ['msg' => 'password is required', 'param' => 'password', 'location' => 'body'];
        }
        if ($errors !== []) {
            Response::validation($errors);
        }

        $userRaw = User::findByEmailRaw($email);
        if ($userRaw === null || !Password::verify($password, (string)$userRaw['password'])) {
            Response::error('Invalid credentials', 401);
        }
        $user = User::findById((int)$userRaw['id']);
        if ($user === null) {
            Response::error('Invalid credentials', 401);
        }

        $roleName = Role::nameById((int)$user['roleId']) ?? 'client';
        $token = Jwt::create([
            'id' => (int)$user['id'],
            'role' => $roleName,
            'roleId' => (int)$user['roleId'],
        ]);

        Response::json([
            'token' => $token,
            'user' => [
                'id' => (int)$user['id'],
                'name' => $user['name'],
                'email' => $user['email'],
                'role' => $roleName,
                'roleId' => (int)$user['roleId'],
            ],
        ]);
    }

    /** GET /api/auth/me */
    public static function me(Request $req): void
    {
        $user = Auth::guard($req);
        $fresh = User::findById((int)$user['id']);
        if ($fresh === null) {
            Response::error('User not found', 404);
        }
        Response::json([
            'id' => $fresh['id'],
            'name' => $fresh['name'],
            'email' => $fresh['email'],
            'roleId' => $fresh['roleId'],
            'role' => $fresh['role'],
        ]);
    }

    /** PUT /api/auth/me */
    public static function updateProfile(Request $req): void
    {
        $user = Auth::guard($req);

        $fields = [];
        $email = $req->input('email');
        $name = $req->input('name');

        if ($email !== null && $email !== '') {
            if (!Util::isValidEmail((string)$email)) {
                Response::validation([
                    ['msg' => 'email is not a valid email', 'param' => 'email', 'location' => 'body'],
                ]);
            }
            $existing = User::findByEmail((string)$email);
            if ($existing !== null && (int)$existing['id'] !== (int)$user['id']) {
                Response::error('Email already in use', 409);
            }
            $fields['email'] = (string)$email;
        }
        if ($name !== null && $name !== '') {
            if (trim((string)$name) === '') {
                Response::validation([
                    ['msg' => 'name is required', 'param' => 'name', 'location' => 'body'],
                ]);
            }
            $fields['name'] = (string)$name;
        }

        User::update((int)$user['id'], $fields);
        $fresh = User::findById((int)$user['id']);
        Response::json([
            'id' => $fresh['id'],
            'name' => $fresh['name'],
            'email' => $fresh['email'],
        ]);
    }

    /** POST /api/auth/forgot */
    public static function forgot(Request $req): void
    {
        $email = trim((string)$req->input('email', ''));
        if (!Util::isValidEmail($email)) {
            Response::validation([
                ['msg' => 'email is not a valid email', 'param' => 'email', 'location' => 'body'],
            ]);
        }
        $user = User::findByEmail($email);
        if ($user === null) {
            Response::error('User not found', 404);
        }
        $token = Jwt::create(['id' => (int)$user['id'], 'type' => 'reset']);
        Response::json(['token' => $token]);
    }

    /** POST /api/auth/verify-reset-token */
    public static function verifyResetToken(Request $req): void
    {
        $token = (string)$req->input('token', '');
        if ($token === '') {
            Response::validation([
                ['msg' => 'token is required', 'param' => 'token', 'location' => 'body'],
            ]);
        }
        $claims = Jwt::verify($token);
        if ($claims === null || ($claims['type'] ?? null) !== 'reset') {
            Response::error('Invalid or expired token', 400);
        }
        Response::json(['valid' => true, 'userId' => (int)$claims['id']]);
    }

    /** POST /api/auth/reset */
    public static function reset(Request $req): void
    {
        $token = (string)$req->input('token', '');
        $newPassword = (string)$req->input('newPassword', '');
        $email = $req->input('email');

        $errors = [];
        if ($token === '') {
            $errors[] = ['msg' => 'token is required', 'param' => 'token', 'location' => 'body'];
        }
        if (strlen($newPassword) < 6) {
            $errors[] = ['msg' => 'newPassword must be at least 6 characters', 'param' => 'newPassword', 'location' => 'body'];
        }
        if ($errors !== []) {
            Response::validation($errors);
        }

        $claims = Jwt::verify($token);
        if ($claims === null || ($claims['type'] ?? null) !== 'reset') {
            Response::error('Invalid or expired token', 400);
        }
        $user = User::findById((int)$claims['id']);
        if ($user === null) {
            Response::error('Invalid or expired token', 400);
        }
        if ($email !== null && $email !== '' && $user['email'] !== $email) {
            Response::error('Email mismatch', 400);
        }

        User::update((int)$user['id'], ['password' => Password::hash($newPassword)]);
        Response::ok('Password reset');
    }

    /** POST /api/auth/change-password */
    public static function changePassword(Request $req): void
    {
        $user = Auth::guard($req);

        $oldPassword = (string)$req->input('oldPassword', '');
        $newPassword = (string)$req->input('newPassword', '');

        $errors = [];
        if ($oldPassword === '') {
            $errors[] = ['msg' => 'oldPassword is required', 'param' => 'oldPassword', 'location' => 'body'];
        }
        if (strlen($newPassword) < 6) {
            $errors[] = ['msg' => 'newPassword must be at least 6 characters', 'param' => 'newPassword', 'location' => 'body'];
        }
        if ($errors !== []) {
            Response::validation($errors);
        }

        $userRaw = User::findByIdRaw((int)$user['id']);
        if ($userRaw === null || !Password::verify($oldPassword, (string)$userRaw['password'])) {
            Response::error('Invalid current password', 401);
        }
        User::update((int)$user['id'], ['password' => Password::hash($newPassword)]);
        Response::ok('Password changed');
    }
}
