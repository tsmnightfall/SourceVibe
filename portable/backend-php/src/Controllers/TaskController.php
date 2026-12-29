<?php

declare(strict_types=1);

namespace SourceVibe\Controllers;

use SourceVibe\Auth;
use SourceVibe\Models\Comment;
use SourceVibe\Models\FileUpload;
use SourceVibe\Models\Project;
use SourceVibe\Models\Task;
use SourceVibe\Models\User;
use SourceVibe\Request;
use SourceVibe\Response;
use SourceVibe\Util;

/**
 * /api/tasks/* — logic 1:1 với task.controller.ts (Node),
 * gồm các quy tắc phân quyền theo roleId:
 *  - 1 = admin, 2 = manager: toàn quyền CRUD
 *  - 3 = developer: chỉ xem task được giao, chỉ sửa status task của mình
 *  - 4 = client: chỉ xem, không sửa
 *  - Phân công phải đúng tầng bậc: currentRoleId < assigneeRoleId
 */
final class TaskController
{
    /** GET /api/tasks?projectId= */
    public static function list(Request $req): void
    {
        $user = Auth::guard($req);

        $raw = $req->query['projectId'] ?? null;
        $projectId = ($raw === null || $raw === '') ? null : (int)$raw;

        $tasks = Task::listForProject($projectId);

        // Developer (roleId = 3 theo JWT) chỉ thấy task giao cho mình
        if ((int)($req->authClaims['roleId'] ?? 0) === 3) {
            $tasks = array_values(array_filter($tasks, static function ($t) use ($user) {
                return $t['assigneeId'] !== null && (int)$t['assigneeId'] === (int)$user['id'];
            }));
        }

        Response::json($tasks);
    }

    /** GET /api/tasks/{id} */
    public static function get(array $params, Request $req): void
    {
        Auth::guard($req);
        $task = Task::findById($params['id']);
        if ($task === null) {
            Response::error('Task not found', 404);
        }
        Response::json($task);
    }

    /** POST /api/tasks (admin, manager) */
    public static function create(Request $req): void
    {
        $user = Auth::guard($req, ['admin', 'manager']);
        if ((int)$user['roleId'] > 2) {
            Response::error('You do not have permission to create tasks', 403);
        }

        $title = trim((string)$req->input('title', ''));
        $projectIdRaw = $req->input('projectId');
        $dueDateRaw = $req->input('dueDate');
        $dueDate = Util::normalizeDate($dueDateRaw);

        $errors = [];
        if ($title === '') {
            $errors[] = ['msg' => 'title is required', 'param' => 'title', 'location' => 'body'];
        }
        if (!is_numeric($projectIdRaw)) {
            $errors[] = ['msg' => 'projectId must be an integer', 'param' => 'projectId', 'location' => 'body'];
        }
        if ($dueDateRaw === null || $dueDateRaw === '' || $dueDate === null) {
            $errors[] = ['msg' => 'dueDate is required and must be a valid ISO 8601 date', 'param' => 'dueDate', 'location' => 'body'];
        }
        if ($errors !== []) {
            Response::validation($errors);
        }

        $data = [
            'title' => $title,
            'description' => self::nullableText($req->input('description')),
            'status' => $req->input('status') ?: 'todo',
            'projectId' => (int)$projectIdRaw,
            'dueDate' => $dueDate,
        ];

        self::applyAssignee($req, $user, $data);

        $task = Task::create($data);
        Project::refreshCompletion((int)$projectIdRaw);
        Response::json($task, 201);
    }

    /** PUT /api/tasks/{id} */
    public static function update(array $params, Request $req): void
    {
        $user = Auth::guard($req);
        $existing = Task::findById($params['id']);
        if ($existing === null) {
            Response::error('Task not found', 404);
        }

        $roleId = (int)$user['roleId'];
        if ($roleId > 2) {
            if ($roleId === 3) {
                // Developer: chỉ sửa status của task được giao cho mình
                if ($existing['assigneeId'] === null || (int)$existing['assigneeId'] !== (int)$user['id']) {
                    Response::error('You can only modify your assigned tasks', 403);
                }
                // Node: payload = { status: req.body.status } — key undefined
                // nếu body không có status (Sequelize sẽ bỏ qua) → PHP cũng vậy
                $payload = array_key_exists('status', $req->body)
                    ? ['status' => $req->body['status']]
                    : [];
            } else {
                // Client (4): không được cập nhật task
                Response::error('You do not have permission to update tasks', 403);
            }
        } else {
            $payload = $req->body;
        }

        // Validate trường tuỳ chọn (giống express-validator phía Node)
        $errors = [];
        if (array_key_exists('title', $payload) && trim((string)$payload['title']) === '') {
            $errors[] = ['msg' => 'title is required', 'param' => 'title', 'location' => 'body'];
        }
        if (array_key_exists('dueDate', $payload)
            && $payload['dueDate'] !== null
            && $payload['dueDate'] !== ''
            && Util::normalizeDate($payload['dueDate']) === null) {
            $errors[] = ['msg' => 'dueDate must be a valid ISO 8601 date', 'param' => 'dueDate', 'location' => 'body'];
        }
        if ($errors !== []) {
            Response::validation($errors);
        }

        $fields = [];
        foreach (['title', 'description', 'status', 'projectId'] as $key) {
            if (array_key_exists($key, $payload)) {
                $fields[$key] = $payload[$key];
            }
        }
        if (array_key_exists('dueDate', $payload)) {
            $fields['dueDate'] = Util::normalizeDate($payload['dueDate']);
        }

        // Xoá assigneeId rỗng (giống sanitize của Node)
        $assigneeRaw = $payload['assigneeId'] ?? null;
        if ($assigneeRaw === '' || $assigneeRaw === null) {
            if (array_key_exists('assigneeId', $payload)) {
                $fields['assigneeId'] = null;
            }
        } elseif (is_numeric($assigneeRaw)) {
            $assignee = User::findById((int)$assigneeRaw);
            if ($assignee === null) {
                Response::error('Assignee not found', 400);
            }
            if ((int)$user['roleId'] >= (int)$assignee['roleId']) {
                Response::error('You do not have permission to assign to this user', 403);
            }
            $fields['assigneeId'] = (int)$assigneeRaw;
        }

        if ($fields !== []) {
            Task::update($params['id'], $fields);
        }
        $task = Task::findById($params['id'], false);
        if ($task !== null) {
            Project::refreshCompletion((int)$task['projectId']);
        }
        Response::json($task);
    }

    /** DELETE /api/tasks/{id} (admin, manager) */
    public static function remove(array $params, Request $req): void
    {
        $user = Auth::guard($req, ['admin', 'manager']);
        if ((int)$user['roleId'] > 2) {
            Response::error('You do not have permission to delete tasks', 403);
        }

        $task = Task::findById($params['id'], false);
        if ($task === null) {
            Response::noContent();
        }
        $projectId = (int)$task['projectId'];

        Comment::deleteByTask($params['id']);
        FileUpload::deleteByTask($params['id']);
        Task::delete($params['id']);
        Project::refreshCompletion($projectId);

        Response::noContent();
    }

    /**
     * Xử lý assigneeId khi TẠO task: sanitize + kiểm tra tầng bậc phân quyền.
     *
     * @param array<string, mixed> $data
     */
    private static function applyAssignee(Request $req, array $user, array &$data): void
    {
        $assigneeRaw = $req->input('assigneeId');
        if ($assigneeRaw === '' || $assigneeRaw === null || $assigneeRaw === false) {
            return;
        }
        if (!is_numeric($assigneeRaw)) {
            return;
        }
        $assignee = User::findById((int)$assigneeRaw);
        if ($assignee === null) {
            Response::error('Assignee not found', 400);
        }
        if ((int)$user['roleId'] >= (int)$assignee['roleId']) {
            Response::error('You do not have permission to assign to this user', 403);
        }
        $data['assigneeId'] = (int)$assigneeRaw;
    }

    /** @return string|null */
    private static function nullableText($value): ?string
    {
        if ($value === null || $value === '') {
            return null;
        }
        return (string)$value;
    }
}
