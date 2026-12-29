<?php

namespace App\Http\Controllers;

use App\Http\Support\ApiResponse;
use App\Models\FileUpload;
use Illuminate\Http\Request;

/**
 * POST /api/uploads — multipart form-data (field: file, taskId).
 * Logic 1:1 với upload.controller.ts (Node): lưu file vào public/uploads,
 * tên file = millisecond-timestamp + tên gốc, URL = /uploads/{filename}.
 */
class UploadController extends Controller
{
    public function store(Request $request)
    {
        $taskId = (int) $request->input('taskId', 0);

        if (! $request->hasFile('file') || ! $request->file('file')->isValid()) {
            return ApiResponse::error('No file uploaded', 400);
        }
        $file = $request->file('file');

        $dir = public_path('uploads');
        if (! is_dir($dir)) {
            mkdir($dir, 0775, true);
        }

        $filename = (string) intval(microtime(true) * 1000) . '-' . $file->getClientOriginalName();
        $file->move($dir, $filename);

        $record = FileUpload::create([
            'filename' => $file->getClientOriginalName(),
            'url' => '/uploads/' . $filename,
            'taskId' => $taskId,
        ]);

        return ApiResponse::success($record, 201);
    }
}
