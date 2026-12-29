<?php

namespace App\Http\Controllers;

use App\Http\Support\ApiResponse;
use App\Models\Comment;
use App\Models\FileUpload;
use App\Models\Project;
use App\Models\Task;
use Illuminate\Http\Request;

/**
 * /api/projects/* — logic 1:1 với project.controller.ts (Node).
 */
class ProjectController extends Controller
{
    /** GET /api/projects — mỗi user chỉ thấy project do mình tạo (giống Node). */
    public function index(Request $request)
    {
        $claims = $this->authClaims($request);

        $projects = Project::with('owner:id,name,email,roleId')
            ->where('ownerId', $claims['id'] ?? 0)
            ->orderBy('id')
            ->get();

        return ApiResponse::success($projects);
    }

    /** GET /api/projects/{id} */
    public function show(Request $request, int $id)
    {
        $project = Project::find($id);
        if ($project === null) {
            return ApiResponse::error('Project not found', 404);
        }

        return ApiResponse::success($project);
    }

    /** POST /api/projects (admin, manager) */
    public function store(Request $request)
    {
        $claims = $this->authClaims($request);

        $name = trim((string) $request->input('name', ''));
        if ($name === '') {
            return ApiResponse::validation([
                ['msg' => 'name is required', 'param' => 'name', 'location' => 'body'],
            ]);
        }

        $description = $request->input('description');
        $project = Project::create([
            'name' => $name,
            'description' => ($description === null || $description === '') ? null : (string) $description,
            'ownerId' => (int) $claims['id'],
        ]);

        return ApiResponse::success($project, 201);
    }

    /** PUT /api/projects/{id} (admin, manager) */
    public function update(Request $request, int $id)
    {
        $existing = Project::find($id);
        if ($existing === null) {
            return ApiResponse::error('Project not found', 404);
        }

        $fields = [];
        if ($request->has('name') && trim((string) $request->input('name')) !== '') {
            $fields['name'] = trim((string) $request->input('name'));
        }
        if ($request->has('description')) {
            $desc = $request->input('description');
            $fields['description'] = ($desc === null || $desc === '') ? null : (string) $desc;
        }
        if ($fields !== []) {
            $existing->update($fields);
        }

        return ApiResponse::success(Project::find($id));
    }

    /** DELETE /api/projects/{id} (admin, manager) — xoá cascade: comments → files → tasks → project. */
    public function destroy(Request $request, int $id)
    {
        $taskIds = Task::where('projectId', $id)->pluck('id');
        foreach ($taskIds as $taskId) {
            Comment::where('taskId', $taskId)->delete();
            FileUpload::where('taskId', $taskId)->delete();
        }
        Task::where('projectId', $id)->delete();
        Project::where('id', $id)->delete();

        return response()->noContent();
    }
}
