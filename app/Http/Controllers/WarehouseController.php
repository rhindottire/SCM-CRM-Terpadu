<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Product;
use App\Models\PurchaseOrder;
use App\Models\StockMutation;
use App\Models\Supplier;
use App\Services\StockService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class WarehouseController extends Controller
{
    public function __construct(
        protected StockService $stockService
    ) {}

    public function products(Request $request): Response
    {
        $category = $request->query('category');
        $status = $request->query('status'); // all, critical, safe

        $query = Product::with('supplier')->orderBy('name');

        if ($category && $category !== 'Semua') {
            $query->where('category', $category);
        }

        $products = $query->get()->map(function ($p) {
            return [
                'id' => $p->id,
                'sku' => $p->sku,
                'name' => $p->name,
                'category' => $p->category,
                'unit' => $p->unit,
                'cost_price' => (float) $p->cost_price,
                'selling_price' => (float) $p->selling_price,
                'min_stock' => $p->min_stock,
                'current_stock' => $p->current_stock,
                'supplier_id' => $p->supplier_id,
                'supplier_name' => $p->supplier ? $p->supplier->name : '-',
                'description' => $p->description,
                'is_under_stock' => $p->isUnderStock(),
            ];
        });

        if ($status === 'critical') {
            $products = $products->filter(fn ($p) => $p['is_under_stock'])->values();
        } elseif ($status === 'safe') {
            $products = $products->filter(fn ($p) => !$p['is_under_stock'])->values();
        }

        return Inertia::render('Warehouse/Products', [
            'products' => $products,
            'suppliers' => Supplier::where('status', 'aktif')->get(['id', 'code', 'name']),
            'categories' => Product::distinct()->pluck('category')->filter()->values(),
            'filters' => [
                'category' => $category ?? 'Semua',
                'status' => $status ?? 'all',
            ],
        ]);
    }

    public function storeProduct(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'sku' => 'required|string|unique:products,sku',
            'name' => 'required|string|max:255',
            'category' => 'required|string',
            'unit' => 'required|string',
            'cost_price' => 'required|numeric|min:0',
            'selling_price' => 'required|numeric|min:0',
            'min_stock' => 'required|integer|min:1',
            'initial_stock' => 'nullable|integer|min:0',
            'supplier_id' => 'nullable|exists:suppliers,id',
            'description' => 'nullable|string',
        ]);

        $initialStock = (int) ($validated['initial_stock'] ?? 0);
        unset($validated['initial_stock']);

        $product = Product::create([
            ...$validated,
            'current_stock' => 0,
        ]);

        if ($initialStock > 0) {
            $this->stockService->recordMutation(
                $product,
                'in',
                $initialStock,
                'initial_stock',
                null,
                'INIT-' . date('Ymd') . '-' . $product->id,
                'Saldo awal persediaan master barang',
                'Admin Gudang'
            );
        } else {
            // Check if 0 <= min_stock, which triggers replenishment!
            $this->stockService->checkAndTriggerReplenishment($product, 'pendaftaran barang baru', 'Admin Gudang');
        }

        ActivityLog::create([
            'user_name' => 'Admin Gudang',
            'role' => 'admin_gudang',
            'action' => 'create_product',
            'module' => 'SCM-Gudang',
            'description' => "Menambahkan produk baru {$product->sku} - {$product->name} (Min Stok: {$product->min_stock}).",
            'created_at' => now(),
        ]);

        return back()->with('success', "Produk {$product->name} berhasil disimpan.");
    }

    public function updateProduct(Request $request, Product $product): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'category' => 'required|string',
            'unit' => 'required|string',
            'cost_price' => 'required|numeric|min:0',
            'selling_price' => 'required|numeric|min:0',
            'min_stock' => 'required|integer|min:1',
            'supplier_id' => 'nullable|exists:suppliers,id',
            'description' => 'nullable|string',
        ]);

        $oldMinStock = $product->min_stock;
        $product->update($validated);

        // Check if new min stock is now >= current stock
        if ($product->current_stock <= $product->min_stock) {
            $this->stockService->checkAndTriggerReplenishment($product, 'perubahan batas min stok', 'Admin Gudang');
        }

        ActivityLog::create([
            'user_name' => 'Admin Gudang',
            'role' => 'admin_gudang',
            'action' => 'update_product',
            'module' => 'SCM-Gudang',
            'description' => "Memperbarui produk {$product->sku} (Min Stok diubah dari {$oldMinStock} ke {$product->min_stock}).",
            'created_at' => now(),
        ]);

        return back()->with('success', "Data produk {$product->name} berhasil diperbarui.");
    }

    public function mutations(): Response
    {
        $mutations = StockMutation::with('product')
            ->latest('created_at')
            ->limit(100)
            ->get();

        $products = Product::orderBy('name')->get(['id', 'sku', 'name', 'unit', 'current_stock', 'min_stock']);

        return Inertia::render('Warehouse/Mutations', [
            'mutations' => $mutations,
            'products' => $products,
        ]);
    }

    public function storeAdjustment(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'product_id' => 'required|exists:products,id',
            'new_stock' => 'required|integer|min:0',
            'notes' => 'required|string|max:255',
        ]);

        $product = Product::findOrFail($validated['product_id']);
        $newStock = (int) $validated['new_stock'];
        $diff = abs($newStock - $product->current_stock);
        $type = $newStock >= $product->current_stock ? 'in' : 'out';

        $this->stockService->recordMutation(
            $product,
            $type,
            $diff,
            'manual_adjustment',
            null,
            'ADJ-' . date('Ymd') . '-' . $product->id,
            "Penyesuaian stok manual: {$validated['notes']} (stok disesuaikan ke {$newStock})",
            'Admin Gudang'
        );

        ActivityLog::create([
            'user_name' => 'Admin Gudang',
            'role' => 'admin_gudang',
            'action' => 'manual_stock_adjustment',
            'module' => 'SCM-Gudang',
            'description' => "Penyesuaian stok {$product->name} menjadi {$newStock} unit. Alasan: {$validated['notes']}.",
            'created_at' => now(),
        ]);

        return back()->with('success', "Stok {$product->name} berhasil disesuaikan menjadi {$newStock} unit.");
    }

    public function receipts(): Response
    {
        // POs that are approved and awaiting receipt
        $purchaseOrders = PurchaseOrder::with(['supplier', 'items.product'])
            ->whereIn('status', ['disetujui', 'diterima'])
            ->latest('order_date')
            ->get();

        return Inertia::render('Warehouse/Receipts', [
            'purchaseOrders' => $purchaseOrders,
        ]);
    }

    public function receivePo(PurchaseOrder $order): RedirectResponse
    {
        if ($order->status === 'diterima') {
            return back()->with('error', 'Pesanan pembelian ini sudah diterima sebelumnya.');
        }

        $this->stockService->receivePurchaseOrder($order, 'Admin Gudang');

        return back()->with('success', "Barang dari PO {$order->po_number} berhasil diterima dan stok gudang telah diperbarui.");
    }
}
