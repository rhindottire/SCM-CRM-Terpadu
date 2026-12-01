<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Customer;
use App\Models\Product;
use App\Models\PurchaseOrder;
use App\Models\PurchaseRequest;
use App\Models\SalesOrder;
use App\Models\SupportTicket;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $products = Product::all();
        $totalProducts = $products->count();
        $underStockProducts = $products->filter(fn ($p) => $p->isUnderStock());
        $underStockCount = $underStockProducts->count();
        $totalInventoryValuation = $products->sum(fn ($p) => $p->current_stock * (float) $p->cost_price);

        // Sales & Revenue
        $totalSalesOrders = SalesOrder::count();
        $totalRevenue = (float) SalesOrder::sum('total_amount');

        // Customer Retention KPI
        // Customers with >= 2 orders / total customers with >= 1 order
        $totalCustomers = Customer::count();
        $customersWithOrders = Customer::has('salesOrders')->withCount('salesOrders')->get();
        $repeatCustomersCount = $customersWithOrders->filter(fn ($c) => $c->sales_orders_count >= 2)->count();
        $retentionRate = $customersWithOrders->count() > 0
            ? round(($repeatCustomersCount / $customersWithOrders->count()) * 100, 1)
            : 0;

        // Support Tickets
        $openTicketsCount = SupportTicket::whereIn('status', ['open', 'in_progress'])->count();
        $resolvedTicketsCount = SupportTicket::where('status', 'resolved')->count();

        // Pending Automated Purchase Requests
        $pendingRequests = PurchaseRequest::with(['product', 'supplier'])
            ->where('status', 'menunggu_persetujuan')
            ->latest()
            ->get();

        // Recent Activity Logs
        $recentActivities = ActivityLog::latest('created_at')->limit(8)->get();

        // Recent Sales Orders
        $recentSales = SalesOrder::with('customer')
            ->latest('order_date')
            ->limit(5)
            ->get();

        return Inertia::render('Dashboard', [
            'metrics' => [
                'total_products' => $totalProducts,
                'under_stock_count' => $underStockCount,
                'inventory_valuation' => $totalInventoryValuation,
                'total_sales_orders' => $totalSalesOrders,
                'total_revenue' => $totalRevenue,
                'total_customers' => $totalCustomers,
                'repeat_customers_count' => $repeatCustomersCount,
                'retention_rate' => $retentionRate,
                'open_tickets_count' => $openTicketsCount,
                'resolved_tickets_count' => $resolvedTicketsCount,
                'pending_requests_count' => $pendingRequests->count(),
            ],
            'underStockProducts' => $underStockProducts->values(),
            'pendingRequests' => $pendingRequests,
            'recentActivities' => $recentActivities,
            'recentSales' => $recentSales,
        ]);
    }
}
