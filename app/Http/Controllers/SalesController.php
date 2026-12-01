<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Customer;
use App\Models\Product;
use App\Models\SalesOrder;
use App\Models\SalesOrderItem;
use App\Services\StockService;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class SalesController extends Controller
{
    public function __construct(
        protected StockService $stockService
    ) {}

    public function customers(): Response
    {
        $customers = Customer::withCount('salesOrders', 'supportTickets')
            ->orderBy('name')
            ->get();

        return Inertia::render('Sales/Customers', [
            'customers' => $customers,
        ]);
    }

    public function storeCustomer(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'code' => 'required|string|unique:customers,code',
            'name' => 'required|string|max:255',
            'company_name' => 'nullable|string|max:255',
            'phone' => 'nullable|string|max:50',
            'email' => 'nullable|email|max:255',
            'address' => 'nullable|string',
            'segment' => 'required|in:retail,corporate,reseller,vip',
        ]);

        $customer = Customer::create($validated);

        ActivityLog::create([
            'user_name' => 'Tim Sales',
            'role' => 'sales_cs',
            'action' => 'create_customer',
            'module' => 'CRM-Sales',
            'description' => "Menambahkan data pelanggan baru: {$customer->code} - {$customer->name} ({$customer->segment}).",
            'created_at' => now(),
        ]);

        return back()->with('success', "Pelanggan {$customer->name} berhasil didaftarkan.");
    }

    public function orders(): Response
    {
        $orders = SalesOrder::with(['customer', 'items.product'])
            ->latest('order_date')
            ->get();

        $customers = Customer::orderBy('name')->get(['id', 'code', 'name', 'company_name']);
        $products = Product::where('current_stock', '>', 0)
            ->orderBy('name')
            ->get(['id', 'sku', 'name', 'selling_price', 'current_stock', 'min_stock', 'unit']);

        return Inertia::render('Sales/Orders', [
            'orders' => $orders,
            'customers' => $customers,
            'products' => $products,
        ]);
    }

    public function storeOrder(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'customer_id' => 'required|exists:customers,id',
            'payment_method' => 'required|string',
            'notes' => 'nullable|string',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
        ]);

        // Validate stock availability
        foreach ($validated['items'] as $item) {
            $product = Product::findOrFail($item['product_id']);
            if ($product->current_stock < $item['quantity']) {
                return back()->with('error', "Stok untuk {$product->name} tidak mencukupi (Tersisa: {$product->current_stock}, Diminta: {$item['quantity']}).");
            }
        }

        DB::transaction(function () use ($validated) {
            $customer = Customer::findOrFail($validated['customer_id']);
            $soNumber = 'SO-' . date('Ymd') . '-' . str_pad((string) (SalesOrder::count() + 1), 4, '0', STR_PAD_LEFT);

            $salesOrder = SalesOrder::create([
                'so_number' => $soNumber,
                'customer_id' => $customer->id,
                'order_date' => Carbon::now()->toDateString(),
                'total_amount' => 0, // will compute below
                'payment_method' => $validated['payment_method'],
                'status' => 'selesai',
                'created_by' => 'Rian Pratama (Sales)',
                'notes' => $validated['notes'] ?? null,
            ]);

            $totalAmount = 0;

            foreach ($validated['items'] as $item) {
                $product = Product::findOrFail($item['product_id']);
                $qty = (int) $item['quantity'];
                $price = (float) $product->selling_price;
                $subtotal = $qty * $price;
                $totalAmount += $subtotal;

                SalesOrderItem::create([
                    'sales_order_id' => $salesOrder->id,
                    'product_id' => $product->id,
                    'quantity' => $qty,
                    'unit_price' => $price,
                    'subtotal' => $subtotal,
                ]);

                // Mutate stock out -> This automatically invokes checkAndTriggerReplenishment()!
                $this->stockService->recordMutation(
                    $product,
                    'out',
                    $qty,
                    'sales_order',
                    $salesOrder->id,
                    $salesOrder->so_number,
                    "Pengiriman barang untuk pesanan {$salesOrder->so_number}",
                    'Rian Pratama (Sales)'
                );
            }

            $salesOrder->update(['total_amount' => $totalAmount]);

            ActivityLog::create([
                'user_name' => 'Rian Pratama',
                'role' => 'sales_cs',
                'action' => 'create_sales_order',
                'module' => 'CRM-Sales',
                'description' => "Menerbitkan pesanan penjualan {$salesOrder->so_number} untuk {$customer->name} senilai Rp " . number_format($totalAmount, 0, ',', '.') . ".",
                'created_at' => now(),
            ]);
        });

        return back()->with('success', 'Pesanan penjualan berhasil dibuat, stok telah dipotong, dan verifikasi batas minimum stok berjalan otomatis.');
    }
}
