<?php

declare(strict_types=1);

namespace SourceVibe\Controllers;

use SourceVibe\Auth;
use SourceVibe\Models\Comment;
use SourceVibe\Models\Project;
use SourceVibe\Models\Task;
use SourceVibe\Request;
use SourceVibe\Response;

/**
 * /api/projects/* — logic 1:1 với project.controller.ts (Node).
 */
final class ProjectController
{
    /** GET /api/projects — mỗi user chỉ thấy project do mình tạo (giống Node). */
    public static function list(Request $req): void
    {
        $user = Auth::guard($req);
        Response::json(Project::listByOwner((int)$user['id']));
    }

    /** GET /api/projects/{id} */
    public static function get(array $params, Request $req): void
    {
        Auth::guard($req);
        $project = Project::findById($params['id']);
        if ($project === null) {
            Response::error('Project not found', 404);
        }
        Response::json($project);
    }

    /** POST /api/projects (admin, manager) */
    public static function create(Request $req): void
    {
        $user = Auth::guard($req, ['admin', 'manager']);

        $name = trim((string)$req->input('name', ''));
        if ($name === '') {
            Response::validation([
                ['msg' => 'name is required', 'param' => 'name', 'location' => 'body'],
            ]);
        }
        $description = $req->input('description');
        $description = ($description === null || $description === '') ? null : (string)$description;

        $project = Project::create($name, $description, (int)$user['id']);
        Response::json($project, 201);
    }

    /** PUT /api/projects/{id} (admin, manager) */
    public static function update(array $params, Request $req): void
    {
        Auth::guard($req, ['admin', 'manager']);

        $existing = Project::findById($params['id']);
        if ($existing === null) {
            Response::error('Project not found', 404);
        }

        $fields = [];
        if (array_key_exists('name', $req->body) && trim((string)$req->body['name']) !== '') {
            $fields['name'] = trim((string)$req->body['name']);
        }
        if (array_key_exists('description', $req->body)) {
            $desc = $req->body['description'];
            $fields['description'] = ($desc === null || $desc === '') ? null : (string)$desc;
        }
        if ($fields !== []) {
            Project::update($params['id'], $fields);
        }
        Response::json(Project::findById($params['id']));
    }

    /** DELETE /api/projects/{id} (admin, manager) — xoá cascade: comments → tasks → project. */
    public static function remove(array $params, Request $req): void
    {
        Auth::guard($req, ['admin', 'manager']);
        $id = $params['id'];

        foreach (Task::listSimpleByProject($id) as $task) {
            Comment::deleteByTask((int)$task['id']);
        }
        Task::deleteByProject($id);
        Project::delete($id);

        Response::noContent();
    }
}
