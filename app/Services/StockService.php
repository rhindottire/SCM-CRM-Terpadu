<?php

namespace App\Services;

use App\Models\ActivityLog;
use App\Models\Product;
use App\Models\PurchaseOrder;
use App\Models\PurchaseRequest;
use App\Models\StockMutation;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class StockService
{
    /**
     * Record a stock mutation and trigger automated replenishment if under min stock.
     */
    public function recordMutation(
        Product $product,
        string $type, // in, out, adjustment
        int $quantity,
        string $referenceType,
        ?int $referenceId = null,
        ?string $referenceNumber = null,
        ?string $notes = null,
        string $actorName = 'Sistem'
    ): StockMutation {
        return DB::transaction(function () use (
            $product,
            $type,
            $quantity,
            $referenceType,
            $referenceId,
            $referenceNumber,
            $notes,
            $actorName
        ) {
            $stockBefore = $product->current_stock;

            if ($type === 'in') {
                $stockAfter = $stockBefore + $quantity;
            } elseif ($type === 'out') {
                $stockAfter = max(0, $stockBefore - $quantity);
            } else { // adjustment
                $stockAfter = $quantity;
            }

            $product->update(['current_stock' => $stockAfter]);

            $mutation = StockMutation::create([
                'product_id' => $product->id,
                'type' => $type,
                'quantity' => $quantity,
                'reference_type' => $referenceType,
                'reference_id' => $referenceId,
                'reference_number' => $referenceNumber,
                'stock_before' => $stockBefore,
                'stock_after' => $stockAfter,
                'notes' => $notes,
                'created_by' => $actorName,
                'created_at' => Carbon::now(),
                'updated_at' => Carbon::now(),
            ]);

            // If stock dropped or adjusted, check for automatic replenishment trigger!
            if ($type === 'out' || ($type === 'adjustment' && $stockAfter <= $product->min_stock)) {
                $this->checkAndTriggerReplenishment($product, $referenceNumber, $actorName);
            }

            return $mutation;
        });
    }

    /**
     * ZERO-CLICK AUTOMATIC REPLENISHMENT TRIGGER
     * Automatically creates a Purchase Request when current_stock <= min_stock, without any manual button click.
     */
    public function checkAndTriggerReplenishment(
        Product $product,
        ?string $triggerRef = null,
        string $actor = 'Sistem'
    ): ?PurchaseRequest {
        if ($product->current_stock > $product->min_stock) {
            return null;
        }

        // Check if there is already an active pending purchase request for this product
        $existingActiveRequest = PurchaseRequest::where('product_id', $product->id)
            ->whereIn('status', ['menunggu_persetujuan', 'disetujui_po'])
            ->first();

        if ($existingActiveRequest) {
            return $existingActiveRequest;
        }

        // Dynamic Formula: (Min Stock * 2) - Current Stock (optimal safe stock buffer)
        $requestedQty = max(1, ($product->min_stock * 2) - $product->current_stock);
        $prNumber = 'PR-AUTO-' . date('Ymd') . '-' . str_pad((string) (PurchaseRequest::count() + 1), 4, '0', STR_PAD_LEFT);

        $reason = "Otomatis Sistem: Stok saat ini ({$product->current_stock} {$product->unit}) berada di bawah batas minimum ({$product->min_stock} {$product->unit})";
        if ($triggerRef) {
            $reason .= " akibat transaksi {$triggerRef}.";
        } else {
            $reason .= ".";
        }

        $purchaseRequest = PurchaseRequest::create([
            'pr_number' => $prNumber,
            'product_id' => $product->id,
            'current_stock_at_trigger' => $product->current_stock,
            'min_stock_at_trigger' => $product->min_stock,
            'requested_qty' => $requestedQty,
            'status' => 'menunggu_persetujuan',
            'supplier_id' => $product->supplier_id,
            'trigger_reason' => $reason,
        ]);

        // Audit Trail log
        ActivityLog::create([
            'user_name' => 'Sistem Otonom SCM',
            'role' => 'sistem',
            'action' => 'auto_replenishment_trigger',
            'module' => 'SCM-Gudang',
            'description' => "Permintaan pengadaan {$prNumber} ({$requestedQty} {$product->unit} {$product->name}) otomatis dibuat ke tim Pembelian.",
            'created_at' => Carbon::now(),
        ]);

        return $purchaseRequest;
    }

    /**
     * Process Goods Receipt from an approved Purchase Order.
     * Increases stock, creates incoming mutation, and resolves purchase requests.
     */
    public function receivePurchaseOrder(PurchaseOrder $po, string $actorName = 'Admin Gudang'): void
    {
        DB::transaction(function () use ($po, $actorName) {
            foreach ($po->items as $item) {
                $this->recordMutation(
                    $item->product,
                    'in',
                    $item->quantity,
                    'purchase_order',
                    $po->id,
                    $po->po_number,
                    "Penerimaan barang dari PO {$po->po_number}",
                    $actorName
                );

                if ($item->purchase_request_id) {
                    PurchaseRequest::where('id', $item->purchase_request_id)
                        ->update(['status' => 'selesai']);
                }
            }

            $po->update([
                'status' => 'diterima',
                'received_date' => Carbon::now()->toDateString(),
            ]);

            ActivityLog::create([
                'user_name' => $actorName,
                'role' => 'admin_gudang',
                'action' => 'receive_purchase_order',
                'module' => 'SCM-Gudang',
                'description' => "Menerima barang fisik untuk {$po->po_number}. Stok produk terkait telah otomatis ditambahkan.",
                'created_at' => Carbon::now(),
            ]);
        });
    }
}
