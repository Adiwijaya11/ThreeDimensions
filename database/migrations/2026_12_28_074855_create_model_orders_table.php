<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('model_orders', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('three_d_model_id')->nullable()->constrained('three_d_models')->nullOnDelete();
            $table->string('model_slug')->index();
            $table->string('model_title');
            $table->string('order_code')->unique();
            $table->string('payment_method', 40);
            $table->decimal('amount', 10, 2)->default(0);
            $table->string('status', 20)->default('paid')->index();
            $table->timestamp('paid_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('model_orders');
    }
};
