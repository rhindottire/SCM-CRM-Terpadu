import React from "react";
import AppLayout from "../Layouts/AppLayout";
import { Link } from "@inertiajs/react";
import {
  AlertTriangle,
  TrendingUp,
  Boxes,
  Users,
  Headphones,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle,
  Clock,
  AlertCircle,
} from "lucide-react";

interface Props {
  metrics: {
    total_products: number;
    under_stock_count: number;
    inventory_valuation: number;
    total_sales_orders: number;
    total_revenue: number;
    total_customers: number;
    repeat_customers_count: number;
    retention_rate: number;
    open_tickets_count: number;
    resolved_tickets_count: number;
    pending_requests_count: number;
  };
  underStockProducts: Array<{
    id: number;
    sku: string;
    name: string;
    category: string;
    unit: string;
    min_stock: number;
    current_stock: number;
    cost_price: number;
  }>;
  pendingRequests: Array<{
    id: number;
    pr_number: string;
    product: { name: string; sku: string; unit: string };
    supplier: { name: string } | null;
    current_stock_at_trigger: number;
    min_stock_at_trigger: number;
    requested_qty: number;
    trigger_reason: string;
    created_at: string;
  }>;
  recentActivities: Array<{
    id: number;
    user_name: string;
    role: string;
    action: string;
    module: string;
    description: string;
    created_at: string;
  }>;
  recentSales: Array<{
    id: number;
    so_number: string;
    customer: { name: string; company_name: string | null };
    total_amount: number;
    order_date: string;
    status: string;
  }>;
}

export default function Dashboard({
  metrics,
  underStockProducts,
  pendingRequests,
  recentActivities,
  recentSales,
}: Props) {
  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <AppLayout title="Dashboard Eksekutif SCM & CRM">
      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Valuasi Stok */}
        <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
              Valuasi Persediaan (SCM)
            </span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Boxes className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-bold text-slate-900 dark:text-white">
            {formatRupiah(metrics.inventory_valuation)}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1">
            Total {metrics.total_products} master produk terdaftar
          </div>
        </div>

        {/* Total Penjualan */}
        <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
              Omzet Penjualan (CRM)
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-bold text-slate-900 dark:text-white">
            {formatRupiah(metrics.total_revenue)}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1">
            Dari {metrics.total_sales_orders} transaksi penjualan berhasil
          </div>
        </div>

        {/* Retensi Pelanggan */}
        <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
              Retensi Pelanggan (CRM)
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-bold text-slate-900 dark:text-white">
            {metrics.retention_rate}%
          </div>
          <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1">
            {metrics.repeat_customers_count} pelanggan repeat order (dari {metrics.total_customers} klien)
          </div>
        </div>

        {/* Peringatan Stok Kritis & Auto PR */}
        <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
              Stok Kritis & Auto-PR
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-bold text-amber-600 dark:text-amber-400">
            {metrics.under_stock_count} SKU Menipis
          </div>
          <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-indigo-500" />
            <span>{metrics.pending_requests_count} permintaan otomatis aktif</span>
          </div>
        </div>
      </div>

      {/* Main Grid: SCM Left, CRM Right */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* SCM: Automated Replenishment & Critical Stock */}
        <div className="space-y-6">
          {/* Permintaan Barang Otomatis (Zero-Click Trigger) */}
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Permintaan Barang Otomatis (Auto Reorder)
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                    Diterbitkan sistem secara otonom saat stok ≤ batas minimum (tanpa tombol manual gudang)
                  </p>
                </div>
              </div>
              <Link
                href="/purchasing/requests"
                className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 font-medium"
              >
                <span>Kelola</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {pendingRequests.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400 dark:text-zinc-500">
                <CheckCircle className="w-8 h-8 text-emerald-500/50 mx-auto mb-2" />
                Semua stok barang berada di atas batas minimum. Tidak ada antrean permintaan pengadaan.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-zinc-800/60">
                {pendingRequests.map((req) => (
                  <div key={req.id} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-xs text-slate-900 dark:text-white">
                          {req.product.name}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-400 font-semibold border border-amber-500/20">
                          {req.pr_number}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1 leading-relaxed">
                        {req.trigger_reason}
                      </p>
                      <div className="text-[10px] text-slate-400 dark:text-zinc-500 mt-1 flex items-center gap-3">
                        <span>Pemasok: {req.supplier?.name || "Belum dipilih"}</span>
                        <span>•</span>
                        <span>Permintaan: <strong className="text-indigo-600 dark:text-indigo-400 font-semibold">{req.requested_qty} {req.product.unit}</strong></span>
                      </div>
                    </div>
                    <Link
                      href="/purchasing/requests"
                      className="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-medium shrink-0 shadow-xs"
                    >
                      Setujui PO
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Daftar Barang Di Bawah Min Stok */}
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Monitoring Barang Menipis (Stok ≤ Min)
                </h3>
              </div>
              <Link
                href="/warehouse/products?status=critical"
                className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 font-medium"
              >
                <span>Lihat Semua</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-zinc-800 text-[11px] text-slate-400 dark:text-zinc-500">
                    <th className="pb-2 font-medium">SKU / Nama Produk</th>
                    <th className="pb-2 font-medium text-center">Stok Riil</th>
                    <th className="pb-2 font-medium text-center">Batas Min</th>
                    <th className="pb-2 font-medium text-right">Defisit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/60">
                  {underStockProducts.map((p) => (
                    <tr key={p.id}>
                      <td className="py-2.5">
                        <div className="font-medium text-slate-800 dark:text-zinc-200 truncate max-w-[200px]">
                          {p.name}
                        </div>
                        <div className="text-[10px] text-slate-400 dark:text-zinc-500">
                          {p.sku} • {p.category}
                        </div>
                      </td>
                      <td className="py-2.5 text-center font-bold text-rose-600 dark:text-rose-400">
                        {p.current_stock} {p.unit}
                      </td>
                      <td className="py-2.5 text-center text-slate-500 dark:text-zinc-400">
                        {p.min_stock} {p.unit}
                      </td>
                      <td className="py-2.5 text-right font-medium text-amber-600 dark:text-amber-400">
                        -{p.min_stock - p.current_stock} {p.unit}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* CRM: Recent Sales & Audit Logs */}
        <div className="space-y-6">
          {/* Transaksi Penjualan Terkini (Sales Order) */}
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-500" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Aktivitas Pesanan Penjualan (CRM Sales)
                </h3>
              </div>
              <Link
                href="/sales/orders"
                className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 font-medium"
              >
                <span>Kelola SO</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-zinc-800/60">
              {recentSales.map((so) => (
                <div key={so.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-xs text-slate-800 dark:text-zinc-200">
                      {so.so_number}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-zinc-400">
                      {so.customer.name} {so.customer.company_name && `(${so.customer.company_name})`}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-xs text-slate-900 dark:text-white">
                      {formatRupiah(so.total_amount)}
                    </div>
                    <div className="text-[10px] text-slate-400 dark:text-zinc-500">
                      {so.order_date}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Audit Trail Realtime */}
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-indigo-500" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Catatan Aktivitas Penting (Audit Trail)
                </h3>
              </div>
              <Link
                href="/activity-logs"
                className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 font-medium"
              >
                <span>Semua Log</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-3">
              {recentActivities.map((act) => (
                <div key={act.id} className="text-xs flex items-start gap-2.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0 mt-1.5" />
                  <div className="flex-1 min-w-0">
                    <p className="text-slate-700 dark:text-zinc-300 leading-tight">
                      {act.description}
                    </p>
                    <div className="text-[10px] text-slate-400 dark:text-zinc-500 mt-0.5 flex items-center gap-2">
                      <span className="font-medium text-slate-500 dark:text-zinc-400">{act.user_name}</span>
                      <span>•</span>
                      <span>{act.module}</span>
                      <span>•</span>
                      <span>{act.created_at}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
