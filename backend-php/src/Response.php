<?php

declare(strict_types=1);

namespace SourceVibe;

/**
 * Định dạng phản hồi JSON GIỐNG backend Node:
 *  - thành công: { "success": true,  "data": ... }
 *  - có message: { "success": true,  "message": "..." }
 *  - lỗi:        { "success": false, "message": "..." }
 *  - lỗi validate: { "success": false, "errors": [ { msg, param, location } ] }
 */
final class Response
{
    // Mọi hàm trả về đều chấm dứt request (exit) để code phía sau
    // không chạy tiếp sau một phản hồi đã gửi đi.

    public static function json($data, int $status = 200): void
    {
        self::send(
            ['success' => true, 'data' => $data],
            $status
        );
        exit;
    }

    public static function ok(string $message, int $status = 200): void
    {
        self::send(
            ['success' => true, 'message' => $message],
            $status
        );
        exit;
    }

    /** { success: true } — dùng khi Node chỉ trả success mà không có data. */
    public static function success(int $status = 200): void
    {
        self::send(['success' => true], $status);
        exit;
    }

    public static function error(string $message, int $status = 400, $details = null): void
    {
        $payload = ['success' => false, 'message' => $message];
        if ($details !== null) {
            $payload['details'] = $details;
        }
        self::send($payload, $status);
        exit;
    }

    /** Lỗi validate 422, cùng shape {success:false, errors:[...]} như express-validator. */
    public static function validation(array $errors): void
    {
        self::send(['success' => false, 'errors' => $errors], 422);
        exit;
    }

    public static function noContent(): void
    {
        http_response_code(204);
        exit;
    }

    private static function send(array $payload, int $status): void
    {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }
}
