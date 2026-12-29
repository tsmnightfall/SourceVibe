<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
use App\Services\PasswordService;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed 4 vai trò (id khớp backend Node: 1=admin, 2=manager, 3=client, 4=developer)
     * + tạo 1 user admin mặc định nếu chưa có (để demo với frontend).
     *
     * An toàn khi DB dùng chung: firstOrCreate / doesntExist.
     */
    public function run(): void
    {
        foreach (['admin', 'manager', 'client', 'developer'] as $name) {
            Role::firstOrCreate(['name' => $name]);
        }

        if (User::where('roleId', 1)->doesntExist()) {
            User::create([
                'name' => 'Admin',
                'email' => 'admin@sourcevibe.com',
                'password' => PasswordService::hash('Admin@123'),
                'roleId' => 1,
            ]);
        }
    }
}
