<?php

declare(strict_types=1);

namespace SourceVibe;

/**
 * Bọc request hiện tại: query string, body JSON (hoặc form), token Bearer.
 */
final class Request
{
    /** @var array<string, mixed> */
    public array $query = [];

    /** @var array<string, mixed> */
    public array $body = [];

    public string $bearerToken = '';

    /** @var array<string, mixed>|null Claims của JWT đã verify (do Auth::guard đặt vào). */
    public ?array $authClaims = null;

    public static function fromGlobals(): self
    {
        $req = new self();
        $req->query = $_GET;

        $contentType = isset($_SERVER['CONTENT_TYPE']) ? (string)$_SERVER['CONTENT_TYPE'] : '';
        $raw = file_get_contents('php://input');

        if (stripos($contentType, 'multipart/form-data') !== false) {
            $req->body = $_POST;
        } elseif (is_string($raw) && $raw !== '') {
            $json = json_decode($raw, true);
            if (is_array($json)) {
                $req->body = $json;
            }
        }

        $auth = isset($_SERVER['HTTP_AUTHORIZATION']) ? (string)$_SERVER['HTTP_AUTHORIZATION']
            : (isset($_SERVER['REDIRECT_HTTP_AUTHORIZATION']) ? (string)$_SERVER['REDIRECT_HTTP_AUTHORIZATION'] : '');
        if (preg_match('/^Bearer\s+(.+)$/i', trim($auth), $m)) {
            $req->bearerToken = trim($m[1]);
        }

        return $req;
    }

    /** Lấy field từ body (null nếu không có). */
    public function input(string $key, $default = null)
    {
        return array_key_exists($key, $this->body) ? $this->body[$key] : $default;
    }
}
