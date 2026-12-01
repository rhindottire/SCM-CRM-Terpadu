<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('activity_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('user_name')->default('Sistem');
            $table->string('role')->default('sistem'); // admin_gudang, pembelian, sales_cs, pemilik, sistem
            $table->string('action'); // auto_replenishment, create_order, receive_po, approve_po, create_ticket, etc.
            $table->string('module'); // SCM-Gudang, SCM-Pembelian, CRM-Sales, CRM-Support, Sistem
            $table->text('description');
            $table->string('ip_address')->nullable();
            $table->timestamp('created_at')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('activity_logs');
    }
};
