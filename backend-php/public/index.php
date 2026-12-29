<?php

declare(strict_types=1);

use SourceVibe\Response;

/**
 * Front controller — mọi request /api/* đều đi qua file này.
 *
 * Chạy thử nhanh (PHP built-in server, port 4000 như backend Node):
 *   php -S 0.0.0.0:4000 -t public router.php
 */

define('BASE_PATH', dirname(__DIR__));

require BASE_PATH . '/src/bootstrap.php';
require BASE_PATH . '/src/routes.php';

// CORS — tương đương app.use(cors()) của backend Node (frontend Angular chạy ở port khác)
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// Lỗi bất ngờ → JSON 500 (giống error middleware của Node), log ra error_log
set_exception_handler(static function (Throwable $e): void {
    error_log(sprintf(
        '[SourceVibe-PHP] %s in %s:%d',
        $e->getMessage(),
        $e->getFile(),
        $e->getLine()
    ));
    Response::error('Internal Server Error', 500);
});

$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';

$router = buildRouter();
$router->dispatch($_SERVER['REQUEST_METHOD'] ?? 'GET', $path);
