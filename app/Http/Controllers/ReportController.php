<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Services\InventoryReportService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ReportController extends Controller
{
    public function __construct(
        protected InventoryReportService $reportService
    ) {}

    public function stockReport(Request $request): Response
    {
        $startDate = $request->query('start_date');
        $endDate = $request->query('end_date');
        $productId = $request->query('product_id') ? (int) $request->query('product_id') : null;
        $category = $request->query('category');

        $reportData = $this->reportService->generateReport(
            $startDate,
            $endDate,
            $productId,
            $category
        );

        $allProducts = Product::orderBy('name')->get(['id', 'sku', 'name']);

        return Inertia::render('Reports/StockReport', [
            'report' => $reportData,
            'allProducts' => $allProducts,
        ]);
    }
}
