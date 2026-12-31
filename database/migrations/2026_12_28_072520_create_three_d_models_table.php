<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('three_d_models', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('category_id')->nullable()->constrained()->nullOnDelete();
            $table->string('title');
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            $table->enum('tier', ['free', 'premium'])->default('free');
            $table->decimal('price', 10, 2)->default(0);
            $table->string('source_format', 16)->default('glb');
            $table->string('source_file_path')->nullable();
            $table->string('glb_path');
            $table->string('thumbnail_path')->nullable();
            $table->unsignedBigInteger('file_size_bytes')->default(0);
            $table->unsignedInteger('downloads_count')->default(0);
            $table->boolean('is_published')->default(false)->index();
            $table->json('metadata')->nullable();
            $table->json('viewer_config')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('three_d_models');
    }
};
