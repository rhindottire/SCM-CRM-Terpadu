import React, { useState } from "react";
import AppLayout from "../../Layouts/AppLayout";
import { router } from "@inertiajs/react";
import { Receipt, Plus, ShoppingCart, Sparkles, X, Trash2 } from "lucide-react";

interface ProductOption {
  id: number;
  sku: string;
  name: string;
  selling_price: number;
  current_stock: number;
  min_stock: number;
  unit: string;
}

interface CustomerOption {
  id: number;
  code: string;
  name: string;
  company_name: string | null;
}

interface SoItem {
  id: number;
  quantity: number;
  unit_price: number;
  subtotal: number;
  product?: { sku: string; name: string; unit: string };
}

interface SalesOrder {
  id: number;
  so_number: string;
  order_date: string;
  total_amount: number;
  payment_method: string;
  status: string;
  created_by: string;
  notes: string | null;
  customer: { code: string; name: string; company_name: string | null };
  items: SoItem[];
}

interface Props {
  orders: SalesOrder[];
  customers: CustomerOption[];
  products: ProductOption[];
}

export default function Orders({ orders, customers, products }: Props) {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [customerId, setCustomerId] = useState(customers[0]?.id?.toString() || "");
  const [paymentMethod, setPaymentMethod] = useState("Transfer Bank");
  const [notes, setNotes] = useState("");
  const [orderItems, setOrderItems] = useState<Array<{ product_id: number; quantity: number }>>([
    { product_id: products[0]?.id || 0, quantity: 1 },
  ]);

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  const handleAddItem = () => {
    if (products.length > 0) {
      setOrderItems([...orderItems, { product_id: products[0].id, quantity: 1 }]);
    }
  };

  const handleRemoveItem = (idx: number) => {
    if (orderItems.length > 1) {
      setOrderItems(orderItems.filter((_, i) => i !== idx));
    }
  };

  const handleItemChange = (idx: number, field: "product_id" | "quantity", value: number) => {
    const updated = [...orderItems];
    updated[idx][field] = value;
    setOrderItems(updated);
  };

  const calculateTotal = () => {
    return orderItems.reduce((acc, item) => {
      const p = products.find((prod) => prod.id === item.product_id);
      return acc + (p ? p.selling_price * item.quantity : 0);
    }, 0);
  };

  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    router.post(
      "/sales/orders",
      {
        customer_id: parseInt(customerId),
        payment_method: paymentMethod,
        notes: notes,
        items: orderItems,
      },
      {
        onSuccess: () => {
          setShowCreateModal(false);
          setOrderItems([{ product_id: products[0]?.id || 0, quantity: 1 }]);
          setNotes("");
        },
      }
    );
  };

  return (
    <AppLayout title="Pesanan Penjualan (Sales Orders / SO)">
      {/* Requirement Notice */}
      <div className="mb-6 p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-xs text-indigo-900 dark:text-indigo-200 flex items-start gap-3 shadow-xs">
        <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong className="font-bold text-indigo-700 dark:text-indigo-300">
            Keterkaitan Integrasi CRM & SCM:
          </strong>{" "}
          Saat pesanan penjualan dibuat oleh tim Sales, sistem akan secara instan memotong stok barang di gudang. Apabila pemotongan stok tersebut menyebabkan <strong>stok riil tersisa ≤ batas minimum</strong>, sistem secara otonom akan menerbitkan <strong>Permintaan Barang Otomatis</strong> ke antrean tim Pembelian!
        </div>
      </div>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Riwayat Transaksi Penjualan Klien
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Daftar pesanan penjualan produk yang telah dikonfirmasi dan memotong stok persediaan
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-2 shadow-sm transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Buat Pesanan Baru (Sales Order)</span>
        </button>
      </div>

      {/* Sales Orders List */}
      <div className="space-y-4">
        {orders.length === 0 ? (
          <div className="p-12 text-center bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 text-xs text-slate-400">
            <Receipt className="w-8 h-8 mx-auto mb-2 opacity-50" />
            Belum ada pesanan penjualan tercatat.
          </div>
        ) : (
          orders.map((so) => (
            <div
              key={so.id}
              className="p-5 bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 shadow-xs"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-zinc-800">
                <div className="flex items-center gap-3">
                  <span className="font-bold text-sm text-slate-900 dark:text-white font-mono">
                    {so.so_number}
                  </span>
                  <span className="text-[10px] px-2.5 py-0.5 rounded-full font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                    SELESAI (STOK TERPOTONG)
                  </span>
                  <span className="text-xs text-slate-500">
                    Klien: <strong className="text-slate-800 dark:text-zinc-200">{so.customer.name}</strong> {so.customer.company_name && `(${so.customer.company_name})`}
                  </span>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-400">Total Penjualan</div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    {formatRupiah(so.total_amount)}
                  </div>
                </div>
              </div>

              <div className="py-2.5 flex flex-wrap items-center gap-4 text-[11px] text-slate-500">
                <span>Tanggal: {so.order_date}</span>
                <span>•</span>
                <span>Metode Pembayaran: <strong>{so.payment_method}</strong></span>
                <span>•</span>
                <span>Sales PIC: {so.created_by}</span>
                {so.notes && (
                  <>
                    <span>•</span>
                    <span className="italic">"{so.notes}"</span>
                  </>
                )}
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-zinc-800/60">
                <div className="text-[11px] font-semibold text-slate-400 mb-1.5">Rincian Barang Terjual:</div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="text-[10px] text-slate-400 uppercase">
                        <th className="py-1">Barang / Komponen</th>
                        <th className="py-1 text-center">Jumlah Beli</th>
                        <th className="py-1 text-right">Harga Jual Satuan</th>
                        <th className="py-1 text-right">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/40">
                      {so.items.map((item) => (
                        <tr key={item.id}>
                          <td className="py-1.5 font-medium text-slate-800 dark:text-zinc-200">
                            {item.product?.name} ({item.product?.sku})
                          </td>
                          <td className="py-1.5 text-center font-bold text-rose-600">
                            -{item.quantity} {item.product?.unit}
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
          ))
        )}
      </div>

      {/* Create Order Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 max-w-lg w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Buat Pesanan Penjualan Baru (Sales Order)
              </h3>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateOrder} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-medium">Pilih Pelanggan</label>
                <select
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code} - {c.name} {c.company_name ? `(${c.company_name})` : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-slate-600 dark:text-zinc-400 font-medium">Item Barang Pesanan</label>
                  <button
                    type="button"
                    onClick={handleAddItem}
                    className="text-[11px] text-indigo-600 dark:text-indigo-400 font-semibold hover:underline flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Baris</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {orderItems.map((item, idx) => {
                    const currentProd = products.find((p) => p.id === item.product_id);
                    return (
                      <div key={idx} className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200 dark:border-zinc-700/60">
                        <select
                          value={item.product_id}
                          onChange={(e) => handleItemChange(idx, "product_id", parseInt(e.target.value))}
                          className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs truncate"
                        >
                          {products.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} (Tersisa: {p.current_stock} {p.unit} | Min: {p.min_stock}) - {formatRupiah(p.selling_price)}
                            </option>
                          ))}
                        </select>
                        <div className="w-20">
                          <input
                            type="number"
                            required
                            min="1"
                            max={currentProd?.current_stock || 1}
                            value={item.quantity}
                            onChange={(e) => handleItemChange(idx, "quantity", parseInt(e.target.value) || 1)}
                            className="w-full px-2 py-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-center text-xs font-bold"
                          />
                        </div>
                        {orderItems.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(idx)}
                            className="p-1.5 text-slate-400 hover:text-rose-600"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-medium">Metode Pembayaran</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800"
                  >
                    <option value="Transfer Bank">Transfer Bank Mandiri/BCA</option>
                    <option value="Tempo 30 Hari">Term of Payment (Tempo 30 Hari)</option>
                    <option value="Tunai / Kasir">Tunai / Kasir</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-medium">Catatan Pesanan</label>
                  <input
                    type="text"
                    placeholder="Instruksi pengiriman / PO klien"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-xs flex justify-between items-center text-indigo-900 dark:text-indigo-200 font-medium">
                <span>Total Estimasi Pesanan:</span>
                <strong className="text-base text-indigo-700 dark:text-indigo-300 font-bold">
                  {formatRupiah(calculateTotal())}
                </strong>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 hover:bg-slate-100 text-slate-700 dark:text-zinc-300 font-medium"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-xs"
                >
                  Konfirmasi Pesanan & Potong Stok
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
