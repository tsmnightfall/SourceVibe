<?php

declare(strict_types=1);

namespace SourceVibe\Controllers;

use SourceVibe\Auth;
use SourceVibe\Models\FileUpload;
use SourceVibe\Request;
use SourceVibe\Response;

/**
 * POST /api/uploads — multipart form-data (field: file, taskId).
 * Logic 1:1 với upload.controller.ts (Node): lưu file vào public/uploads,
 * tên file = millisecond-timestamp + tên gốc, URL = /uploads/{filename}.
 */
final class UploadController
{
    public static function store(Request $req): void
    {
        Auth::guard($req);

        $taskId = (int)($req->input('taskId') ?? 0);

        if (empty($_FILES['file']) || ($_FILES['file']['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
            Response::error('No file uploaded', 400);
        }
        $file = $_FILES['file'];

        $dir = dirname(__DIR__, 2) . '/public/uploads';
        if (!is_dir($dir) && !mkdir($dir, 0775, true)) {
            Response::error('Cannot create upload directory', 500);
        }

        $filename = (string)intval(microtime(true) * 1000) . '-' . basename((string)$file['name']);
        if (!move_uploaded_file((string)$file['tmp_name'], $dir . '/' . $filename)) {
            Response::error('Upload failed', 500);
        }

        $record = FileUpload::create($taskId, (string)$file['name'], '/uploads/' . $filename);
        Response::json($record, 201);
    }
}
