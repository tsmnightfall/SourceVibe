<?php

namespace App\Http\Controllers;

use App\Http\Support\ApiResponse;
use App\Models\Comment;
use Illuminate\Http\Request;

/**
 * /api/comments/* — logic 1:1 với comment.controller.ts (Node).
 */
class CommentController extends Controller
{
    /** GET /api/comments?taskId= */
    public function index(Request $request)
    {
        $taskId = $request->query('taskId');
        $taskId = is_numeric($taskId) ? (int) $taskId : 0;

        $comments = Comment::with('author')
            ->where('taskId', $taskId)
            ->orderBy('id')
            ->get();

        return ApiResponse::success($comments);
    }

    /** POST /api/comments */
    public function store(Request $request)
    {
        $claims = $this->authClaims($request);

        $body = trim((string) $request->input('body', ''));
        $taskIdRaw = $request->input('taskId');

        $errors = [];
        if ($body === '') {
            $errors[] = ['msg' => 'body is required', 'param' => 'body', 'location' => 'body'];
        }
        if (!is_numeric($taskIdRaw)) {
            $errors[] = ['msg' => 'taskId must be an integer', 'param' => 'taskId', 'location' => 'body'];
        }
        if ($errors !== []) {
            return ApiResponse::validation($errors);
        }

        $comment = Comment::create([
            'body' => $body,
            'taskId' => (int) $taskIdRaw,
            'authorId' => (int) $claims['id'],
        ]);

        return ApiResponse::success($comment, 201);
    }

    /** DELETE /api/comments/{id} — chỉ chính tác giả được xoá (giống Node). */
    public function destroy(Request $request, int $id)
    {
        $claims = $this->authClaims($request);

        $comment = Comment::find($id);
        if ($comment === null) {
            return ApiResponse::error('Comment not found', 404);
        }
        // (int)null = 0, khác mọi user id → đúng hành vi `authorId !== current.id` của Node
        if ((int) $comment->authorId !== (int) $claims['id']) {
            return ApiResponse::error('You can only delete your own comments', 403);
        }

        $comment->delete();

        return response()->noContent();
    }
}
