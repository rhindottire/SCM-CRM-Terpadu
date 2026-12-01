<?php

use App\Http\Controllers\ActivityLogController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\PurchasingController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\RoleSwitchController;
use App\Http\Controllers\SalesController;
use App\Http\Controllers\SupportTicketController;
use App\Http\Controllers\WarehouseController;
use Illuminate\Support\Facades\Route;

// Quick Role Switcher (for seamless demo during exam)
Route::post('/role/switch/{role}', [RoleSwitchController::class, 'switch'])->name('role.switch');

// Dashboard (Executive View for Pemilik & general overview)
Route::get('/', fn () => redirect()->route('dashboard'));
Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

// Admin Gudang Modul (SCM - Inventory)
Route::prefix('warehouse')->name('warehouse.')->group(function () {
    Route::get('/products', [WarehouseController::class, 'products'])->name('products');
    Route::post('/products', [WarehouseController::class, 'storeProduct'])->name('products.store');
    Route::put('/products/{product}', [WarehouseController::class, 'updateProduct'])->name('products.update');
    Route::get('/mutations', [WarehouseController::class, 'mutations'])->name('mutations');
    Route::post('/adjustments', [WarehouseController::class, 'storeAdjustment'])->name('adjustments.store');
    Route::get('/receipts', [WarehouseController::class, 'receipts'])->name('receipts');
    Route::post('/receipts/{order}/receive', [WarehouseController::class, 'receivePo'])->name('receipts.receive');
});

// Tim Pembelian Modul (SCM - Procurement)
Route::prefix('purchasing')->name('purchasing.')->group(function () {
    Route::get('/suppliers', [PurchasingController::class, 'suppliers'])->name('suppliers');
    Route::post('/suppliers', [PurchasingController::class, 'storeSupplier'])->name('suppliers.store');
    Route::get('/requests', [PurchasingController::class, 'requests'])->name('requests');
    Route::post('/requests/{purchaseRequest}/approve', [PurchasingController::class, 'approveRequestToPo'])->name('requests.approve');
    Route::get('/orders', [PurchasingController::class, 'orders'])->name('orders');
});

// Tim Sales & CS Modul (CRM)
Route::prefix('sales')->name('sales.')->group(function () {
    Route::get('/customers', [SalesController::class, 'customers'])->name('customers');
    Route::post('/customers', [SalesController::class, 'storeCustomer'])->name('customers.store');
    Route::get('/orders', [SalesController::class, 'orders'])->name('orders');
    Route::post('/orders', [SalesController::class, 'storeOrder'])->name('orders.store');
});

Route::prefix('crm')->name('crm.')->group(function () {
    Route::get('/tickets', [SupportTicketController::class, 'index'])->name('tickets');
    Route::post('/tickets', [SupportTicketController::class, 'store'])->name('tickets.store');
    Route::put('/tickets/{ticket}/status', [SupportTicketController::class, 'updateStatus'])->name('tickets.status');
});

// Laporan Stok Dinamis (Point-in-Time Inventory Reconciliation)
Route::get('/reports/stock', [ReportController::class, 'stockReport'])->name('reports.stock');

// Catatan Aktivitas Penting (Audit Trail)
Route::get('/activity-logs', [ActivityLogController::class, 'index'])->name('activity-logs');
