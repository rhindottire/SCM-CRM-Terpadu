import React from "react";
import AppLayout from "../../Layouts/AppLayout";
import { FileCheck2, Truck, Calendar, Building, CheckCircle2 } from "lucide-react";

interface PoItem {
  id: number;
  quantity: number;
  unit_price: number;
  subtotal: number;
  product?: { sku: string; name: string; unit: string };
}

interface PurchaseOrder {
  id: number;
  po_number: string;
  order_date: string;
  expected_delivery_date: string | null;
  received_date: string | null;
  total_amount: number;
  status: string;
  created_by: string;
  approved_by: string | null;
  notes: string | null;
  supplier: { code: string; name: string; phone: string | null };
  items: PoItem[];
}

interface Props {
  orders: PurchaseOrder[];
}

export default function Orders({ orders }: Props) {
  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <AppLayout title="Daftar Pesanan Pembelian (Purchase Orders / PO)">
      <div className="mb-6">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Manajemen Purchase Order (PO) ke Pemasok
        </h2>
        <p className="text-xs text-slate-500 dark:text-zinc-400">
          Seluruh pesanan resmi yang telah disahkan Tim Pembelian untuk pengadaan stok suku cadang
        </p>
      </div>

      <div className="space-y-4">
        {orders.length === 0 ? (
          <div className="p-12 text-center bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 text-xs text-slate-400">
            <FileCheck2 className="w-8 h-8 mx-auto mb-2 opacity-50" />
            Belum ada Purchase Order yang diterbitkan.
          </div>
        ) : (
          orders.map((po) => {
            const isReceived = po.status === "diterima";
            return (
              <div
                key={po.id}
                className="p-5 bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 shadow-xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-zinc-800">
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-sm text-slate-900 dark:text-white font-mono">
                      {po.po_number}
                    </span>
                    <span
                      className={`text-[10px] px-2.5 py-0.5 rounded-full font-semibold border ${
                        isReceived
                          ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20"
                          : "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20"
                      }`}
                    >
                      {isReceived ? "SUDAH DITERIMA DI GUDANG" : "DISETUJUI (DALAM PROSES KIRIM)"}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-400">Total Nilai PO</div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">
                      {formatRupiah(po.total_amount)}
                    </div>
                  </div>
                </div>

                <div className="py-3 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div>
                    <div className="text-[11px] font-semibold text-slate-400 mb-1">Pemasok Dituju:</div>
                    <div className="font-semibold text-slate-800 dark:text-zinc-200">
                      {po.supplier.name} ({po.supplier.code})
                    </div>
                    <div className="text-[11px] text-slate-500">{po.supplier.phone || "-"}</div>
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold text-slate-400 mb-1">Detail Jadwal:</div>
                    <div className="text-slate-600 dark:text-zinc-400 space-y-0.5 text-[11px]">
                      <div>Tgl Order: {po.order_date}</div>
                      <div>Estimasi Pengiriman: {po.expected_delivery_date || "-"}</div>
                      {po.received_date && (
                        <div className="text-emerald-600 font-medium">Tgl Diterima Gudang: {po.received_date}</div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-zinc-800/60">
                  <div className="text-[11px] font-semibold text-slate-400 mb-1.5">Barang yang Dipesan:</div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="text-[10px] text-slate-400 uppercase">
                          <th className="py-1">Nama Barang / SKU</th>
                          <th className="py-1 text-center">Kuantitas</th>
                          <th className="py-1 text-right">Harga Satuan</th>
                          <th className="py-1 text-right">Subtotal</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/40">
                        {po.items.map((item) => (
                          <tr key={item.id}>
                            <td className="py-1.5 font-medium text-slate-800 dark:text-zinc-200">
                              {item.product?.name} ({item.product?.sku})
                            </td>
                            <td className="py-1.5 text-center font-bold">
                              {item.quantity} {item.product?.unit}
                            </td>
                            <td className="py-1.5 text-right text-slate-600 dark:text-zinc-400">
                              {formatRupiah(item.unit_price)}
                            </td>
                            <td className="py-1.5 text-right font-semibold text-slate-900 dark:text-white">
                              {formatRupiah(item.subtotal)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </AppLayout>
  );
}
