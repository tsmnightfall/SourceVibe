<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CommentController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\TaskController;
use App\Http\Controllers\UploadController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes — cùng đường dẫn với backend Node (prefix /api tự động).
| 'jwt.auth' = verify token Bearer; 'role:...' = phân quyền theo vai trò.
|--------------------------------------------------------------------------
*/

// ---------- Auth ----------
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);
Route::get('/auth/me', [AuthController::class, 'me'])->middleware('jwt.auth');
Route::put('/auth/me', [AuthController::class, 'updateProfile'])->middleware('jwt.auth');
Route::post('/auth/forgot', [AuthController::class, 'forgot']);
Route::post('/auth/verify-reset-token', [AuthController::class, 'verifyResetToken']);
Route::post('/auth/reset', [AuthController::class, 'reset']);
Route::post('/auth/change-password', [AuthController::class, 'changePassword'])->middleware('jwt.auth');

// Tham số :id chỉ nhận số — id không phải số trả về 404
// (giống backend Node trả 404; nếu không sẽ 500 TypeError khi cast int).
Route::pattern('id', '[0-9]+');

// ---------- Projects ----------
Route::middleware('jwt.auth')->group(function () {
    Route::get('/projects', [ProjectController::class, 'index']);
    Route::post('/projects', [ProjectController::class, 'store'])->middleware('role:admin,manager');
    Route::get('/projects/{id}', [ProjectController::class, 'show']);
    Route::put('/projects/{id}', [ProjectController::class, 'update'])->middleware('role:admin,manager');
    Route::delete('/projects/{id}', [ProjectController::class, 'destroy'])->middleware('role:admin,manager');

    // ---------- Tasks ----------
    Route::get('/tasks', [TaskController::class, 'index']);
    Route::post('/tasks', [TaskController::class, 'store'])->middleware('role:admin,manager');
    Route::get('/tasks/{id}', [TaskController::class, 'show']);
    Route::put('/tasks/{id}', [TaskController::class, 'update']);
    Route::delete('/tasks/{id}', [TaskController::class, 'destroy'])->middleware('role:admin,manager');

    // ---------- Comments ----------
    Route::get('/comments', [CommentController::class, 'index']);
    Route::post('/comments', [CommentController::class, 'store']);
    Route::delete('/comments/{id}', [CommentController::class, 'destroy']);

    // ---------- Dashboard ----------
    Route::get('/dashboard/stats', [DashboardController::class, 'stats'])->middleware('role:admin,manager');

    // ---------- Admin ----------
    Route::get('/admin/users', [AdminController::class, 'listUsers'])->middleware('role:admin,manager');
    Route::post('/admin/users', [AdminController::class, 'createUser'])->middleware('role:admin');
    Route::delete('/admin/users/{id}', [AdminController::class, 'deleteUser'])->middleware('role:admin');
    Route::get('/admin/roles', [AdminController::class, 'listRoles'])->middleware('role:admin,manager');
    Route::put('/admin/users/{id}/role', [AdminController::class, 'updateUserRole'])->middleware('role:admin');

    // ---------- Uploads ----------
    Route::post('/uploads', [UploadController::class, 'store']);
});
