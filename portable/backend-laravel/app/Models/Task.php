<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Bảng tasks.
 */
class Task extends Model
{
    public const CREATED_AT = 'createdAt';

    public const UPDATED_AT = 'updatedAt';

    protected $table = 'tasks';

    protected $guarded = [];

    protected $casts = [
        'id' => 'integer',
        'projectId' => 'integer',
        'assigneeId' => 'integer',
        'dueDate' => 'date',
        'createdAt' => 'datetime',
        'updatedAt' => 'datetime',
    ];

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class, 'projectId');
    }

    public function assignee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigneeId');
    }

    public function comments(): HasMany
    {
        return $this->hasMany(Comment::class, 'taskId');
    }
}
