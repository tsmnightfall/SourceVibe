<?php

namespace App\Http\Support;

use Illuminate\Http\JsonResponse;

/**
 * Định dạng phản hồi JSON GIỐNG backend Node:
 *  - thành công:    { "success": true,  "data": ... }
 *  - có message:    { "success": true,  "message": "..." }
 *  - lỗi:           { "success": false, "message": "..." }
 *  - lỗi validate:  { "success": false, "errors": [ { msg, param, location } ] }
 */
final class ApiResponse
{
    public static function success($data = null, int $status = 200): JsonResponse
    {
        $payload = $data === null
            ? ['success' => true]
            : ['success' => true, 'data' => $data];

        return response()->json($payload, $status);
    }

    public static function message(string $message, int $status = 200): JsonResponse
    {
        return response()->json(['success' => true, 'message' => $message], $status);
    }

    public static function error(string $message, int $status = 400, $details = null): JsonResponse
    {
        $payload = ['success' => false, 'message' => $message];
        if ($details !== null) {
            $payload['details'] = $details;
        }

        return response()->json($payload, $status);
    }

    /**
     * Lỗi validate 422 — cùng shape {success:false, errors:[...]} như express-validator.
     *
     * @param array<int, array<string, string>> $errors
     */
    public static function validation(array $errors): JsonResponse
    {
        return response()->json(['success' => false, 'errors' => $errors], 422);
    }
}
