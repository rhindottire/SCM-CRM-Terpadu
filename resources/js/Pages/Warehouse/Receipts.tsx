import React from "react";
import AppLayout from "../../Layouts/AppLayout";
import { router } from "@inertiajs/react";
import {
  Truck,
  CheckCircle,
  PackageCheck,
  Calendar,
  AlertCircle,
} from "lucide-react";

interface PoItem {
  id: number;
  product_id: number;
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
  purchaseOrders: PurchaseOrder[];
}

export default function Receipts({ purchaseOrders }: Props) {
  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  const handleReceive = (po: PurchaseOrder) => {
    if (confirm(`Konfirmasi penerimaan fisik barang untuk pesanan ${po.po_number}? Stok produk terkait akan otomatis bertambah.`)) {
      router.post(`/warehouse/receipts/${po.id}/receive`);
    }
  };

  return (
    <AppLayout title="Penerimaan Barang Fisik (Goods Receipt)">
      <div className="mb-6">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Penerimaan Barang Dari Pemasok
        </h2>
        <p className="text-xs text-slate-500 dark:text-zinc-400">
          Admin Gudang memverifikasi kedatangan pesanan PO yang telah disetujui Tim Pembelian untuk menambah stok
        </p>
      </div>

      <div className="space-y-4">
        {purchaseOrders.length === 0 ? (
          <div className="p-12 text-center bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 text-xs text-slate-400">
            <Truck className="w-8 h-8 mx-auto mb-2 opacity-50" />
            Tidak ada pesanan pembelian yang menunggu penerimaan saat ini.
          </div>
        ) : (
          purchaseOrders.map((po) => {
            const isReceived = po.status === "diterima";
            return (
              <div
                key={po.id}
                className="p-5 bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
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
                      {isReceived ? "DITERIMA DI GUDANG" : "MENUNGGU PENGIRIMAN PEMASOK"}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-zinc-400">
                      Pemasok: <strong className="text-slate-800 dark:text-zinc-200">{po.supplier.name}</strong>
                    </span>
                  </div>

                  {/* Items list */}
                  <div className="text-xs text-slate-600 dark:text-zinc-400">
                    <div className="font-semibold text-[11px] text-slate-400 mb-1">Rincian Barang Pesanan:</div>
                    <ul className="list-disc list-inside space-y-0.5">
                      {po.items.map((item) => (
                        <li key={item.id}>
                          <strong className="text-slate-900 dark:text-white">{item.quantity} {item.product?.unit}</strong>{" "}
                          {item.product?.name} ({item.product?.sku})
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="text-[11px] text-slate-400 flex flex-wrap items-center gap-3 pt-1">
                    <span>Tgl Order: {po.order_date}</span>
                    <span>•</span>
                    <span>Estimasi Sampai: {po.expected_delivery_date || "-"}</span>
                    {po.received_date && (
                      <>
                        <span>•</span>
                        <span className="text-emerald-600 font-medium">Diterima: {po.received_date}</span>
                      </>
                    )}
                    <span>•</span>
                    <span>Nilai: {formatRupiah(po.total_amount)}</span>
                  </div>
                </div>

                {/* Action */}
                <div className="shrink-0">
                  {isReceived ? (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-zinc-800 text-slate-500 text-xs font-medium">
                      <CheckCircle className="w-4 h-4 text-emerald-500" />
                      <span>Stok Sudah Masuk</span>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleReceive(po)}
                      className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-2 shadow-xs transition-all"
                    >
                      <PackageCheck className="w-4 h-4" />
                      <span>Terima Barang Fisik</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </AppLayout>
  );
}
