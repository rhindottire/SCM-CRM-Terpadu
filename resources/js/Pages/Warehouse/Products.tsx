import React, { useState } from "react";
import AppLayout from "../../Layouts/AppLayout";
import { router } from "@inertiajs/react";
import {
  Package,
  Plus,
  Search,
  Filter,
  AlertTriangle,
  CheckCircle2,
  Edit2,
  X,
  Layers,
  Sparkles,
} from "lucide-react";

interface ProductItem {
  id: number;
  sku: string;
  name: string;
  category: string;
  unit: string;
  cost_price: number;
  selling_price: number;
  min_stock: number;
  current_stock: number;
  supplier_id: number | null;
  supplier_name: string;
  description: string | null;
  is_under_stock: boolean;
}

interface Props {
  products: ProductItem[];
  suppliers: Array<{ id: number; code: string; name: string }>;
  categories: string[];
  filters: { category: string; status: string };
}

export default function Products({ products, suppliers, categories, filters }: Props) {
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editProduct, setEditProduct] = useState<ProductItem | null>(null);

  // Form state
  const [form, setForm] = useState({
    sku: "",
    name: "",
    category: categories[0] || "Laptop",
    unit: "Unit",
    cost_price: "",
    selling_price: "",
    min_stock: "5",
    initial_stock: "10",
    supplier_id: suppliers[0]?.id?.toString() || "",
    description: "",
  });

  const filteredProducts = products.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase());
    return matchSearch;
  });

  const handleFilter = (cat: string, status: string) => {
    router.get(
      "/warehouse/products",
      { category: cat, status: status },
      { preserveState: true }
    );
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    router.post(
      "/warehouse/products",
      {
        ...form,
        cost_price: parseFloat(form.cost_price),
        selling_price: parseFloat(form.selling_price),
        min_stock: parseInt(form.min_stock),
        initial_stock: parseInt(form.initial_stock || "0"),
        supplier_id: form.supplier_id ? parseInt(form.supplier_id) : null,
      },
      {
        onSuccess: () => {
          setShowAddModal(false);
          setForm({
            sku: "",
            name: "",
            category: categories[0] || "Laptop",
            unit: "Unit",
            cost_price: "",
            selling_price: "",
            min_stock: "5",
            initial_stock: "10",
            supplier_id: suppliers[0]?.id?.toString() || "",
            description: "",
          });
        },
      }
    );
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editProduct) return;
    router.put(
      `/warehouse/products/${editProduct.id}`,
      {
        name: editProduct.name,
        category: editProduct.category,
        unit: editProduct.unit,
        cost_price: editProduct.cost_price,
        selling_price: editProduct.selling_price,
        min_stock: editProduct.min_stock,
        supplier_id: editProduct.supplier_id,
        description: editProduct.description,
      },
      {
        onSuccess: () => setEditProduct(null),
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
    <AppLayout title="Master Barang & Monitoring Stok Minimum">
      {/* Top Banner Alert regarding Auto-Replenishment Rule */}
      <div className="mb-6 p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-xs text-indigo-900 dark:text-indigo-200 flex items-start gap-3">
        <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong className="font-bold text-indigo-700 dark:text-indigo-300">
            Logika Otomasi SCM (Sesuai Ketentuan Dosen):
          </strong>{" "}
          Halaman Admin Gudang memantau batas minimum stok (*Min-Stok*). Apabila stok riil terlampaui (stok ≤ min-stok), sistem secara otonom menerbitkan berkas permintaan pengadaan (*Purchase Request*) ke tim Pembelian. <strong>Tidak ada tombol manual "Minta Barang"</strong> karena seluruh alur pengadaan dipicu otomatis oleh domain event.
        </div>
      </div>

      {/* Action Header & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-2 flex-1 max-w-md">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Cari SKU atau nama barang..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Status Filter */}
          <select
            value={filters.status}
            onChange={(e) => handleFilter(filters.category, e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">Semua Status</option>
            <option value="critical">Stok Kritis (≤ Min)</option>
            <option value="safe">Stok Aman (&gt; Min)</option>
          </select>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-sm transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Master Barang</span>
        </button>
      </div>

      {/* Products Table */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50/75 dark:bg-zinc-800/50 border-b border-slate-200 dark:border-zinc-800 text-[11px] font-semibold text-slate-500 dark:text-zinc-400">
                <th className="py-3 px-4">SKU / Nama Produk</th>
                <th className="py-3 px-4">Kategori</th>
                <th className="py-3 px-4 text-center">Stok Riil</th>
                <th className="py-3 px-4 text-center">Min-Stok</th>
                <th className="py-3 px-4">Status Persediaan</th>
                <th className="py-3 px-4 text-right">Harga Beli / Jual</th>
                <th className="py-3 px-4">Pemasok Utama</th>
                <th className="py-3 px-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/60">
              {filteredProducts.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-zinc-800/30 transition-colors">
                  <td className="py-3 px-4">
                    <div className="font-semibold text-slate-900 dark:text-white">{p.name}</div>
                    <div className="text-[10px] text-slate-400 dark:text-zinc-500 font-mono">{p.sku}</div>
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-zinc-400">{p.category}</td>
                  <td className="py-3 px-4 text-center">
                    <span
                      className={`text-sm font-bold ${
                        p.is_under_stock
                          ? "text-rose-600 dark:text-rose-400"
                          : "text-slate-900 dark:text-white"
                      }`}
                    >
                      {p.current_stock}
                    </span>{" "}
                    <span className="text-[10px] text-slate-400">{p.unit}</span>
                  </td>
                  <td className="py-3 px-4 text-center font-medium text-slate-600 dark:text-zinc-400">
                    {p.min_stock} {p.unit}
                  </td>
                  <td className="py-3 px-4">
                    {p.is_under_stock ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-500/20">
                        <AlertTriangle className="w-3 h-3" />
                        <span>Kritis (Auto-PR Triggered)</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Aman</span>
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="font-medium text-slate-900 dark:text-white">
                      {formatRupiah(p.selling_price)}
                    </div>
                    <div className="text-[10px] text-slate-400">Modal: {formatRupiah(p.cost_price)}</div>
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-zinc-400 truncate max-w-[150px]">
                    {p.supplier_name}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <button
                      onClick={() => setEditProduct(p)}
                      className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                      title="Edit Min-Stok & Produk"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Product Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 max-w-lg w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Tambah Master Barang Baru
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-medium">SKU Produk</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: LAP-ASUS-01"
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-medium">Kategori</label>
                  <input
                    type="text"
                    required
                    placeholder="Laptop / Storage / dll"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-medium">Nama Barang</label>
                <input
                  type="text"
                  required
                  placeholder="Nama spesifikasi lengkap produk"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-medium">Harga Modal (Rp)</label>
                  <input
                    type="number"
                    required
                    placeholder="0"
                    value={form.cost_price}
                    onChange={(e) => setForm({ ...form, cost_price: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-medium">Harga Jual (Rp)</label>
                  <input
                    type="number"
                    required
                    placeholder="0"
                    value={form.selling_price}
                    onChange={(e) => setForm({ ...form, selling_price: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-medium">Batas Min-Stok</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={form.min_stock}
                    onChange={(e) => setForm({ ...form, min_stock: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-medium">Saldo Awal</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={form.initial_stock}
                    onChange={(e) => setForm({ ...form, initial_stock: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-medium">Satuan</label>
                  <input
                    type="text"
                    required
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-medium">Pemasok Utama</label>
                <select
                  value={form.supplier_id}
                  onChange={(e) => setForm({ ...form, supplier_id: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">-- Pilih Pemasok --</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code} - {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 hover:bg-slate-100 text-slate-700 dark:text-zinc-300 font-medium"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-xs"
                >
                  Simpan Barang
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal (Adjust Min-Stock & info) */}
      {editProduct && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Edit Batas Min-Stok & Produk
              </h3>
              <button onClick={() => setEditProduct(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleUpdate} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-medium">Nama Barang</label>
                <input
                  type="text"
                  required
                  value={editProduct.name}
                  onChange={(e) => setEditProduct({ ...editProduct, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800"
                />
              </div>

              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60">
                <label className="block text-amber-900 dark:text-amber-200 mb-1 font-bold">
                  Batas Stok Minimum (Min-Stok Trigger)
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={editProduct.min_stock}
                  onChange={(e) => setEditProduct({ ...editProduct, min_stock: parseInt(e.target.value) || 1 })}
                  className="w-full px-3 py-2 rounded-xl border border-amber-300 dark:border-amber-700 bg-white dark:bg-zinc-900 font-bold text-sm text-slate-900 dark:text-white"
                />
                <p className="text-[10px] text-amber-700 dark:text-amber-300 mt-1">
                  Jika stok riil saat ini ({editProduct.current_stock}) berada di bawah angka ini, sistem otomatis membuat permintaan barang ke tim Pembelian.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-medium">Harga Modal</label>
                  <input
                    type="number"
                    value={editProduct.cost_price}
                    onChange={(e) => setEditProduct({ ...editProduct, cost_price: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-medium">Harga Jual</label>
                  <input
                    type="number"
                    value={editProduct.selling_price}
                    onChange={(e) => setEditProduct({ ...editProduct, selling_price: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setEditProduct(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 hover:bg-slate-100 text-slate-700 dark:text-zinc-300 font-medium"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-xs"
                >
                  Perbarui Data
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
