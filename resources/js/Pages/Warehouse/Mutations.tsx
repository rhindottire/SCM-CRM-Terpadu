import React, { useState } from "react";
import AppLayout from "../../Layouts/AppLayout";
import { router } from "@inertiajs/react";
import {
  ArrowLeftRight,
  ArrowDownLeft,
  ArrowUpRight,
  SlidersHorizontal,
  Plus,
  Clock,
  CheckCircle2,
  X,
} from "lucide-react";

interface MutationItem {
  id: number;
  product_id: number;
  type: string;
  quantity: number;
  reference_type: string | null;
  reference_number: string | null;
  stock_before: number;
  stock_after: number;
  notes: string | null;
  created_by: string;
  created_at: string;
  product?: { sku: string; name: string; unit: string };
}

interface ProductSimple {
  id: number;
  sku: string;
  name: string;
  unit: string;
  current_stock: number;
  min_stock: number;
}

interface Props {
  mutations: MutationItem[];
  products: ProductSimple[];
}

export default function Mutations({ mutations, products }: Props) {
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [form, setForm] = useState({
    product_id: products[0]?.id?.toString() || "",
    new_stock: "",
    notes: "Hasil stock opname fisik gudang",
  });

  const selectedProduct = products.find((p) => p.id.toString() === form.product_id);

  const handleAdjust = (e: React.FormEvent) => {
    e.preventDefault();
    router.post(
      "/warehouse/adjustments",
      {
        product_id: parseInt(form.product_id),
        new_stock: parseInt(form.new_stock),
        notes: form.notes,
      },
      {
        onSuccess: () => {
          setShowAdjustModal(false);
          setForm({
            product_id: products[0]?.id?.toString() || "",
            new_stock: "",
            notes: "Hasil stock opname fisik gudang",
          });
        },
      }
    );
  };

  return (
    <AppLayout title="Riwayat Mutasi & Penyesuaian Stok Fisik">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Log Pergerakan Stok Gudang
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Mencatat setiap transaksi masuk, keluar (penjualan), dan penyesuaian opname secara kronologis
          </p>
        </div>
        <button
          onClick={() => setShowAdjustModal(true)}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-2 shadow-sm transition-all"
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>Koreksi / Penyesuaian Stok</span>
        </button>
      </div>

      {/* Mutations Table */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50/75 dark:bg-zinc-800/50 border-b border-slate-200 dark:border-zinc-800 text-[11px] font-semibold text-slate-500 dark:text-zinc-400">
                <th className="py-3 px-4">Waktu Transaksi</th>
                <th className="py-3 px-4">SKU / Nama Produk</th>
                <th className="py-3 px-4 text-center">Jenis</th>
                <th className="py-3 px-4 text-center">Jumlah</th>
                <th className="py-3 px-4 text-center">Perubahan Saldo</th>
                <th className="py-3 px-4">No. Referensi & Keterangan</th>
                <th className="py-3 px-4">Operator</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/60">
              {mutations.map((m) => {
                const isIncoming = m.type === "in";
                return (
                  <tr key={m.id} className="hover:bg-slate-50/50 dark:hover:bg-zinc-800/30 transition-colors">
                    <td className="py-3 px-4 text-slate-500 dark:text-zinc-400 whitespace-nowrap">
                      {m.created_at}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {m.product?.name || "-"}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        {m.product?.sku || "-"}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-center">
                      {isIncoming ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                          <ArrowDownLeft className="w-3 h-3" />
                          <span>MASUK</span>
                        </span>
                      ) : m.type === "out" ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-500/20">
                          <ArrowUpRight className="w-3 h-3" />
                          <span>KELUAR</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-500/20">
                          <SlidersHorizontal className="w-3 h-3" />
                          <span>KOREKSI</span>
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center font-bold">
                      <span className={isIncoming ? "text-emerald-600" : "text-rose-600"}>
                        {isIncoming ? "+" : "-"}{m.quantity}
                      </span>{" "}
                      <span className="text-[10px] text-slate-400 font-normal">{m.product?.unit}</span>
                    </td>
                    <td className="py-3 px-4 text-center text-slate-600 dark:text-zinc-400 font-mono">
                      {m.stock_before} &rarr; <strong className="text-slate-900 dark:text-white">{m.stock_after}</strong>
                    </td>
                    <td className="py-3 px-4">
                      {m.reference_number && (
                        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 font-semibold mr-1.5">
                          {m.reference_number}
                        </span>
                      )}
                      <span className="text-slate-600 dark:text-zinc-400">{m.notes || "-"}</span>
                    </td>
                    <td className="py-3 px-4 text-slate-500 dark:text-zinc-400">{m.created_by}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Adjust Modal */}
      {showAdjustModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Koreksi / Penyesuaian Stok Fisik
              </h3>
              <button onClick={() => setShowAdjustModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAdjust} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-medium">Pilih Produk</label>
                <select
                  value={form.product_id}
                  onChange={(e) => setForm({ ...form, product_id: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.sku} - {p.name} (Stok Saat Ini: {p.current_stock} {p.unit})
                    </option>
                  ))}
                </select>
              </div>

              {selectedProduct && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200 dark:border-zinc-700/60 text-[11px] text-slate-600 dark:text-zinc-400 space-y-1">
                  <div className="flex justify-between">
                    <span>Stok Sistem Saat Ini:</span>
                    <strong className="text-slate-900 dark:text-white">{selectedProduct.current_stock} {selectedProduct.unit}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Batas Minimum Stok:</span>
                    <strong className="text-amber-600">{selectedProduct.min_stock} {selectedProduct.unit}</strong>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-medium">
                  Stok Fisik Baru (Hasil Hitung Opname)
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  placeholder="Jumlah stok aktual di rak gudang"
                  value={form.new_stock}
                  onChange={(e) => setForm({ ...form, new_stock: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-medium">Alasan / Catatan</label>
                <input
                  type="text"
                  required
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAdjustModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 hover:bg-slate-100 text-slate-700 dark:text-zinc-300 font-medium"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-xs"
                >
                  Simpan Penyesuaian
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
