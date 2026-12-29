<?php

namespace App\Http\Controllers;

use App\Http\Support\ApiResponse;
use App\Models\Comment;
use App\Models\FileUpload;
use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use App\Support\DateUtil;
use Illuminate\Http\Request;

/**
 * /api/tasks/* — logic 1:1 với task.controller.ts (Node),
 * gồm các quy tắc phân quyền theo roleId:
 *  - 1 = admin, 2 = manager: toàn quyền CRUD
 *  - 3 = developer: chỉ xem task được giao, chỉ sửa status task của mình
 *  - 4 = client: chỉ xem, không sửa
 *  - Phân công phải đúng tầng bậc: currentRoleId < assigneeRoleId
 */
class TaskController extends Controller
{
    /** GET /api/tasks?projectId= */
    public function index(Request $request)
    {
        $claims = $this->authClaims($request);

        $raw = $request->query('projectId');
        $projectId = ($raw === null || $raw === '') ? null : (int) $raw;

        $query = Task::with(['assignee', 'comments.author', 'project']);
        if ($projectId !== null) {
            $query->where('projectId', $projectId);
        }
        $tasks = $query->orderBy('id')->get();

        // Developer (roleId = 3 theo JWT) chỉ thấy task giao cho mình
        if ((int) ($claims['roleId'] ?? 0) === 3) {
            $uid = (int) $claims['id'];
            $tasks = $tasks
                ->filter(static fn ($t) => $t->assigneeId !== null && (int) $t->assigneeId === $uid)
                ->values();
        }

        return ApiResponse::success($tasks);
    }

    /** GET /api/tasks/{id} */
    public function show(Request $request, int $id)
    {
        $task = Task::with(['assignee', 'comments.author', 'project'])->find($id);
        if ($task === null) {
            return ApiResponse::error('Task not found', 404);
        }

        return ApiResponse::success($task);
    }

    /** POST /api/tasks (admin, manager) */
    public function store(Request $request)
    {
        $claims = $this->authClaims($request);
        $current = User::find($claims['id'] ?? 0);
        if ($current === null) {
            return ApiResponse::error('Current user not found', 401);
        }
        if ((int) $current->roleId > 2) {
            return ApiResponse::error('You do not have permission to create tasks', 403);
        }

        $title = trim((string) $request->input('title', ''));
        $projectIdRaw = $request->input('projectId');
        $dueDate = DateUtil::normalizeDate($request->input('dueDate'));

        $errors = [];
        if ($title === '') {
            $errors[] = ['msg' => 'title is required', 'param' => 'title', 'location' => 'body'];
        }
        if (!is_numeric($projectIdRaw)) {
            $errors[] = ['msg' => 'projectId must be an integer', 'param' => 'projectId', 'location' => 'body'];
        }
        if ($request->input('dueDate') === null || $request->input('dueDate') === '' || $dueDate === null) {
            $errors[] = ['msg' => 'dueDate is required and must be a valid ISO 8601 date', 'param' => 'dueDate', 'location' => 'body'];
        }
        if ($errors !== []) {
            return ApiResponse::validation($errors);
        }

        $data = [
            'title' => $title,
            'description' => self::nullableText($request->input('description')),
            'status' => $request->input('status') ?: 'todo',
            'projectId' => (int) $projectIdRaw,
            'dueDate' => $dueDate,
        ];

        $assigneeResponse = $this->applyAssignee($current, $request->input('assigneeId'), $data);
        if ($assigneeResponse !== null) {
            return $assigneeResponse;
        }

        $task = Task::create($data);
        $this->refreshCompletion((int) $projectIdRaw);

        return ApiResponse::success($task, 201);
    }

    /** PUT /api/tasks/{id} */
    public function update(Request $request, int $id)
    {
        $claims = $this->authClaims($request);
        $current = User::find($claims['id'] ?? 0);
        if ($current === null) {
            return ApiResponse::error('Current user not found', 401);
        }

        $existing = Task::find($id);
        if ($existing === null) {
            return ApiResponse::error('Task not found', 404);
        }

        $roleId = (int) $current->roleId;
        $fields = [];

        if ($roleId > 2) {
            if ($roleId === 3) {
                // Developer: chỉ sửa status của task được giao cho mình
                if ((int) $existing->assigneeId !== (int) $current->id) {
                    return ApiResponse::error('You can only modify your assigned tasks', 403);
                }
                if ($request->has('status')) {
                    $fields['status'] = $request->input('status');
                }
            } else {
                // Client (4): không được cập nhật task
                return ApiResponse::error('You do not have permission to update tasks', 403);
            }
        } else {
            if ($request->has('title') && trim((string) $request->input('title')) === '') {
                return ApiResponse::validation([
                    ['msg' => 'title is required', 'param' => 'title', 'location' => 'body'],
                ]);
            }
            if ($request->has('dueDate')
                && $request->input('dueDate') !== null
                && $request->input('dueDate') !== ''
                && DateUtil::normalizeDate($request->input('dueDate')) === null) {
                return ApiResponse::validation([
                    ['msg' => 'dueDate must be a valid ISO 8601 date', 'param' => 'dueDate', 'location' => 'body'],
                ]);
            }

            if ($request->has('title')) {
                $fields['title'] = (string) $request->input('title');
            }
            if ($request->has('description')) {
                $fields['description'] = self::nullableText($request->input('description'));
            }
            if ($request->has('status')) {
                $fields['status'] = $request->input('status');
            }
            if ($request->has('projectId') && is_numeric($request->input('projectId'))) {
                $fields['projectId'] = (int) $request->input('projectId');
            }
            if ($request->has('dueDate')) {
                $fields['dueDate'] = DateUtil::normalizeDate($request->input('dueDate'));
            }
            if ($request->has('assigneeId')) {
                $raw = $request->input('assigneeId');
                if ($raw === '' || $raw === null) {
                    $fields['assigneeId'] = null;
                } elseif (is_numeric($raw)) {
                    $assignee = User::find((int) $raw);
                    if ($assignee === null) {
                        return ApiResponse::error('Assignee not found', 400);
                    }
                    if ((int) $current->roleId >= (int) $assignee->roleId) {
                        return ApiResponse::error('You do not have permission to assign to this user', 403);
                    }
                    $fields['assigneeId'] = (int) $raw;
                }
            }
        }

        if ($fields !== []) {
            $existing->update($fields);
        }
        $this->refreshCompletion((int) $existing->projectId);

        return ApiResponse::success(Task::find($id));
    }

    /** DELETE /api/tasks/{id} (admin, manager) */
    public function destroy(Request $request, int $id)
    {
        $claims = $this->authClaims($request);
        $current = User::find($claims['id'] ?? 0);
        if ($current === null) {
            return ApiResponse::error('Current user not found', 401);
        }
        if ((int) $current->roleId > 2) {
            return ApiResponse::error('You do not have permission to delete tasks', 403);
        }

        $task = Task::find($id);
        if ($task !== null) {
            $projectId = (int) $task->projectId;
            Comment::where('taskId', $id)->delete();
            FileUpload::where('taskId', $id)->delete();
            $task->delete();
            $this->refreshCompletion($projectId);
        }

        return response()->noContent();
    }

    /**
     * Kiểm tra assignee khi TẠO task (sanitize + tầng bậc phân quyền).
     *
     * @return \Illuminate\Http\JsonResponse|null Trả về response 400/403 nếu sai, null nếu OK
     */
    private function applyAssignee(User $current, $assigneeRaw, array &$data)
    {
        if ($assigneeRaw === '' || $assigneeRaw === null || $assigneeRaw === false) {
            return null;
        }
        if (!is_numeric($assigneeRaw)) {
            return null;
        }
        $assignee = User::find((int) $assigneeRaw);
        if ($assignee === null) {
            return ApiResponse::error('Assignee not found', 400);
        }
        if ((int) $current->roleId >= (int) $assignee->roleId) {
            return ApiResponse::error('You do not have permission to assign to this user', 403);
        }
        $data['assigneeId'] = (int) $assigneeRaw;

        return null;
    }

    /** Cập nhật cờ completed của project khi task thay đổi (giống refreshProjectCompletion của Node). */
    private function refreshCompletion(int $projectId): void
    {
        if ($projectId <= 0) {
            return;
        }
        $incomplete = Task::where('projectId', $projectId)
            ->where('status', '!=', 'completed')
            ->count();
        Project::where('id', $projectId)->update(['completed' => $incomplete === 0]);
    }

    /** @return string|null */
    private static function nullableText($value): ?string
    {
        if ($value === null || $value === '') {
            return null;
        }

        return (string) $value;
    }
}
