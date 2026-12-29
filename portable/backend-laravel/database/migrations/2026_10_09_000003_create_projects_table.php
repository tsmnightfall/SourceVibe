<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('projects')) {
            return;
        }

        Schema::create('projects', function (Blueprint $table) {
            $table->unsignedInteger('id')->primary()->autoIncrement();
            $table->string('name');
            $table->text('description')->nullable();
            $table->unsignedInteger('ownerId');
            $table->boolean('completed')->default(false);
            $table->dateTime('createdAt')->nullable();
            $table->dateTime('updatedAt')->nullable();
            $table->index('ownerId');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('projects');
    }
};
