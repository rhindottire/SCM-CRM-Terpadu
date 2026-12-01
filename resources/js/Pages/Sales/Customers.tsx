import React, { useState } from "react";
import AppLayout from "../../Layouts/AppLayout";
import { router } from "@inertiajs/react";
import { UserCheck, Plus, Phone, Mail, MapPin, Building2, X } from "lucide-react";

interface CustomerItem {
  id: number;
  code: string;
  name: string;
  company_name: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  segment: string;
  sales_orders_count?: number;
  support_tickets_count?: number;
}

interface Props {
  customers: CustomerItem[];
}

export default function Customers({ customers }: Props) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [form, setForm] = useState({
    code: "CUST-00" + (customers.length + 1),
    name: "",
    company_name: "",
    phone: "",
    email: "",
    address: "",
    segment: "corporate",
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    router.post("/sales/customers", form, {
      onSuccess: () => {
        setShowAddModal(false);
        setForm({
          code: "CUST-00" + (customers.length + 2),
          name: "",
          company_name: "",
          phone: "",
          email: "",
          address: "",
          segment: "corporate",
        });
      },
    });
  };

  const segmentBadges: Record<string, string> = {
    corporate: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-500/20",
    vip: "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20",
    reseller: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20",
    retail: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20",
  };

  return (
    <AppLayout title="Master Pelanggan (CRM Customers)">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Basis Data Klien & Segmentasi CRM
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Pengelolaan kontak pelanggan korporat, reseller, institusi, dan ritel untuk pelacakan retensi
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-2 shadow-sm transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Pelanggan</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {customers.map((c) => (
          <div
            key={c.id}
            className="p-5 bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 shadow-xs flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 dark:bg-zinc-800 font-bold text-slate-600 dark:text-zinc-400">
                    {c.code}
                  </span>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white mt-1">
                    {c.name}
                  </h3>
                  {c.company_name && (
                    <div className="text-[11px] font-medium text-slate-500 dark:text-zinc-400 flex items-center gap-1 mt-0.5">
                      <Building2 className="w-3 h-3 text-slate-400" />
                      <span>{c.company_name}</span>
                    </div>
                  )}
                </div>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${
                    segmentBadges[c.segment] || "bg-slate-100 text-slate-700"
                  }`}
                >
                  {c.segment.toUpperCase()}
                </span>
              </div>

              <div className="space-y-1.5 text-xs text-slate-600 dark:text-zinc-400 mt-3">
                {c.phone && (
                  <div className="flex items-center gap-1.5 text-[11px]">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>{c.phone}</span>
                  </div>
                )}
                {c.email && (
                  <div className="flex items-center gap-1.5 text-[11px]">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span className="truncate">{c.email}</span>
                  </div>
                )}
                {c.address && (
                  <div className="flex items-start gap-1.5 text-[11px]">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <span className="line-clamp-2">{c.address}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-3 mt-3 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between text-[11px] text-slate-500">
              <div>
                <span>Pesanan: <strong className="text-slate-800 dark:text-zinc-200">{c.sales_orders_count ?? 0} SO</strong></span>
              </div>
              <div>
                <span>Tiket CS: <strong className="text-slate-800 dark:text-zinc-200">{c.support_tickets_count ?? 0}</strong></span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Customer Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Tambah Pelanggan Baru
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-medium">Kode Pelanggan</label>
                  <input
                    type="text"
                    required
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-medium">Segmentasi</label>
                  <select
                    value={form.segment}
                    onChange={(e) => setForm({ ...form, segment: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800"
                  >
                    <option value="corporate">Corporate / B2B</option>
                    <option value="reseller">Reseller / Mitra Toko</option>
                    <option value="vip">VIP / Institusi Kampus</option>
                    <option value="retail">Ritel / Individu</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-medium">Nama Pelanggan / PIC</label>
                <input
                  type="text"
                  required
                  placeholder="Nama lengkap kontak"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800"
                />
              </div>

              <div>
                <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-medium">Nama Institusi / Perusahaan</label>
                <input
                  type="text"
                  placeholder="PT / CV / Instansi (opsional)"
                  value={form.company_name}
                  onChange={(e) => setForm({ ...form, company_name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-medium">Nomor WhatsApp / Telp</label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-medium">Email Pelanggan</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-medium">Alamat Pengiriman</label>
                <textarea
                  rows={2}
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800"
                />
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
                  Simpan Pelanggan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
