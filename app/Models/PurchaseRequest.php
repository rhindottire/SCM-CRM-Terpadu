<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PurchaseRequest extends Model
{
    protected $fillable = [
        'pr_number',
        'product_id',
        'current_stock_at_trigger',
        'min_stock_at_trigger',
        'requested_qty',
        'status', // menunggu_persetujuan, disetujui_po, ditolak, selesai
        'supplier_id',
        'trigger_reason',
        'purchase_order_id',
    ];

    protected function casts(): array
    {
        return [
            'current_stock_at_trigger' => 'integer',
            'min_stock_at_trigger' => 'integer',
            'requested_qty' => 'integer',
        ];
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class);
    }

    public function purchaseOrder(): BelongsTo
    {
        return $this->belongsTo(PurchaseOrder::class);
    }
}
