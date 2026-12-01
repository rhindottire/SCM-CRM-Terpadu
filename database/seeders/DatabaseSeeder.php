<?php

namespace Database\Seeders;

use App\Models\ActivityLog;
use App\Models\Customer;
use App\Models\Product;
use App\Models\PurchaseOrder;
use App\Models\PurchaseOrderItem;
use App\Models\PurchaseRequest;
use App\Models\SalesOrder;
use App\Models\SalesOrderItem;
use App\Models\StockMutation;
use App\Models\Supplier;
use App\Models\SupportTicket;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Create Users for 4 Roles
        $users = [
            ['name' => 'Budi Santoso (Admin Gudang)', 'email' => 'gudang@scm-crm.test', 'password' => Hash::make('password'), 'role' => 'admin_gudang'],
            ['name' => 'Dewi Lestari (Pembelian)', 'email' => 'pembelian@scm-crm.test', 'password' => Hash::make('password'), 'role' => 'pembelian'],
            ['name' => 'Rian Pratama (Sales & CS)', 'email' => 'sales@scm-crm.test', 'password' => Hash::make('password'), 'role' => 'sales_cs'],
            ['name' => 'Ir. Kurniawan Permana (Pemilik)', 'email' => 'pemilik@scm-crm.test', 'password' => Hash::make('password'), 'role' => 'pemilik'],
        ];
        foreach ($users as $u) {
            User::create($u);
        }

        // 2. Create Suppliers
        $sup1 = Supplier::create([
            'code' => 'SUP-001',
            'name' => 'PT Asus Indonesia Technology',
            'contact_person' => 'Hendro Wijaya',
            'phone' => '021-5551234',
            'email' => 'sales@asus-distro.id',
            'address' => 'Kawasan Industri Pulogadung, Jakarta Timur',
            'lead_time_days' => 3,
            'status' => 'aktif',
        ]);
        $sup2 = Supplier::create([
            'code' => 'SUP-002',
            'name' => 'PT Samsung Semiconductor Jaya',
            'contact_person' => 'Siska Amelia',
            'phone' => '021-8884321',
            'email' => 'b2b@samsung-distro.co.id',
            'address' => 'CBD Mega Kuningan Kav. 5, Jakarta Selatan',
            'lead_time_days' => 2,
            'status' => 'aktif',
        ]);
        $sup3 = Supplier::create([
            'code' => 'SUP-003',
            'name' => 'CV Corsair Gaming Distributor',
            'contact_person' => 'Faisal Akbar',
            'phone' => '031-7776543',
            'email' => 'order@corsair-jatim.com',
            'address' => 'Jl. Mayjen Sungkono No. 88, Surabaya',
            'lead_time_days' => 4,
            'status' => 'aktif',
        ]);
        $sup4 = Supplier::create([
            'code' => 'SUP-004',
            'name' => 'PT Kingston Technology Nusantara',
            'contact_person' => 'Anton Hartono',
            'phone' => '021-3339900',
            'email' => 'supply@kingston-id.com',
            'address' => 'Ruko Mangga Dua Mall Blok C-12, Jakarta Pusat',
            'lead_time_days' => 2,
            'status' => 'aktif',
        ]);
        $sup5 = Supplier::create([
            'code' => 'SUP-005',
            'name' => 'PT LG Electronics Display Solution',
            'contact_person' => 'Maya Anggraeni',
            'phone' => '021-9991122',
            'email' => 'corporate@lgdisplay.id',
            'address' => 'Kawasan Industri MM2100, Cikarang Barat',
            'lead_time_days' => 5,
            'status' => 'aktif',
        ]);

        // 3. Create Customers
        $cust1 = Customer::create([
            'code' => 'CUST-001',
            'name' => 'PT Sinar Maju Digital',
            'company_name' => 'Sinar Maju Group',
            'phone' => '031-5031200',
            'email' => 'procurement@sinarmaju.co.id',
            'address' => 'Jl. Basuki Rahmat No. 45, Surabaya',
            'segment' => 'corporate',
        ]);
        $cust2 = Customer::create([
            'code' => 'CUST-002',
            'name' => 'Toko Komputer Mega Perkasa',
            'company_name' => 'Mega Perkasa Retail',
            'phone' => '0341-456789',
            'email' => 'toko@megaperkasa.com',
            'address' => 'Jl. Soekarno Hatta No. 12, Malang',
            'segment' => 'reseller',
        ]);
        $cust3 = Customer::create([
            'code' => 'CUST-003',
            'name' => 'CV Kreatif Mandiri Solusindo',
            'company_name' => 'Kreatif Mandiri Agency',
            'phone' => '031-3098765',
            'email' => 'finance@kreatifmandiri.com',
            'address' => 'Jl. Raya Telang No. 10, Kamal, Bangkalan',
            'segment' => 'corporate',
        ]);
        $cust4 = Customer::create([
            'code' => 'CUST-004',
            'name' => 'Bpk. Ahmad Fauzi',
            'company_name' => null,
            'phone' => '081234567890',
            'email' => 'fauzi.gaming@gmail.com',
            'address' => 'Perumahan Graha Kamal Blok B-7, Bangkalan',
            'segment' => 'retail',
        ]);
        $cust5 = Customer::create([
            'code' => 'CUST-005',
            'name' => 'Lab Komputer Fakultas Teknik UTM',
            'company_name' => 'Universitas Trunojoyo Madura',
            'phone' => '031-3011146',
            'email' => 'lab.ft@trunojoyo.ac.id',
            'address' => 'Jl. Raya Telang PO BOX 2, Kamal, Bangkalan, Madura',
            'segment' => 'vip',
        ]);

        // 4. Create Products
        $now = Carbon::now();
        $twoWeeksAgo = $now->copy()->subDays(14);
        $oneWeekAgo = $now->copy()->subDays(7);
        $threeDaysAgo = $now->copy()->subDays(3);

        $p1 = Product::create([
            'sku' => 'LAP-ASUS-ZB14',
            'name' => 'Laptop ASUS Zenbook 14 OLED UX3405',
            'category' => 'Laptop',
            'unit' => 'Unit',
            'cost_price' => 15500000,
            'selling_price' => 18200000,
            'min_stock' => 5,
            'current_stock' => 12,
            'supplier_id' => $sup1->id,
            'description' => 'Intel Core Ultra 7, 16GB RAM, 1TB SSD, 14 inch 2.8K 120Hz OLED',
        ]);

        $p2 = Product::create([
            'sku' => 'SSD-SAMS-990P1T',
            'name' => 'SSD Samsung 990 PRO 1TB PCIe 4.0 NVMe',
            'category' => 'Storage',
            'unit' => 'Unit',
            'cost_price' => 1700000,
            'selling_price' => 2150000,
            'min_stock' => 8,
            'current_stock' => 3, // UNDER STOCK! (3 <= 8)
            'supplier_id' => $sup2->id,
            'description' => 'Read speed up to 7,450 MB/s, Write speed up to 6,900 MB/s with Heatsink',
        ]);

        $p3 = Product::create([
            'sku' => 'RAM-KNG-DDR5-32',
            'name' => 'RAM Kingston Fury Beast DDR5 32GB (2x16GB) 6000MHz',
            'category' => 'Memory',
            'unit' => 'Kit',
            'cost_price' => 1850000,
            'selling_price' => 2300000,
            'min_stock' => 10,
            'current_stock' => 4, // UNDER STOCK! (4 <= 10)
            'supplier_id' => $sup4->id,
            'description' => 'High speed dual channel kit Intel XMP 3.0 & AMD EXPO ready',
        ]);

        $p4 = Product::create([
            'sku' => 'KB-COR-K70RGB',
            'name' => 'Keyboard Mechanical Corsair K70 PRO RGB',
            'category' => 'Peripheral',
            'unit' => 'Unit',
            'cost_price' => 1950000,
            'selling_price' => 2450000,
            'min_stock' => 6,
            'current_stock' => 15,
            'supplier_id' => $sup3->id,
            'description' => 'Cherry MX Red linear switches, 8000Hz hyper-polling, magnetic wrist rest',
        ]);

        $p5 = Product::create([
            'sku' => 'MON-LG-27UG165',
            'name' => 'Monitor Gaming LG UltraGear 27GR75Q 27" QHD 165Hz',
            'category' => 'Display',
            'unit' => 'Unit',
            'cost_price' => 3600000,
            'selling_price' => 4350000,
            'min_stock' => 4,
            'current_stock' => 8,
            'supplier_id' => $sup5->id,
            'description' => 'Fast IPS 1ms GtG, HDR10, sRGB 99%, G-Sync Compatible, Height Adjust',
        ]);

        $p6 = Product::create([
            'sku' => 'MOU-LOG-MXM3S',
            'name' => 'Mouse Wireless Logitech MX Master 3S',
            'category' => 'Peripheral',
            'unit' => 'Unit',
            'cost_price' => 1250000,
            'selling_price' => 1650000,
            'min_stock' => 5,
            'current_stock' => 2, // UNDER STOCK! (2 <= 5)
            'supplier_id' => $sup3->id,
            'description' => '8K DPI sensor, Quiet Clicks, MagSpeed electromagnetic scrolling',
        ]);

        // 5. Seed Historical Stock Mutations for Point-in-Time Reconciliation
        // Initial Stock (14 days ago)
        StockMutation::create([
            'product_id' => $p1->id, 'type' => 'in', 'quantity' => 15, 'reference_type' => 'initial_stock',
            'reference_id' => null, 'reference_number' => 'INIT-20261116-01', 'stock_before' => 0, 'stock_after' => 15,
            'notes' => 'Saldo awal persediaan gudang', 'created_by' => 'Budi Santoso', 'created_at' => $twoWeeksAgo, 'updated_at' => $twoWeeksAgo
        ]);
        StockMutation::create([
            'product_id' => $p2->id, 'type' => 'in', 'quantity' => 20, 'reference_type' => 'initial_stock',
            'reference_id' => null, 'reference_number' => 'INIT-20261116-02', 'stock_before' => 0, 'stock_after' => 20,
            'notes' => 'Saldo awal persediaan gudang', 'created_by' => 'Budi Santoso', 'created_at' => $twoWeeksAgo, 'updated_at' => $twoWeeksAgo
        ]);
        StockMutation::create([
            'product_id' => $p3->id, 'type' => 'in', 'quantity' => 25, 'reference_type' => 'initial_stock',
            'reference_id' => null, 'reference_number' => 'INIT-20261116-03', 'stock_before' => 0, 'stock_after' => 25,
            'notes' => 'Saldo awal persediaan gudang', 'created_by' => 'Budi Santoso', 'created_at' => $twoWeeksAgo, 'updated_at' => $twoWeeksAgo
        ]);
        StockMutation::create([
            'product_id' => $p4->id, 'type' => 'in', 'quantity' => 20, 'reference_type' => 'initial_stock',
            'reference_id' => null, 'reference_number' => 'INIT-20261116-04', 'stock_before' => 0, 'stock_after' => 20,
            'notes' => 'Saldo awal persediaan gudang', 'created_by' => 'Budi Santoso', 'created_at' => $twoWeeksAgo, 'updated_at' => $twoWeeksAgo
        ]);
        StockMutation::create([
            'product_id' => $p5->id, 'type' => 'in', 'quantity' => 12, 'reference_type' => 'initial_stock',
            'reference_id' => null, 'reference_number' => 'INIT-20261116-05', 'stock_before' => 0, 'stock_after' => 12,
            'notes' => 'Saldo awal persediaan gudang', 'created_by' => 'Budi Santoso', 'created_at' => $twoWeeksAgo, 'updated_at' => $twoWeeksAgo
        ]);
        StockMutation::create([
            'product_id' => $p6->id, 'type' => 'in', 'quantity' => 10, 'reference_type' => 'initial_stock',
            'reference_id' => null, 'reference_number' => 'INIT-20261116-06', 'stock_before' => 0, 'stock_after' => 10,
            'notes' => 'Saldo awal persediaan gudang', 'created_by' => 'Budi Santoso', 'created_at' => $twoWeeksAgo, 'updated_at' => $twoWeeksAgo
        ]);

        // Historical Sales Orders (7 days ago)
        $so1 = SalesOrder::create([
            'so_number' => 'SO-20261123-001',
            'customer_id' => $cust1->id,
            'order_date' => $oneWeekAgo->toDateString(),
            'total_amount' => (18200000 * 3) + (2150000 * 7),
            'payment_method' => 'Tempo 30 Hari',
            'status' => 'selesai',
            'created_by' => 'Rian Pratama',
            'notes' => 'Pengadaan workstation IT Sinar Maju Digital',
            'created_at' => $oneWeekAgo,
            'updated_at' => $oneWeekAgo,
        ]);
        SalesOrderItem::create(['sales_order_id' => $so1->id, 'product_id' => $p1->id, 'quantity' => 3, 'unit_price' => 18200000, 'subtotal' => 54600000]);
        SalesOrderItem::create(['sales_order_id' => $so1->id, 'product_id' => $p2->id, 'quantity' => 7, 'unit_price' => 2150000, 'subtotal' => 15050000]);

        StockMutation::create([
            'product_id' => $p1->id, 'type' => 'out', 'quantity' => 3, 'reference_type' => 'sales_order',
            'reference_id' => $so1->id, 'reference_number' => $so1->so_number, 'stock_before' => 15, 'stock_after' => 12,
            'notes' => 'Pengiriman pesanan penjualan ' . $so1->so_number, 'created_by' => 'Rian Pratama', 'created_at' => $oneWeekAgo, 'updated_at' => $oneWeekAgo
        ]);
        StockMutation::create([
            'product_id' => $p2->id, 'type' => 'out', 'quantity' => 7, 'reference_type' => 'sales_order',
            'reference_id' => $so1->id, 'reference_number' => $so1->so_number, 'stock_before' => 20, 'stock_after' => 13,
            'notes' => 'Pengiriman pesanan penjualan ' . $so1->so_number, 'created_by' => 'Rian Pratama', 'created_at' => $oneWeekAgo, 'updated_at' => $oneWeekAgo
        ]);

        // Historical Sales Orders (3 days ago - causing under stock!)
        $so2 = SalesOrder::create([
            'so_number' => 'SO-20261127-002',
            'customer_id' => $cust2->id,
            'order_date' => $threeDaysAgo->toDateString(),
            'total_amount' => (2150000 * 10) + (2300000 * 21) + (1650000 * 8) + (2450000 * 5) + (4350000 * 4),
            'payment_method' => 'Transfer Bank',
            'status' => 'selesai',
            'created_by' => 'Rian Pratama',
            'notes' => 'Restock grosir Toko Komputer Mega Perkasa',
            'created_at' => $threeDaysAgo,
            'updated_at' => $threeDaysAgo,
        ]);
        SalesOrderItem::create(['sales_order_id' => $so2->id, 'product_id' => $p2->id, 'quantity' => 10, 'unit_price' => 2150000, 'subtotal' => 21500000]);
        SalesOrderItem::create(['sales_order_id' => $so2->id, 'product_id' => $p3->id, 'quantity' => 21, 'unit_price' => 2300000, 'subtotal' => 48300000]);
        SalesOrderItem::create(['sales_order_id' => $so2->id, 'product_id' => $p4->id, 'quantity' => 5, 'unit_price' => 2450000, 'subtotal' => 12250000]);
        SalesOrderItem::create(['sales_order_id' => $so2->id, 'product_id' => $p5->id, 'quantity' => 4, 'unit_price' => 4350000, 'subtotal' => 17400000]);
        SalesOrderItem::create(['sales_order_id' => $so2->id, 'product_id' => $p6->id, 'quantity' => 8, 'unit_price' => 1650000, 'subtotal' => 13200000]);

        // Mutations for SO2
        StockMutation::create([
            'product_id' => $p2->id, 'type' => 'out', 'quantity' => 10, 'reference_type' => 'sales_order',
            'reference_id' => $so2->id, 'reference_number' => $so2->so_number, 'stock_before' => 13, 'stock_after' => 3,
            'notes' => 'Pengiriman pesanan penjualan ' . $so2->so_number, 'created_by' => 'Rian Pratama', 'created_at' => $threeDaysAgo, 'updated_at' => $threeDaysAgo
        ]);
        StockMutation::create([
            'product_id' => $p3->id, 'type' => 'out', 'quantity' => 21, 'reference_type' => 'sales_order',
            'reference_id' => $so2->id, 'reference_number' => $so2->so_number, 'stock_before' => 25, 'stock_after' => 4,
            'notes' => 'Pengiriman pesanan penjualan ' . $so2->so_number, 'created_by' => 'Rian Pratama', 'created_at' => $threeDaysAgo, 'updated_at' => $threeDaysAgo
        ]);
        StockMutation::create([
            'product_id' => $p4->id, 'type' => 'out', 'quantity' => 5, 'reference_type' => 'sales_order',
            'reference_id' => $so2->id, 'reference_number' => $so2->so_number, 'stock_before' => 20, 'stock_after' => 15,
            'notes' => 'Pengiriman pesanan penjualan ' . $so2->so_number, 'created_by' => 'Rian Pratama', 'created_at' => $threeDaysAgo, 'updated_at' => $threeDaysAgo
        ]);
        StockMutation::create([
            'product_id' => $p5->id, 'type' => 'out', 'quantity' => 4, 'reference_type' => 'sales_order',
            'reference_id' => $so2->id, 'reference_number' => $so2->so_number, 'stock_before' => 12, 'stock_after' => 8,
            'notes' => 'Pengiriman pesanan penjualan ' . $so2->so_number, 'created_by' => 'Rian Pratama', 'created_at' => $threeDaysAgo, 'updated_at' => $threeDaysAgo
        ]);
        StockMutation::create([
            'product_id' => $p6->id, 'type' => 'out', 'quantity' => 8, 'reference_type' => 'sales_order',
            'reference_id' => $so2->id, 'reference_number' => $so2->so_number, 'stock_before' => 10, 'stock_after' => 2,
            'notes' => 'Pengiriman pesanan penjualan ' . $so2->so_number, 'created_by' => 'Rian Pratama', 'created_at' => $threeDaysAgo, 'updated_at' => $threeDaysAgo
        ]);

        // 6. Automated Purchase Requests (Generated automatically by system when under stock!)
        // Formula dinamis: (min_stock * 2) - current_stock
        // p2: min 8, current 3 -> request: (8*2) - 3 = 13 unit
        $pr1 = PurchaseRequest::create([
            'pr_number' => 'PR-AUTO-20261127-001',
            'product_id' => $p2->id,
            'current_stock_at_trigger' => 3,
            'min_stock_at_trigger' => 8,
            'requested_qty' => (8 * 2) - 3, // 13
            'status' => 'menunggu_persetujuan',
            'supplier_id' => $p2->supplier_id,
            'trigger_reason' => 'Otomatis Sistem: Stok tersisa 3 unit telah menembus batas minimum (8 unit) akibat pesanan SO-20261127-002',
            'created_at' => $threeDaysAgo,
            'updated_at' => $threeDaysAgo,
        ]);

        // p3: min 10, current 4 -> request: (10*2) - 4 = 16 unit
        $pr2 = PurchaseRequest::create([
            'pr_number' => 'PR-AUTO-20261127-002',
            'product_id' => $p3->id,
            'current_stock_at_trigger' => 4,
            'min_stock_at_trigger' => 10,
            'requested_qty' => (10 * 2) - 4, // 16
            'status' => 'menunggu_persetujuan',
            'supplier_id' => $p3->supplier_id,
            'trigger_reason' => 'Otomatis Sistem: Stok tersisa 4 unit telah menembus batas minimum (10 unit) akibat pesanan SO-20261127-002',
            'created_at' => $threeDaysAgo,
            'updated_at' => $threeDaysAgo,
        ]);

        // p6: min 5, current 2 -> request: (5*2) - 2 = 8 unit
        $pr3 = PurchaseRequest::create([
            'pr_number' => 'PR-AUTO-20261127-003',
            'product_id' => $p6->id,
            'current_stock_at_trigger' => 2,
            'min_stock_at_trigger' => 5,
            'requested_qty' => (5 * 2) - 2, // 8
            'status' => 'menunggu_persetujuan',
            'supplier_id' => $p6->supplier_id,
            'trigger_reason' => 'Otomatis Sistem: Stok tersisa 2 unit telah menembus batas minimum (5 unit) akibat pesanan SO-20261127-002',
            'created_at' => $threeDaysAgo,
            'updated_at' => $threeDaysAgo,
        ]);

        // 7. Seed Support Tickets (CRM)
        SupportTicket::create([
            'ticket_number' => 'TCK-20261128-001',
            'customer_id' => $cust1->id,
            'subject' => 'Permintaan Penggantian Unit SSD NVMe Bermasalah',
            'description' => 'Salah satu SSD Samsung 990 Pro dari pesanan SO-20261123-001 tidak terdeteksi pada BIOS motherboard baru.',
            'priority' => 'tinggi',
            'status' => 'in_progress',
            'assigned_to' => 'Rian Pratama',
            'resolution_notes' => 'Unit pengganti sedang dipersiapkan untuk penukaran 1-to-1 replacement besok pagi.',
            'created_at' => $now->copy()->subDays(2),
        ]);
        SupportTicket::create([
            'ticket_number' => 'TCK-20261129-002',
            'customer_id' => $cust5->id,
            'subject' => 'Jadwal Pengiriman Proyek Pengadaan Lab Komputer FT UTM',
            'description' => 'Mohon konfirmasi tanggal kedatangan teknisi dan penyerahan invoice resmi pengadaan kampus.',
            'priority' => 'sedang',
            'status' => 'resolved',
            'assigned_to' => 'Rian Pratama',
            'resolution_notes' => 'Dokumen Berita Acara dan faktur pajak telah dikirimkan ke bagian keuangan FT UTM via email.',
            'resolved_at' => $now->copy()->subHours(5),
            'created_at' => $now->copy()->subDays(1),
        ]);
        SupportTicket::create([
            'ticket_number' => 'TCK-20261130-003',
            'customer_id' => $cust3->id,
            'subject' => 'Pertanyaan Kompatibilitas RAM DDR5 6000MHz',
            'description' => 'Apakah Kingston Fury Beast 32GB mendukung profil AMD EXPO pada motherboard B650 tanpa update BIOS?',
            'priority' => 'rendah',
            'status' => 'open',
            'assigned_to' => 'Rian Pratama',
            'created_at' => $now->copy()->subHours(2),
        ]);

        // 8. Seed Activity Logs
        ActivityLog::create([
            'user_name' => 'Sistem Otonom SCM',
            'role' => 'sistem',
            'action' => 'auto_replenishment_trigger',
            'module' => 'SCM-Gudang',
            'description' => 'Sistem mendeteksi stok SKU SSD-SAMS-990P1T (3 unit) di bawah batas minimum (8 unit). Otomatis menerbitkan permintaan PR-AUTO-20261127-001 ke antrean Pembelian.',
            'created_at' => $threeDaysAgo,
        ]);
        ActivityLog::create([
            'user_name' => 'Sistem Otonom SCM',
            'role' => 'sistem',
            'action' => 'auto_replenishment_trigger',
            'module' => 'SCM-Gudang',
            'description' => 'Sistem mendeteksi stok SKU RAM-KNG-DDR5-32 (4 unit) di bawah batas minimum (10 unit). Otomatis menerbitkan permintaan PR-AUTO-20261127-002 ke antrean Pembelian.',
            'created_at' => $threeDaysAgo,
        ]);
        ActivityLog::create([
            'user_name' => 'Rian Pratama',
            'role' => 'sales_cs',
            'action' => 'create_sales_order',
            'module' => 'CRM-Sales',
            'description' => 'Menerbitkan pesanan penjualan SO-20261127-002 untuk pelanggan Toko Komputer Mega Perkasa senilai Rp 112.700.000.',
            'created_at' => $threeDaysAgo,
        ]);
        ActivityLog::create([
            'user_name' => 'Budi Santoso',
            'role' => 'admin_gudang',
            'action' => 'stock_outflow',
            'module' => 'SCM-Gudang',
            'description' => 'Memproses mutasi keluar 48 unit suku cadang untuk pemenuhan pesanan SO-20261127-002.',
            'created_at' => $threeDaysAgo,
        ]);
    }
}
