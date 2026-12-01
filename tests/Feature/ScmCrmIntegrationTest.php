<?php

namespace Tests\Feature;

use App\Models\Customer;
use App\Models\Product;
use App\Models\PurchaseOrder;
use App\Models\PurchaseRequest;
use App\Models\StockMutation;
use App\Models\Supplier;
use App\Services\InventoryReportService;
use App\Services\StockService;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ScmCrmIntegrationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    public function test_all_primary_pages_render_successfully(): void
    {
        $this->get('/dashboard')->assertOk();
        $this->get('/warehouse/products')->assertOk();
        $this->get('/warehouse/mutations')->assertOk();
        $this->get('/warehouse/receipts')->assertOk();
        $this->get('/purchasing/requests')->assertOk();
        $this->get('/purchasing/orders')->assertOk();
        $this->get('/purchasing/suppliers')->assertOk();
        $this->get('/sales/customers')->assertOk();
        $this->get('/sales/orders')->assertOk();
        $this->get('/crm/tickets')->assertOk();
        $this->get('/reports/stock')->assertOk();
        $this->get('/activity-logs')->assertOk();
    }

    public function test_zero_click_auto_replenishment_triggered_when_stock_drops_below_min(): void
    {
        // Pick a product with stock above min
        // Product 1 (Laptop Asus) has stock 12, min 5
        $product = Product::find(1);
        $this->assertTrue($product->current_stock > $product->min_stock);

        $customer = Customer::first();

        // Customer buys 8 units -> stock drops from 12 to 4 (which is <= min_stock 5)
        $response = $this->post('/sales/orders', [
            'customer_id' => $customer->id,
            'payment_method' => 'Transfer Bank',
            'notes' => 'Testing auto replenishment trigger',
            'items' => [
                ['product_id' => $product->id, 'quantity' => 8],
            ],
        ]);

        $response->assertSessionHas('success');

        $product->refresh();
        $this->assertEquals(4, $product->current_stock);
        $this->assertTrue($product->isUnderStock());

        // Verify that a Purchase Request was AUTOMATICALLY created without any user clicking a request button!
        $autoPr = PurchaseRequest::where('product_id', $product->id)
            ->where('status', 'menunggu_persetujuan')
            ->first();

        $this->assertNotNull($autoPr);
        // Formula: (min_stock * 2) - current_stock = (5 * 2) - 4 = 6
        $this->assertEquals(6, $autoPr->requested_qty);
        $this->assertStringContainsString('Otomatis Sistem', $autoPr->trigger_reason);
    }

    public function test_purchasing_approves_request_and_warehouse_receipt_increases_stock(): void
    {
        // Pick existing auto request for Product 2 (SSD Samsung, current stock 3, min 8)
        $autoPr = PurchaseRequest::where('status', 'menunggu_persetujuan')->first();
        $this->assertNotNull($autoPr);

        $product = $autoPr->product;
        $initialStock = $product->current_stock;
        $supplier = Supplier::first();

        // 1. Tim Pembelian approves the automated request into a Purchase Order (PO)
        $approveResponse = $this->post("/purchasing/requests/{$autoPr->id}/approve", [
            'supplier_id' => $supplier->id,
            'quantity' => 10,
            'unit_price' => 1700000,
        ]);
        $approveResponse->assertSessionHas('success');

        $autoPr->refresh();
        $this->assertEquals('disetujui_po', $autoPr->status);
        $this->assertNotNull($autoPr->purchase_order_id);

        $po = PurchaseOrder::find($autoPr->purchase_order_id);
        $this->assertEquals('disetujui', $po->status);

        // 2. Admin Gudang receives the physical goods
        $receiveResponse = $this->post("/warehouse/receipts/{$po->id}/receive");
        $receiveResponse->assertSessionHas('success');

        $po->refresh();
        $this->assertEquals('diterima', $po->status);

        $product->refresh();
        $this->assertEquals($initialStock + 10, $product->current_stock);

        $autoPr->refresh();
        $this->assertEquals('selesai', $autoPr->status);
    }

    public function test_dynamic_point_in_time_stock_report_reconciliation(): void
    {
        $reportService = new InventoryReportService();

        // Generate report for the past 5 days
        $startDate = Carbon::now()->subDays(5)->toDateString();
        $endDate = Carbon::now()->toDateString();

        $report = $reportService->generateReport($startDate, $endDate);

        $this->assertCount(6, $report['products']);
        $this->assertEquals($startDate, $report['filter']['start_date']);
        $this->assertEquals($endDate, $report['filter']['end_date']);

        // Check mathematical reconciliation:
        // Opening + In - Out = Closing
        foreach ($report['products'] as $p) {
            $expectedClosing = $p['opening_stock'] + $p['total_in'] - $p['total_out'];
            $this->assertEquals(
                $expectedClosing,
                $p['closing_stock'],
                "Product {$p['name']} stock reconciliation must match opening + in - out"
            );
        }

        $summary = $report['summary'];
        $expectedSummaryClosing = $summary['total_opening_qty'] + $summary['total_in_qty'] - $summary['total_out_qty'];
        $this->assertEquals($expectedSummaryClosing, $summary['total_closing_qty']);
    }

    public function test_role_switch_controller(): void
    {
        $response = $this->post('/role/switch/admin_gudang');
        $response->assertSessionHas('active_role', 'admin_gudang');

        $response = $this->post('/role/switch/pembelian');
        $response->assertSessionHas('active_role', 'pembelian');

        $response = $this->post('/role/switch/sales_cs');
        $response->assertSessionHas('active_role', 'sales_cs');

        $response = $this->post('/role/switch/pemilik');
        $response->assertSessionHas('active_role', 'pemilik');
    }
}
