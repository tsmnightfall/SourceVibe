<?php

declare(strict_types=1);

/**
 * Bảng route API — cùng đường dẫn với backend Node (backend/src/app.ts):
 * /api/auth, /api/projects, /api/tasks, /api/comments,
 * /api/dashboard, /api/uploads, /api/admin.
 */

use SourceVibe\Controllers\AdminController;
use SourceVibe\Controllers\AuthController;
use SourceVibe\Controllers\CommentController;
use SourceVibe\Controllers\DashboardController;
use SourceVibe\Controllers\ProjectController;
use SourceVibe\Controllers\TaskController;
use SourceVibe\Controllers\UploadController;
use SourceVibe\Request;
use SourceVibe\Router;

function buildRouter(): Router
{
    $router = new Router();

    // ---------- Auth ----------
    $router->post('/api/auth/register', static function (array $p, Request $r): void {
        AuthController::register($r);
    });
    $router->post('/api/auth/login', static function (array $p, Request $r): void {
        AuthController::login($r);
    });
    $router->get('/api/auth/me', static function (array $p, Request $r): void {
        AuthController::me($r);
    });
    $router->put('/api/auth/me', static function (array $p, Request $r): void {
        AuthController::updateProfile($r);
    });
    $router->post('/api/auth/forgot', static function (array $p, Request $r): void {
        AuthController::forgot($r);
    });
    $router->post('/api/auth/verify-reset-token', static function (array $p, Request $r): void {
        AuthController::verifyResetToken($r);
    });
    $router->post('/api/auth/reset', static function (array $p, Request $r): void {
        AuthController::reset($r);
    });
    $router->post('/api/auth/change-password', static function (array $p, Request $r): void {
        AuthController::changePassword($r);
    });

    // ---------- Projects ----------
    $router->get('/api/projects', static function (array $p, Request $r): void {
        ProjectController::list($r);
    });
    $router->post('/api/projects', static function (array $p, Request $r): void {
        ProjectController::create($r);
    });
    $router->get('/api/projects/{id}', static function (array $p, Request $r): void {
        ProjectController::get($p, $r);
    });
    $router->put('/api/projects/{id}', static function (array $p, Request $r): void {
        ProjectController::update($p, $r);
    });
    $router->delete('/api/projects/{id}', static function (array $p, Request $r): void {
        ProjectController::remove($p, $r);
    });

    // ---------- Tasks ----------
    $router->get('/api/tasks', static function (array $p, Request $r): void {
        TaskController::list($r);
    });
    $router->post('/api/tasks', static function (array $p, Request $r): void {
        TaskController::create($r);
    });
    $router->get('/api/tasks/{id}', static function (array $p, Request $r): void {
        TaskController::get($p, $r);
    });
    $router->put('/api/tasks/{id}', static function (array $p, Request $r): void {
        TaskController::update($p, $r);
    });
    $router->delete('/api/tasks/{id}', static function (array $p, Request $r): void {
        TaskController::remove($p, $r);
    });

    // ---------- Comments ----------
    $router->get('/api/comments', static function (array $p, Request $r): void {
        CommentController::list($r);
    });
    $router->post('/api/comments', static function (array $p, Request $r): void {
        CommentController::create($r);
    });
    $router->delete('/api/comments/{id}', static function (array $p, Request $r): void {
        CommentController::remove($p, $r);
    });

    // ---------- Dashboard ----------
    $router->get('/api/dashboard/stats', static function (array $p, Request $r): void {
        DashboardController::stats($r);
    });

    // ---------- Admin ----------
    $router->get('/api/admin/users', static function (array $p, Request $r): void {
        AdminController::listUsers($r);
    });
    $router->post('/api/admin/users', static function (array $p, Request $r): void {
        AdminController::createUser($r);
    });
    $router->get('/api/admin/roles', static function (array $p, Request $r): void {
        AdminController::listRoles($r);
    });
    $router->delete('/api/admin/users/{id}', static function (array $p, Request $r): void {
        AdminController::deleteUser($p, $r);
    });
    $router->put('/api/admin/users/{id}/role', static function (array $p, Request $r): void {
        AdminController::updateUserRole($p, $r);
    });

    // ---------- Uploads ----------
    $router->post('/api/uploads', static function (array $p, Request $r): void {
        UploadController::store($r);
    });

    return $router;
}
