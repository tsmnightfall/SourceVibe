<?php

declare(strict_types=1);

/**
 * Router script cho PHP built-in server:
 *   php -S 0.0.0.0:4000 -t public router.php
 *
 * File tĩnh (vd /uploads/...) thì server tự phục vụ,
 * còn lại chuyển tới front controller public/index.php.
 */

$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?: '/';
$file = __DIR__ . '/public' . $path;

if ($path !== '/' && is_file($file)) {
    return false;
}

require __DIR__ . '/public/index.php';
