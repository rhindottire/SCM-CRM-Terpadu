<?php

namespace App\Services;

use App\Models\Product;
use App\Models\StockMutation;
use Carbon\Carbon;
use Illuminate\Support\Collection;

class InventoryReportService
{
    /**
     * Generate dynamic point-in-time stock reconciliation report based on date range.
     *
     * @param string|null $startDate 'YYYY-MM-DD'
     * @param string|null $endDate 'YYYY-MM-DD'
     * @param int|null $productId
     * @param string|null $category
     * @return array
     */
    public function generateReport(
        ?string $startDate = null,
        ?string $endDate = null,
        ?int $productId = null,
        ?string $category = null
    ): array {
        $now = Carbon::now();
        $start = $startDate ? Carbon::parse($startDate)->startOfDay() : $now->copy()->subDays(30)->startOfDay();
        $end = $endDate ? Carbon::parse($endDate)->endOfDay() : $now->copy()->endOfDay();

        // Ensure start is not after end
        if ($start->gt($end)) {
            $temp = $start;
            $start = $end->copy()->startOfDay();
            $end = $temp->copy()->endOfDay();
        }

        $query = Product::with('supplier');

        if ($productId) {
            $query->where('id', $productId);
        }

        if ($category && $category !== 'Semua') {
            $query->where('category', $category);
        }

        $products = $query->orderBy('name')->get();

        $productReports = [];
        $totalOpeningQty = 0;
        $totalInQty = 0;
        $totalOutQty = 0;
        $totalClosingQty = 0;
        $totalValuation = 0;
        $criticalCount = 0;

        foreach ($products as $product) {
            // 1. Calculate Opening Stock (Position at Start Date 00:00:00)
            // Look for the latest mutation record before $start
            $latestBeforeStart = StockMutation::where('product_id', $product->id)
                ->where('created_at', '<', $start)
                ->orderByDesc('created_at')
                ->orderByDesc('id')
                ->first();

            $openingStock = $latestBeforeStart ? $latestBeforeStart->stock_after : 0;

            // 2. Calculate Inflow and Outflow within the Period [start, end]
            $periodMutations = StockMutation::where('product_id', $product->id)
                ->whereBetween('created_at', [$start, $end])
                ->get();

            $totalIn = $periodMutations->where('type', 'in')->sum('quantity');
            $totalOut = $periodMutations->where('type', 'out')->sum('quantity');

            // 3. Calculate Closing Stock (Position at End Date 23:59:59)
            // Look for the latest mutation record on or before $end
            $latestBeforeEnd = StockMutation::where('product_id', $product->id)
                ->where('created_at', '<=', $end)
                ->orderByDesc('created_at')
                ->orderByDesc('id')
                ->first();

            if ($latestBeforeEnd) {
                $closingStock = $latestBeforeEnd->stock_after;
            } else {
                $closingStock = $openingStock + $totalIn - $totalOut;
            }

            $valuation = $closingStock * (float) $product->cost_price;
            $isCritical = $closingStock <= $product->min_stock;

            if ($isCritical) {
                $criticalCount++;
            }

            $totalOpeningQty += $openingStock;
            $totalInQty += $totalIn;
            $totalOutQty += $totalOut;
            $totalClosingQty += $closingStock;
            $totalValuation += $valuation;

            $productReports[] = [
                'product_id' => $product->id,
                'sku' => $product->sku,
                'name' => $product->name,
                'category' => $product->category,
                'unit' => $product->unit,
                'min_stock' => $product->min_stock,
                'cost_price' => (float) $product->cost_price,
                'selling_price' => (float) $product->selling_price,
                'supplier_name' => $product->supplier ? $product->supplier->name : '-',
                'opening_stock' => $openingStock,
                'total_in' => $totalIn,
                'total_out' => $totalOut,
                'closing_stock' => $closingStock,
                'valuation' => $valuation,
                'is_critical' => $isCritical,
                'current_live_stock' => $product->current_stock,
            ];
        }

        // Timeline of detailed transaction movements during the period
        $timelineQuery = StockMutation::with('product')
            ->whereBetween('created_at', [$start, $end]);

        if ($productId) {
            $timelineQuery->where('product_id', $productId);
        }

        $timelineMutations = $timelineQuery->orderByDesc('created_at')
            ->orderByDesc('id')
            ->limit(100)
            ->get()
            ->map(function ($m) {
                return [
                    'id' => $m->id,
                    'product_sku' => $m->product ? $m->product->sku : '-',
                    'product_name' => $m->product ? $m->product->name : '-',
                    'type' => $m->type,
                    'quantity' => $m->quantity,
                    'reference_type' => $m->reference_type,
                    'reference_number' => $m->reference_number,
                    'stock_before' => $m->stock_before,
                    'stock_after' => $m->stock_after,
                    'notes' => $m->notes,
                    'created_by' => $m->created_by,
                    'created_at' => $m->created_at->format('Y-m-d H:i:s'),
                ];
            });

        return [
            'filter' => [
                'start_date' => $start->toDateString(),
                'end_date' => $end->toDateString(),
                'product_id' => $productId,
                'category' => $category ?? 'Semua',
            ],
            'summary' => [
                'total_products' => count($products),
                'total_opening_qty' => $totalOpeningQty,
                'total_in_qty' => $totalInQty,
                'total_out_qty' => $totalOutQty,
                'total_closing_qty' => $totalClosingQty,
                'total_valuation' => $totalValuation,
                'critical_products_count' => $criticalCount,
            ],
            'products' => $productReports,
            'timeline' => $timelineMutations,
            'categories' => Product::distinct()->pluck('category')->filter()->values(),
        ];
    }
}
