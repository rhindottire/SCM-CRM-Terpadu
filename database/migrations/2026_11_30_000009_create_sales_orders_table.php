<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sales_orders', function (Blueprint $table) {
            $table->id();
            $table->string('so_number')->unique();
            $table->foreignId('customer_id')->constrained('customers')->cascadeOnDelete();
            $table->date('order_date');
            $table->decimal('total_amount', 15, 2)->default(0);
            $table->string('payment_method')->default('Transfer Bank'); // Transfer Bank, Tempo 30 Hari, Tunai
            $table->string('status')->default('selesai'); // selesai, diproses, dibatalkan
            $table->string('created_by')->default('Tim Sales');
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sales_orders');
    }
};
