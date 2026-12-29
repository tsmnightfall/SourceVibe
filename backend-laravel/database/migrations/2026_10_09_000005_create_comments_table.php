<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('comments')) {
            return;
        }

        Schema::create('comments', function (Blueprint $table) {
            $table->unsignedInteger('id')->primary()->autoIncrement();
            $table->text('body');
            $table->unsignedInteger('taskId');
            $table->unsignedInteger('authorId')->nullable();
            $table->dateTime('createdAt')->nullable();
            $table->dateTime('updatedAt')->nullable();
            $table->index('taskId');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('comments');
    }
};
