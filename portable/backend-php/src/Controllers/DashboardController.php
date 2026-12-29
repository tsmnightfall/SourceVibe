<?php

declare(strict_types=1);

namespace SourceVibe\Controllers;

use SourceVibe\Auth;
use SourceVibe\Models\Comment;
use SourceVibe\Models\Notification;
use SourceVibe\Models\Project;
use SourceVibe\Models\Task;
use SourceVibe\Models\User;
use SourceVibe\Request;
use SourceVibe\Response;

/**
 * /api/dashboard/* — logic 1:1 với dashboard.controller.ts (Node).
 */
final class DashboardController
{
    /** GET /api/dashboard/stats (admin, manager) */
    public static function stats(Request $req): void
    {
        Auth::guard($req, ['admin', 'manager']);
        Response::json([
            'users' => User::count(),
            'projects' => Project::count(),
            'tasks' => Task::count(),
            'comments' => Comment::count(),
            'notifications' => Notification::count(),
        ]);
    }
}
