import React, { useState } from "react";
import AppLayout from "../../Layouts/AppLayout";
import { router } from "@inertiajs/react";
import {
  Sparkles,
  CheckCircle2,
  AlertCircle,
  FileCheck2,
  Clock,
  ArrowRight,
  ShieldCheck,
  X,
} from "lucide-react";

interface RequestItem {
  id: number;
  pr_number: string;
  product_id: number;
  current_stock_at_trigger: number;
  min_stock_at_trigger: number;
  requested_qty: number;
  status: string; // menunggu_persetujuan, disetujui_po, ditolak, selesai
  supplier_id: number | null;
  trigger_reason: string | null;
  created_at: string;
  product: { id: number; sku: string; name: string; unit: string; cost_price: number };
  supplier: { id: number; code: string; name: string } | null;
}

interface SupplierSimple {
  id: number;
  code: string;
  name: string;
}

interface Props {
  requests: RequestItem[];
  suppliers: SupplierSimple[];
}

export default function Requests({ requests, suppliers }: Props) {
  const [selectedRequest, setSelectedRequest] = useState<RequestItem | null>(null);
  const [approvalForm, setApprovalForm] = useState({
    supplier_id: "",
    quantity: "",
    unit_price: "",
  });

  const handleOpenApproveModal = (req: RequestItem) => {
    setSelectedRequest(req);
    setApprovalForm({
      supplier_id: req.supplier_id ? req.supplier_id.toString() : suppliers[0]?.id?.toString() || "",
      quantity: req.requested_qty.toString(),
      unit_price: req.product.cost_price.toString(),
    });
  };

  const handleApprove = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRequest) return;

    router.post(
      `/purchasing/requests/${selectedRequest.id}/approve`,
      {
        supplier_id: parseInt(approvalForm.supplier_id),
        quantity: parseInt(approvalForm.quantity),
        unit_price: parseFloat(approvalForm.unit_price),
      },
      {
        onSuccess: () => setSelectedRequest(null),
      }
    );
  };

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <AppLayout title="Antrean Permintaan Pengadaan Otomatis (SCM Procurement)">
      {/* Requirement Banner */}
      <div className="mb-6 p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-xs text-indigo-900 dark:text-indigo-200 flex items-start gap-3 shadow-xs">
        <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong className="font-bold text-indigo-700 dark:text-indigo-300">
            Pembuktian Kriteria Otomasi Pengadaan (Pak Kurniawan Permana):
          </strong>{" "}
          Seluruh baris permintaan barang di bawah ini <strong>terbit secara otomatis oleh sistem tanpa ada tombol minta</strong> pada saat transaksi penjualan atau mutasi menyebabkan stok barang ≤ stok minimum. Tim Pembelian cukup meninjau kuantitas rekomendasi dan mengesahkannya menjadi Pesanan Pembelian (*Purchase Order*).
        </div>
      </div>

      {/* Requests Table */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50/75 dark:bg-zinc-800/50 border-b border-slate-200 dark:border-zinc-800 text-[11px] font-semibold text-slate-500 dark:text-zinc-400">
                <th className="py-3 px-4">No. Permintaan Otomatis</th>
                <th className="py-3 px-4">SKU / Nama Barang</th>
                <th className="py-3 px-4 text-center">Stok Saat Terpicu</th>
                <th className="py-3 px-4 text-center">Batas Min-Stok</th>
                <th className="py-3 px-4 text-center">Kuantitas Disarankan</th>
                <th className="py-3 px-4">Pemasok Rekomendasi</th>
                <th className="py-3 px-4">Status Alur</th>
                <th className="py-3 px-4 text-center">Aksi Persetujuan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/60">
              {requests.map((r) => {
                const isPending = r.status === "menunggu_persetujuan";
                return (
                  <tr key={r.id} className="hover:bg-slate-50/50 dark:hover:bg-zinc-800/30 transition-colors">
                    <td className="py-3 px-4 font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                      {r.pr_number}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {r.product.name}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        {r.product.sku}
                      </div>
                      {r.trigger_reason && (
                        <div className="text-[10px] text-amber-600 dark:text-amber-400/90 mt-0.5">
                          {r.trigger_reason}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center font-bold text-rose-600 dark:text-rose-400">
                      {r.current_stock_at_trigger} {r.product.unit}
                    </td>
                    <td className="py-3 px-4 text-center text-slate-600 dark:text-zinc-400">
                      {r.min_stock_at_trigger} {r.product.unit}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="font-bold text-indigo-600 dark:text-indigo-400 text-sm">
                        {r.requested_qty}
                      </span>{" "}
                      <span className="text-[10px] text-slate-400">{r.product.unit}</span>
                      <div className="text-[9px] text-slate-400">(Min×2 - Stok)</div>
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-zinc-400">
                      {r.supplier?.name || "Belum ditentukan"}
                    </td>
                    <td className="py-3 px-4">
                      {isPending ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20">
                          <Clock className="w-3 h-3" />
                          <span>Menunggu Persetujuan PO</span>
                        </span>
                      ) : r.status === "disetujui_po" ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-500/20">
                          <FileCheck2 className="w-3 h-3" />
                          <span>Sudah Diterbitkan PO</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Selesai (Barang Diterima)</span>
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      {isPending ? (
                        <button
                          onClick={() => handleOpenApproveModal(r)}
                          className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition-all inline-flex items-center gap-1.5"
                        >
                          <FileCheck2 className="w-3.5 h-3.5" />
                          <span>Setujui & Buat PO</span>
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400 font-medium">Tuntas</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Approval Modal */}
      {selectedRequest && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Persetujuan Pengadaan Menjadi PO Resmi
              </h3>
              <button onClick={() => setSelectedRequest(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mb-4 p-3 rounded-xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200 dark:border-zinc-700 text-xs space-y-1">
              <div className="font-semibold text-slate-900 dark:text-white">
                {selectedRequest.product.name} ({selectedRequest.product.sku})
              </div>
              <div className="text-[11px] text-slate-500">
                Nomor Tiket Otomasi: <strong className="font-mono">{selectedRequest.pr_number}</strong>
              </div>
            </div>

            <form onSubmit={handleApprove} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-medium">
                  Pilih Pemasok (Vendor)
                </label>
                <select
                  value={approvalForm.supplier_id}
                  onChange={(e) => setApprovalForm({ ...approvalForm, supplier_id: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code} - {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-medium">
                    Jumlah Pesan ({selectedRequest.product.unit})
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={approvalForm.quantity}
                    onChange={(e) => setApprovalForm({ ...approvalForm, quantity: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-medium">
                    Harga Satuan PO (Rp)
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={approvalForm.unit_price}
                    onChange={(e) => setApprovalForm({ ...approvalForm, unit_price: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-xs flex justify-between items-center text-indigo-900 dark:text-indigo-200">
                <span>Total Nilai Pesanan PO:</span>
                <strong className="text-sm">
                  {formatRupiah((parseInt(approvalForm.quantity) || 0) * (parseFloat(approvalForm.unit_price) || 0))}
                </strong>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setSelectedRequest(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 hover:bg-slate-100 text-slate-700 dark:text-zinc-300 font-medium"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-xs"
                >
                  Terbitkan PO Sekarang
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
