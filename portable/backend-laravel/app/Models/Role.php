<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Bảng roles (id, name) — không có timestamp (giống backend Node).
 * Cột trong DB dùng camelCase vì do Sequelize (backend Node) tạo ra.
 */
class Role extends Model
{
    public const CREATED_AT = null;

    public const UPDATED_AT = null;

    protected $table = 'roles';

    protected $guarded = [];

    protected $casts = [
        'id' => 'integer',
    ];

    public function users(): HasMany
    {
        return $this->hasMany(User::class, 'roleId');
    }
}
