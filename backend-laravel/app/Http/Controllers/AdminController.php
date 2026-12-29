<?php

namespace App\Http\Controllers;

use App\Http\Support\ApiResponse;
use App\Models\Role;
use App\Models\User;
use App\Services\PasswordService;
use Illuminate\Http\Request;

/**
 * /api/admin/* — logic 1:1 với admin.controller.ts (Node).
 * Phân quyền tầng bậc: chỉ quản lý được user có roleId LỚN hơn mình
 * (roleId nhỏ = quyền cao: 1=admin, 2=manager, 3=client, 4=developer).
 */
class AdminController extends Controller
{
    /** GET /api/admin/users (admin, manager) */
    public function listUsers(Request $request)
    {
        $users = User::with('role:id,name')
            ->select('id', 'name', 'email', 'roleId')
            ->orderBy('id')
            ->get();

        return ApiResponse::success($users);
    }

    /** POST /api/admin/users (admin) */
    public function createUser(Request $request)
    {
        $claims = $this->authClaims($request);
        $current = User::find($claims['id'] ?? 0);
        if ($current === null) {
            return ApiResponse::error('Current user not found', 401);
        }

        $name = trim((string) $request->input('name', ''));
        $email = trim((string) $request->input('email', ''));
        $password = (string) $request->input('password', '');

        // Number(roleId) || 2 — đúng cách Node xử lý giá trị thiếu
        $roleIdRaw = $request->input('roleId');
        $roleId = (is_numeric($roleIdRaw) && (int) $roleIdRaw > 0) ? (int) $roleIdRaw : 2;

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

        if ($roleId <= (int) $current->roleId) {
            return ApiResponse::error('Cannot assign this role', 403);
        }
        if (User::where('email', $email)->exists()) {
            return ApiResponse::error('Email already exists', 409);
        }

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

    /** DELETE /api/admin/users/{id} (admin) */
    public function deleteUser(Request $request, int $id)
    {
        $claims = $this->authClaims($request);
        $current = User::find($claims['id'] ?? 0);
        if ($current === null) {
            return ApiResponse::error('Current user not found', 401);
        }

        $target = User::find($id);
        if ($target === null) {
            return ApiResponse::error('User not found', 404);
        }
        if ((int) $target->roleId <= (int) $current->roleId) {
            return ApiResponse::error('Cannot delete this user', 403);
        }

        $target->delete();

        return ApiResponse::success();
    }

    /** GET /api/admin/roles (admin, manager) */
    public function listRoles(Request $request)
    {
        $roles = Role::orderBy('id')->get(['id', 'name']);

        return ApiResponse::success($roles);
    }

    /** PUT /api/admin/users/{id}/role (admin) */
    public function updateUserRole(Request $request, int $id)
    {
        $claims = $this->authClaims($request);
        $current = User::find($claims['id'] ?? 0);
        if ($current === null) {
            return ApiResponse::error('Current user not found', 401);
        }

        $newRoleIdRaw = $request->input('roleId');
        if (!is_numeric($newRoleIdRaw)) {
            return ApiResponse::error('Invalid roleId', 400);
        }
        $newRoleId = (int) $newRoleIdRaw;

        $target = User::find($id);
        if ($target === null) {
            return ApiResponse::error('User not found', 404);
        }
        if ((int) $target->roleId <= (int) $current->roleId) {
            return ApiResponse::error('Cannot change role for this user', 403);
        }
        if (!((int) $current->roleId < $newRoleId)) {
            return ApiResponse::error('Cannot assign this role', 403);
        }

        $target->update(['roleId' => $newRoleId]);

        return ApiResponse::success(['id' => (int) $target->id, 'roleId' => $newRoleId]);
    }
}
