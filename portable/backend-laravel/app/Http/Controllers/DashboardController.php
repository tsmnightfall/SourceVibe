<?php

namespace App\Http\Controllers;

use App\Http\Support\ApiResponse;
use App\Models\Comment;
use App\Models\Notification;
use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use Illuminate\Http\Request;

/**
 * /api/dashboard/* — logic 1:1 với dashboard.controller.ts (Node).
 */
class DashboardController extends Controller
{
    /** GET /api/dashboard/stats (admin, manager) */
    public function stats(Request $request)
    {
        return ApiResponse::success([
            'users' => User::count(),
            'projects' => Project::count(),
            'tasks' => Task::count(),
            'comments' => Comment::count(),
            'notifications' => Notification::count(),
        ]);
    }
}
