<?php

declare(strict_types=1);

use SourceVibe\Config;

/**
 * Bootstrap: autoload PSR-4 (SourceVibe\ → src/), tải .env,
 * bật error reporting chuẩn.
 */

if (!defined('BASE_PATH')) {
    define('BASE_PATH', dirname(__DIR__));
}

error_reporting(E_ALL);
ini_set('display_errors', '0');

// Đăng ký autoloader TRƯỚC khi dùng bất kỳ class nào
spl_autoload_register(static function (string $class): void {
    $prefix = 'SourceVibe\\';
    if (strpos($class, $prefix) !== 0) {
        return;
    }
    $file = __DIR__ . '/' . str_replace('\\', '/', substr($class, strlen($prefix))) . '.php';
    if (is_file($file)) {
        require $file;
    }
});

Config::load(BASE_PATH . '/.env');
