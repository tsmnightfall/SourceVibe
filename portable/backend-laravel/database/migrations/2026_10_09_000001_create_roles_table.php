<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // DB dùng chung với backend Node: bỏ qua nếu bảng đã tồn tại
        if (Schema::hasTable('roles')) {
            return;
        }

        Schema::create('roles', function (Blueprint $table) {
            $table->unsignedInteger('id')->primary()->autoIncrement();
            $table->string('name')->unique();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('roles');
    }
};
