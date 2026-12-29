<?php

declare(strict_types=1);

namespace SourceVibe;

/**
 * Router tối giản cho backend PHP thuần (không framework).
 *
 * Path có thể chứa tham số dạng {id}, ví dụ '/api/projects/{id}'.
 * Handler có chữ ký: function (array $params, Request $request): void
 */
final class Router
{
    /** @var array<int, array{method: string, parts: string[], handler: callable}> */
    private array $routes = [];

    public function add(string $method, string $pattern, callable $handler): void
    {
        $parts = array_values(array_filter(
            explode('/', trim($pattern, '/')),
            static function ($p) {
                return $p !== '';
            }
        ));
        $this->routes[] = ['method' => strtoupper($method), 'parts' => $parts, 'handler' => $handler];
    }

    public function get(string $pattern, callable $handler): void
    {
        $this->add('GET', $pattern, $handler);
    }

    public function post(string $pattern, callable $handler): void
    {
        $this->add('POST', $pattern, $handler);
    }

    public function put(string $pattern, callable $handler): void
    {
        $this->add('PUT', $pattern, $handler);
    }

    public function delete(string $pattern, callable $handler): void
    {
        $this->add('DELETE', $pattern, $handler);
    }

    public function dispatch(string $method, string $path): void
    {
        $segments = array_values(array_filter(
            explode('/', rawurldecode(trim($path, '/'))),
            static function ($p) {
                return $p !== '';
            }
        ));
        $method = strtoupper($method);

        $methodFound = false;
        foreach ($this->routes as $route) {
            if (!$this->match($route['parts'], $segments, $params)) {
                continue;
            }
            if ($route['method'] === $method) {
                call_user_func($route['handler'], $params, Request::fromGlobals());
                return;
            }
            $methodFound = true;
        }

        if ($methodFound) {
            Response::error('Method not allowed', 405);
        }
        Response::error('Not found', 404);
    }

    /** @return bool */
    private function match(array $parts, array $segments, ?array &$params): bool
    {
        if (count($parts) !== count($segments)) {
            return false;
        }
        $params = [];
        foreach ($parts as $i => $part) {
            if (strlen($part) > 2 && $part[0] === '{' && $part[strlen($part) - 1] === '}') {
                $name = substr($part, 1, -1);
                if (!preg_match('/^\d+$/', $segments[$i])) {
                    return false;
                }
                $params[$name] = (int)$segments[$i];
            } elseif ($part !== $segments[$i]) {
                return false;
            }
        }
        return true;
    }
}
