<?php

declare(strict_types=1);

namespace SourceVibe\Controllers;

use SourceVibe\Auth;
use SourceVibe\Models\Comment;
use SourceVibe\Models\User;
use SourceVibe\Request;
use SourceVibe\Response;

/**
 * /api/comments/* — logic 1:1 với comment.controller.ts (Node).
 */
final class CommentController
{
    /** GET /api/comments?taskId= */
    public static function list(Request $req): void
    {
        Auth::guard($req);
        $taskId = isset($req->query['taskId']) && is_numeric($req->query['taskId'])
            ? (int)$req->query['taskId']
            : 0;
        Response::json(Comment::findByTask($taskId));
    }

    /** POST /api/comments */
    public static function create(Request $req): void
    {
        $user = Auth::guard($req);

        $body = trim((string)$req->input('body', ''));
        $taskIdRaw = $req->input('taskId');

        $errors = [];
        if ($body === '') {
            $errors[] = ['msg' => 'body is required', 'param' => 'body', 'location' => 'body'];
        }
        if (!is_numeric($taskIdRaw)) {
            $errors[] = ['msg' => 'taskId must be an integer', 'param' => 'taskId', 'location' => 'body'];
        }
        if ($errors !== []) {
            Response::validation($errors);
        }

        $comment = Comment::create($body, (int)$taskIdRaw, (int)$user['id']);
        Response::json($comment, 201);
    }

    /** DELETE /api/comments/{id} — chỉ chính tác giả được xoá (giống Node). */
    public static function remove(array $params, Request $req): void
    {
        $user = Auth::guard($req);

        $comment = Comment::findById($params['id']);
        if ($comment === null) {
            Response::error('Comment not found', 404);
        }
        // (int)null = 0, khác mọi user id → đúng hành vi `authorId !== current.id` của Node
        if ((int)$comment['authorId'] !== (int)$user['id']) {
            Response::error('You can only delete your own comments', 403);
        }
        Comment::delete($params['id']);
        Response::noContent();
    }
}
