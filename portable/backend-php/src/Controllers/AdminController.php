<?php

declare(strict_types=1);

namespace SourceVibe\Controllers;

use SourceVibe\Auth;
use SourceVibe\Models\Role;
use SourceVibe\Models\User;
use SourceVibe\Password;
use SourceVibe\Request;
use SourceVibe\Response;
use SourceVibe\Util;

/**
 * /api/admin/* — logic 1:1 với admin.controller.ts (Node).
 * Phân quyền tầng bậc: chỉ quản lý được user có roleId LỚN hơn mình
 * (roleId nhỏ = quyền cao: 1=admin, 2=manager, 3=client, 4=developer).
 */
final class AdminController
{
    /** GET /api/admin/users (admin, manager) */
    public static function listUsers(Request $req): void
    {
        Auth::guard($req, ['admin', 'manager']);
        Response::json(User::all());
    }

    /** POST /api/admin/users (admin) */
    public static function createUser(Request $req): void
    {
        $current = Auth::guard($req, ['admin']);

        $name = trim((string)$req->input('name', ''));
        $email = trim((string)$req->input('email', ''));
        $password = (string)$req->input('password', '');

        // Number(roleId) || 2 — đúng cách Node xử lý giá trị thiếu
        $roleIdRaw = $req->input('roleId');
        $roleId = is_numeric($roleIdRaw) && (int)$roleIdRaw > 0 ? (int)$roleIdRaw : 2;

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

        if ($roleId <= (int)$current['roleId']) {
            Response::error('Cannot assign this role', 403);
        }
        if (User::findByEmail($email) !== null) {
            Response::error('Email already exists', 409);
        }

        $user = User::create($name, $email, Password::hash($password), $roleId);
        Response::json(
            ['id' => $user['id'], 'name' => $user['name'], 'email' => $user['email']],
            201
        );
    }

    /** DELETE /api/admin/users/{id} (admin) */
    public static function deleteUser(array $params, Request $req): void
    {
        $current = Auth::guard($req, ['admin']);
        $target = User::findById($params['id']);
        if ($target === null) {
            Response::error('User not found', 404);
        }
        if ((int)$target['roleId'] <= (int)$current['roleId']) {
            Response::error('Cannot delete this user', 403);
        }
        User::delete($params['id']);
        Response::success();
    }

    /** GET /api/admin/roles (admin, manager) */
    public static function listRoles(Request $req): void
    {
        Auth::guard($req, ['admin', 'manager']);
        Response::json(Role::all());
    }

    /** PUT /api/admin/users/{id}/role (admin) */
    public static function updateUserRole(array $params, Request $req): void
    {
        $current = Auth::guard($req, ['admin']);

        $newRoleIdRaw = $req->input('roleId');
        if (!is_numeric($newRoleIdRaw)) {
            Response::error('Invalid roleId', 400);
        }
        $newRoleId = (int)$newRoleIdRaw;

        $target = User::findById($params['id']);
        if ($target === null) {
            Response::error('User not found', 404);
        }
        if ((int)$target['roleId'] <= (int)$current['roleId']) {
            Response::error('Cannot change role for this user', 403);
        }
        if (!((int)$current['roleId'] < $newRoleId)) {
            Response::error('Cannot assign this role', 403);
        }

        User::update($params['id'], ['roleId' => $newRoleId]);
        Response::json(['id' => (int)$target['id'], 'roleId' => $newRoleId]);
    }
}
