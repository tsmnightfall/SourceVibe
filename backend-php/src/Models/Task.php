<?php

declare(strict_types=1);

namespace SourceVibe\Models;

use SourceVibe\Database;
use SourceVibe\Util;

/**
 * Model bảng tasks.
 *
 * Danh sách/chi tiết task kèm quan hệ: assignee (user),
 * comments (kèm author), project — giống include của backend Node.
 */
final class Task
{
    /**
     * Lấy task kèm relations (nếu $withRelations = true).
     *
     * @return array<string, mixed>|null
     */
    public static function findById(int $id, bool $withRelations = true): ?array
    {
        $stmt = Database::pdo()->prepare('SELECT * FROM tasks WHERE id = ?');
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        if (!$row) {
            return null;
        }
        if (!$withRelations) {
            return self::format($row);
        }
        $ctx = self::relationsFor([$row]);
        return self::format($row, $ctx);
    }

    /**
     * Danh sách task theo project (hoặc tất cả nếu null), kèm relations.
     * Query được batch để tránh N+1.
     *
     * @return array<int, array<string, mixed>>
     */
    public static function listForProject(?int $projectId): array
    {
        if ($projectId === null) {
            $rows = Database::pdo()->query('SELECT * FROM tasks ORDER BY id')->fetchAll();
        } else {
            $stmt = Database::pdo()->prepare('SELECT * FROM tasks WHERE projectId = ? ORDER BY id');
            $stmt->execute([$projectId]);
            $rows = $stmt->fetchAll();
        }
        if ($rows === []) {
            return [];
        }
        $ctx = self::relationsFor($rows);
        return array_map(static function ($r) use ($ctx) {
            return self::format($r, $ctx);
        }, $rows);
    }

    /**
     * Chỉ lấy (id) của các task trong project — dùng khi xoá project hàng loạt.
     *
     * @return array<int, array{id: int}>
     */
    public static function listSimpleByProject(int $projectId): array
    {
        $stmt = Database::pdo()->prepare('SELECT id FROM tasks WHERE projectId = ?');
        $stmt->execute([$projectId]);
        return array_map(static function ($r) {
            return ['id' => (int)$r['id']];
        }, $stmt->fetchAll());
    }

    /**
     * @param array<string, mixed> $data Các field: title, description, status,
     *                                   projectId, assigneeId (tuỳ chọn), dueDate
     * @return array<string, mixed>
     */
    public static function create(array $data): array
    {
        $now = date('Y-m-d H:i:s');
        $stmt = Database::pdo()->prepare(
            'INSERT INTO tasks (title, description, status, projectId, assigneeId, dueDate, createdAt, updatedAt)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([
            $data['title'],
            $data['description'] ?? null,
            $data['status'] ?? 'todo',
            $data['projectId'],
            $data['assigneeId'] ?? null,
            $data['dueDate'] ?? null,
            $now,
            $now,
        ]);
        return self::findById((int)Database::pdo()->lastInsertId(), false) ?? [];
    }

    /**
     * @param array<string, mixed> $fields Cho phép: title, description, status,
     *                                     projectId, assigneeId, dueDate
     */
    public static function update(int $id, array $fields): void
    {
        $allowed = ['title', 'description', 'status', 'projectId', 'assigneeId', 'dueDate'];
        $sets = [];
        $values = [];
        foreach ($fields as $key => $value) {
            if (in_array($key, $allowed, true)) {
                $sets[] = "$key = ?";
                $values[] = $value;
            }
        }
        if ($sets === []) {
            return;
        }
        $sets[] = 'updatedAt = ?';
        $values[] = date('Y-m-d H:i:s');
        $values[] = $id;
        Database::pdo()->prepare('UPDATE tasks SET ' . implode(', ', $sets) . ' WHERE id = ?')
            ->execute($values);
    }

    public static function delete(int $id): void
    {
        Database::pdo()->prepare('DELETE FROM tasks WHERE id = ?')->execute([$id]);
    }

    public static function deleteByProject(int $projectId): void
    {
        Database::pdo()->prepare('DELETE FROM tasks WHERE projectId = ?')->execute([$projectId]);
    }

    public static function count(): int
    {
        return (int)Database::pdo()->query('SELECT COUNT(*) AS c FROM tasks')->fetch()['c'];
    }

    /**
     * Gom các quan hệ (assignee, comments+author, project) cho một nhóm task.
     *
     * @param array<int, array<string, mixed>> $rows
     * @return array{assignees: array<int, array>, comments: array<int, array<int, array>>, projects: array<int, array>}
     */
    private static function relationsFor(array $rows): array
    {
        $taskIds = [];
        $assigneeIds = [];
        $projectIds = [];
        foreach ($rows as $r) {
            $taskIds[] = (int)$r['id'];
            if ($r['assigneeId'] !== null) {
                $assigneeIds[] = (int)$r['assigneeId'];
            }
            $projectIds[] = (int)$r['projectId'];
        }

        $assignees = User::findByIds(array_values(array_unique($assigneeIds)));
        $projects = Project::findByIds(array_values(array_unique($projectIds)));
        $commentsByTask = Comment::groupByTaskIds($taskIds);

        return [
            'assignees' => $assignees,
            'comments' => $commentsByTask,
            'projects' => $projects,
        ];
    }

    /**
     * @param array<string, mixed> $row
     * @param array<string, mixed>|null $ctx
     * @return array<string, mixed>
     */
    private static function format(array $row, ?array $ctx = null): array
    {
        $out = [
            'id' => (int)$row['id'],
            'title' => $row['title'],
            'description' => $row['description'],
            'status' => $row['status'],
            'projectId' => (int)$row['projectId'],
            'assigneeId' => $row['assigneeId'] === null ? null : (int)$row['assigneeId'],
            'dueDate' => Util::iso($row['dueDate'] ?? null),
            'createdAt' => Util::iso($row['createdAt'] ?? null),
            'updatedAt' => Util::iso($row['updatedAt'] ?? null),
        ];
        if ($ctx !== null) {
            $out['assignee'] = $row['assigneeId'] === null
                ? null
                : ($ctx['assignees'][(int)$row['assigneeId']] ?? null);
            $out['comments'] = $ctx['comments'][(int)$row['id']] ?? [];
            $out['project'] = $ctx['projects'][(int)$row['projectId']] ?? null;
        }
        return $out;
    }
}
