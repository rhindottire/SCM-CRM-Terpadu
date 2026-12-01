<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Product;
use App\Models\PurchaseOrder;
use App\Models\PurchaseOrderItem;
use App\Models\PurchaseRequest;
use App\Models\Supplier;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class PurchasingController extends Controller
{
    public function suppliers(): Response
    {
        $suppliers = Supplier::withCount('products', 'purchaseOrders')
            ->orderBy('name')
            ->get();

        return Inertia::render('Purchasing/Suppliers', [
            'suppliers' => $suppliers,
        ]);
    }

    public function storeSupplier(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'code' => 'required|string|unique:suppliers,code',
            'name' => 'required|string|max:255',
            'contact_person' => 'nullable|string|max:255',
            'phone' => 'nullable|string|max:50',
            'email' => 'nullable|email|max:255',
            'address' => 'nullable|string',
            'lead_time_days' => 'required|integer|min:1',
            'status' => 'required|in:aktif,nonaktif',
        ]);

        $supplier = Supplier::create($validated);

        ActivityLog::create([
            'user_name' => 'Tim Pembelian',
            'role' => 'pembelian',
            'action' => 'create_supplier',
            'module' => 'SCM-Pembelian',
            'description' => "Menambahkan pemasok baru: {$supplier->code} - {$supplier->name}.",
            'created_at' => now(),
        ]);

        return back()->with('success', "Pemasok {$supplier->name} berhasil ditambahkan.");
    }

    public function requests(): Response
    {
        $requests = PurchaseRequest::with(['product', 'supplier'])
            ->latest('created_at')
            ->get();

        $suppliers = Supplier::where('status', 'aktif')->get(['id', 'code', 'name']);

        return Inertia::render('Purchasing/Requests', [
            'requests' => $requests,
            'suppliers' => $suppliers,
        ]);
    }

    public function approveRequestToPo(Request $request, PurchaseRequest $purchaseRequest): RedirectResponse
    {
        if ($purchaseRequest->status !== 'menunggu_persetujuan') {
            return back()->with('error', 'Permintaan ini sudah diproses atau dibatalkan.');
        }

        $validated = $request->validate([
            'supplier_id' => 'required|exists:suppliers,id',
            'quantity' => 'required|integer|min:1',
            'unit_price' => 'required|numeric|min:0',
        ]);

        DB::transaction(function () use ($purchaseRequest, $validated) {
            $supplier = Supplier::findOrFail($validated['supplier_id']);
            $product = $purchaseRequest->product;
            $qty = (int) $validated['quantity'];
            $unitPrice = (float) $validated['unit_price'];
            $subtotal = $qty * $unitPrice;

            $poNumber = 'PO-' . date('Ymd') . '-' . str_pad((string) (PurchaseOrder::count() + 1), 4, '0', STR_PAD_LEFT);
            $expectedDelivery = Carbon::now()->addDays($supplier->lead_time_days)->toDateString();

            $po = PurchaseOrder::create([
                'po_number' => $poNumber,
                'supplier_id' => $supplier->id,
                'order_date' => Carbon::now()->toDateString(),
                'expected_delivery_date' => $expectedDelivery,
                'total_amount' => $subtotal,
                'status' => 'disetujui',
                'created_by' => 'Tim Pembelian',
                'approved_by' => 'Dewi Lestari (Pembelian)',
                'notes' => "Diterbitkan dari permintaan otomatis {$purchaseRequest->pr_number} (Trigger Min Stok).",
            ]);

            PurchaseOrderItem::create([
                'purchase_order_id' => $po->id,
                'product_id' => $product->id,
                'purchase_request_id' => $purchaseRequest->id,
                'quantity' => $qty,
                'unit_price' => $unitPrice,
                'subtotal' => $subtotal,
            ]);

            $purchaseRequest->update([
                'status' => 'disetujui_po',
                'supplier_id' => $supplier->id,
                'requested_qty' => $qty,
                'purchase_order_id' => $po->id,
            ]);

            ActivityLog::create([
                'user_name' => 'Dewi Lestari',
                'role' => 'pembelian',
                'action' => 'approve_purchase_request',
                'module' => 'SCM-Pembelian',
                'description' => "Menyetujui permintaan otomatis {$purchaseRequest->pr_number} menjadi pesanan pembelian {$poNumber} ke {$supplier->name}.",
                'created_at' => now(),
            ]);
        });

        return back()->with('success', "Permintaan otomatis berhasil disetujui dan Purchase Order resmi telah diterbitkan.");
    }

    public function orders(): Response
    {
        $orders = PurchaseOrder::with(['supplier', 'items.product'])
            ->latest('order_date')
            ->get();

        $suppliers = Supplier::where('status', 'aktif')->get(['id', 'code', 'name']);
        $products = Product::orderBy('name')->get(['id', 'sku', 'name', 'cost_price', 'unit']);

        return Inertia::render('Purchasing/Orders', [
            'orders' => $orders,
            'suppliers' => $suppliers,
            'products' => $products,
        ]);
    }
}
