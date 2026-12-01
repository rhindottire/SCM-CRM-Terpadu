<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('purchase_requests', function (Blueprint $table) {
            $table->id();
            $table->string('pr_number')->unique();
            $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();
            $table->integer('current_stock_at_trigger');
            $table->integer('min_stock_at_trigger');
            $table->integer('requested_qty');
            $table->string('status')->default('menunggu_persetujuan'); // menunggu_persetujuan, disetujui_po, ditolak, selesai
            $table->foreignId('supplier_id')->nullable()->constrained('suppliers')->nullOnDelete();
            $table->text('trigger_reason')->nullable(); // misal: "Otomatis sistem: Stok (3) mencapai batas minimum (5)"
            $table->unsignedBigInteger('purchase_order_id')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('purchase_requests');
    }
};
