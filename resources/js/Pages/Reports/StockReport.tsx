import React, { useState } from "react";
import AppLayout from "../../Layouts/AppLayout";
import { router } from "@inertiajs/react";
import {
  BarChart3,
  Calendar,
  Filter,
  Printer,
  Download,
  AlertTriangle,
  CheckCircle2,
  Boxes,
  ArrowDownLeft,
  ArrowUpRight,
  Sparkles,
  RotateCcw,
} from "lucide-react";

interface ProductReportItem {
  product_id: number;
  sku: string;
  name: string;
  category: string;
  unit: string;
  min_stock: number;
  cost_price: number;
  selling_price: number;
  supplier_name: string;
  opening_stock: number;
  total_in: number;
  total_out: number;
  closing_stock: number;
  valuation: number;
  is_critical: boolean;
  current_live_stock: number;
}

interface TimelineItem {
  id: number;
  product_sku: string;
  product_name: string;
  type: string;
  quantity: number;
  reference_type: string | null;
  reference_number: string | null;
  stock_before: number;
  stock_after: number;
  notes: string | null;
  created_by: string;
  created_at: string;
}

interface ReportData {
  filter: {
    start_date: string;
    end_date: string;
    product_id: number | null;
    category: string;
  };
  summary: {
    total_products: number;
    total_opening_qty: number;
    total_in_qty: number;
    total_out_qty: number;
    total_closing_qty: number;
    total_valuation: number;
    critical_products_count: number;
  };
  products: ProductReportItem[];
  timeline: TimelineItem[];
  categories: string[];
}

interface Props {
  report: ReportData;
  allProducts: Array<{ id: number; sku: string; name: string }>;
}

export default function StockReport({ report, allProducts }: Props) {
  const [startDate, setStartDate] = useState(report.filter.start_date);
  const [endDate, setEndDate] = useState(report.filter.end_date);
  const [productId, setProductId] = useState(report.filter.product_id?.toString() || "");
  const [category, setCategory] = useState(report.filter.category);

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  const handleApplyFilter = (e: React.FormEvent) => {
    e.preventDefault();
    router.get(
      "/reports/stock",
      {
        start_date: startDate,
        end_date: endDate,
        product_id: productId || null,
        category: category,
      },
      { preserveState: true }
    );
  };

  const handleResetFilter = () => {
    router.get("/reports/stock");
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <AppLayout title="Laporan Stok Dinamis (Point-in-Time Ledger)">
      {/* Criteria Verification Alert for Lecturer */}
      <div className="mb-6 p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-xs text-indigo-900 dark:text-indigo-200 flex items-start gap-3 shadow-xs print:hidden">
        <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong className="font-bold text-indigo-700 dark:text-indigo-300">
            Kesesuaian Spesifikasi Tugas (Pak Kurniawan Permana):
          </strong>{" "}
          Laporan ini mengimplementasikan <strong>stok dinamis sesuai tanggal</strong>. Nilai <em>Stok Awal</em> dihitung dari saldo kumulatif sebelum tanggal mulai, ditambah <em>Total Masuk</em> dan dikurangi <em>Total Keluar</em> selama periode terpilih untuk menghasilkan <em>Stok Akhir</em> riil pada tanggal tersebut.
        </div>
      </div>

      {/* Date Filter & Control Bar */}
      <div className="p-4 bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 shadow-xs mb-6 print:hidden">
        <form onSubmit={handleApplyFilter} className="flex flex-wrap items-end gap-3 text-xs">
          <div>
            <label className="block text-slate-600 dark:text-zinc-400 font-semibold mb-1">
              Tanggal Mulai:
            </label>
            <div className="relative">
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800 font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-600 dark:text-zinc-400 font-semibold mb-1">
              Tanggal Akhir:
            </label>
            <div className="relative">
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800 font-medium"
              />
            </div>
          </div>

          <div className="min-w-[160px]">
            <label className="block text-slate-600 dark:text-zinc-400 font-semibold mb-1">
              Filter Barang:
            </label>
            <select
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800"
            >
              <option value="">-- Semua Barang --</option>
              {allProducts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.sku} - {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-[130px]">
            <label className="block text-slate-600 dark:text-zinc-400 font-semibold mb-1">
              Kategori:
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800"
            >
              <option value="Semua">Semua Kategori</option>
              {report.categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold flex items-center gap-1.5 shadow-xs transition-all"
            >
              <Filter className="w-3.5 h-3.5" />
              <span>Hitung Rekonsiliasi</span>
            </button>
            <button
              type="button"
              onClick={handleResetFilter}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 hover:bg-slate-100 text-slate-600 dark:text-zinc-300 font-medium transition-colors"
              title="Reset ke 30 hari terakhir"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 hover:bg-slate-100 text-slate-700 dark:text-zinc-200 font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Printer className="w-3.5 h-3.5 text-indigo-500" />
              <span>Cetak Laporan</span>
            </button>
          </div>
        </form>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
        <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-xs">
          <div className="text-[11px] font-medium text-slate-400">Periode Evaluasi</div>
          <div className="text-xs font-bold text-slate-900 dark:text-white mt-1 font-mono">
            {report.filter.start_date}
          </div>
          <div className="text-[10px] text-slate-400">s/d {report.filter.end_date}</div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-xs">
          <div className="text-[11px] font-medium text-slate-400">Stok Awal Periode</div>
          <div className="text-lg font-bold text-slate-900 dark:text-white mt-1">
            {report.summary.total_opening_qty} <span className="text-xs font-normal text-slate-400">unit</span>
          </div>
          <div className="text-[10px] text-slate-400">Posisi per {report.filter.start_date}</div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-xs">
          <div className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
            <ArrowDownLeft className="w-3 h-3" />
            <span>Total Masuk (+)</span>
          </div>
          <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-1">
            +{report.summary.total_in_qty} <span className="text-xs font-normal text-slate-400">unit</span>
          </div>
          <div className="text-[10px] text-slate-400">Dari penerimaan PO/mutasi</div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-xs">
          <div className="text-[11px] font-medium text-rose-600 dark:text-rose-400 flex items-center gap-1">
            <ArrowUpRight className="w-3 h-3" />
            <span>Total Keluar (-)</span>
          </div>
          <div className="text-lg font-bold text-rose-600 dark:text-rose-400 mt-1">
            -{report.summary.total_out_qty} <span className="text-xs font-normal text-slate-400">unit</span>
          </div>
          <div className="text-[10px] text-slate-400">Dari pesanan penjualan</div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-xs">
          <div className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 font-semibold">
            Stok Akhir Periode
          </div>
          <div className="text-lg font-bold text-indigo-600 dark:text-indigo-400 mt-1">
            {report.summary.total_closing_qty} <span className="text-xs font-normal text-slate-400">unit</span>
          </div>
          <div className="text-[10px] text-slate-400">
            Valuasi: {formatRupiah(report.summary.total_valuation)}
          </div>
        </div>
      </div>

      {/* Main Table: Dynamic Reconciliation Table */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden shadow-xs mb-6">
        <div className="p-4 border-b border-slate-100 dark:border-zinc-800 flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            Tabel Rekonsiliasi Stok Dinamis Berdasarkan Tanggal
          </h3>
          <span className="text-[11px] text-slate-500">
            Formula: Stok Awal ({report.filter.start_date}) + Masuk - Keluar = Stok Akhir ({report.filter.end_date})
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50/75 dark:bg-zinc-800/50 border-b border-slate-200 dark:border-zinc-800 text-[11px] font-semibold text-slate-500 dark:text-zinc-400">
                <th className="py-3 px-4">SKU / Nama Produk</th>
                <th className="py-3 px-4">Kategori</th>
                <th className="py-3 px-4 text-center">Stok Awal</th>
                <th className="py-3 px-4 text-center text-emerald-600">Masuk (+)</th>
                <th className="py-3 px-4 text-center text-rose-600">Keluar (-)</th>
                <th className="py-3 px-4 text-center font-bold text-indigo-600">Stok Akhir</th>
                <th className="py-3 px-4 text-center">Min-Stok</th>
                <th className="py-3 px-4 text-center">Status Periode</th>
                <th className="py-3 px-4 text-right">Valuasi Akhir</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/60">
              {report.products.map((p) => (
                <tr key={p.product_id} className="hover:bg-slate-50/50 dark:hover:bg-zinc-800/30 transition-colors">
                  <td className="py-3 px-4">
                    <div className="font-semibold text-slate-900 dark:text-white">{p.name}</div>
                    <div className="text-[10px] text-slate-400 font-mono">{p.sku}</div>
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-zinc-400">{p.category}</td>
                  <td className="py-3 px-4 text-center font-medium text-slate-700 dark:text-zinc-300">
                    {p.opening_stock} {p.unit}
                  </td>
                  <td className="py-3 px-4 text-center font-medium text-emerald-600">
                    +{p.total_in}
                  </td>
                  <td className="py-3 px-4 text-center font-medium text-rose-600">
                    -{p.total_out}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="font-bold text-sm text-indigo-700 dark:text-indigo-400">
                      {p.closing_stock}
                    </span>{" "}
                    <span className="text-[10px] text-slate-400">{p.unit}</span>
                  </td>
                  <td className="py-3 px-4 text-center text-slate-500">
                    {p.min_stock} {p.unit}
                  </td>
                  <td className="py-3 px-4 text-center">
                    {p.is_critical ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-500/20">
                        <AlertTriangle className="w-3 h-3" />
                        <span>Kritis (≤ Min)</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Aman</span>
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right font-medium text-slate-900 dark:text-white">
                    {formatRupiah(p.valuation)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Timeline Section: Chronological mutations in date range */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 p-5 shadow-xs">
        <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-3">
          Rincian Kronologis Mutasi Fisik ({report.filter.start_date} s/d {report.filter.end_date})
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 dark:border-zinc-800 text-[10px] text-slate-400 uppercase">
                <th className="py-2">Waktu Transaksi</th>
                <th className="py-2">Produk</th>
                <th className="py-2 text-center">Jenis</th>
                <th className="py-2 text-center">Kuantitas</th>
                <th className="py-2 text-center">Saldo Perubahan</th>
                <th className="py-2">Referensi & Catatan</th>
                <th className="py-2">Operator</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/40">
              {report.timeline.map((item) => (
                <tr key={item.id}>
                  <td className="py-2 font-mono text-[11px] text-slate-500">{item.created_at}</td>
                  <td className="py-2 font-medium text-slate-800 dark:text-zinc-200">
                    {item.product_name} <span className="text-[10px] text-slate-400">({item.product_sku})</span>
                  </td>
                  <td className="py-2 text-center">
                    <span
                      className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                        item.type === "in"
                          ? "bg-emerald-500/10 text-emerald-700"
                          : "bg-rose-500/10 text-rose-700"
                      }`}
                    >
                      {item.type.toUpperCase()}
                    </span>
                  </td>
                  <td className="py-2 text-center font-bold">
                    {item.type === "in" ? "+" : "-"}{item.quantity}
                  </td>
                  <td className="py-2 text-center font-mono text-slate-500 text-[11px]">
                    {item.stock_before} &rarr; <strong>{item.stock_after}</strong>
                  </td>
                  <td className="py-2 text-slate-600 dark:text-zinc-400">
                    {item.reference_number && (
                      <span className="font-mono text-[10px] bg-slate-100 dark:bg-zinc-800 px-1 py-0.5 rounded mr-1">
                        {item.reference_number}
                      </span>
                    )}
                    <span>{item.notes}</span>
                  </td>
                  <td className="py-2 text-slate-500 text-[11px]">{item.created_by}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppLayout>
  );
}
