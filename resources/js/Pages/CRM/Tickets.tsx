import React, { useState } from "react";
import AppLayout from "../../Layouts/AppLayout";
import { router } from "@inertiajs/react";
import { Headphones, Plus, AlertCircle, CheckCircle2, Clock, X, MessageSquare } from "lucide-react";

interface TicketItem {
  id: number;
  ticket_number: string;
  customer_id: number;
  subject: string;
  description: string;
  priority: string; // rendah, sedang, tinggi, darurat
  status: string; // open, in_progress, resolved, closed
  assigned_to: string | null;
  resolution_notes: string | null;
  resolved_at: string | null;
  created_at: string;
  customer: { code: string; name: string; company_name: string | null; phone: string | null };
}

interface CustomerSimple {
  id: number;
  code: string;
  name: string;
}

interface Props {
  tickets: TicketItem[];
  customers: CustomerSimple[];
  currentFilter: string;
}

export default function Tickets({ tickets, customers, currentFilter }: Props) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<TicketItem | null>(null);
  const [resolutionNotes, setResolutionNotes] = useState("");
  const [statusUpdate, setStatusUpdate] = useState("in_progress");

  const [form, setForm] = useState({
    customer_id: customers[0]?.id?.toString() || "",
    subject: "",
    description: "",
    priority: "sedang",
    assigned_to: "Tim CS",
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    router.post(
      "/crm/tickets",
      {
        ...form,
        customer_id: parseInt(form.customer_id),
      },
      {
        onSuccess: () => {
          setShowAddModal(false);
          setForm({
            customer_id: customers[0]?.id?.toString() || "",
            subject: "",
            description: "",
            priority: "sedang",
            assigned_to: "Tim CS",
          });
        },
      }
    );
  };

  const handleUpdateStatus = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket) return;

    router.put(
      `/crm/tickets/${selectedTicket.id}/status`,
      {
        status: statusUpdate,
        resolution_notes: resolutionNotes,
      },
      {
        onSuccess: () => {
          setSelectedTicket(null);
          setResolutionNotes("");
        },
      }
    );
  };

  const priorityBadges: Record<string, string> = {
    rendah: "bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300",
    sedang: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-500/20",
    tinggi: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20",
    darurat: "bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-500/20",
  };

  const statusBadges: Record<string, { label: string; class: string }> = {
    open: {
      label: "BARU (OPEN)",
      class: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20",
    },
    in_progress: {
      label: "SEDANG DITANGANI",
      class: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20",
    },
    resolved: {
      label: "SELESAI (RESOLVED)",
      class: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20",
    },
    closed: {
      label: "DITUTUP",
      class: "bg-slate-100 text-slate-600 dark:bg-zinc-800 dark:text-zinc-400",
    },
  };

  return (
    <AppLayout title="Tiket Layanan & Keluhan Pelanggan (CRM Support)">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Pusat Penanganan Keluhan & Retensi CRM
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Mencatat tiket masalah pelanggan, klaim garansi produk, serta pemantauan waktu penyelesaian
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Status Filter */}
          <div className="flex p-1 bg-slate-100 dark:bg-zinc-800/80 rounded-xl border border-slate-200 dark:border-zinc-700 text-xs">
            {["all", "open", "in_progress", "resolved"].map((st) => (
              <button
                key={st}
                onClick={() => router.get("/crm/tickets", { status: st }, { preserveState: true })}
                className={`px-3 py-1 rounded-lg capitalize font-medium transition-all ${
                  currentFilter === st
                    ? "bg-white dark:bg-zinc-900 text-indigo-600 dark:text-indigo-400 shadow-xs font-semibold"
                    : "text-slate-600 dark:text-zinc-400"
                }`}
              >
                {st === "all" ? "Semua" : st.replace("_", " ")}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-2 shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Buka Tiket Baru</span>
          </button>
        </div>
      </div>

      {/* Tickets List */}
      <div className="space-y-4">
        {tickets.length === 0 ? (
          <div className="p-12 text-center bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 text-xs text-slate-400">
            <Headphones className="w-8 h-8 mx-auto mb-2 opacity-50" />
            Tidak ada tiket keluhan pada kategori ini.
          </div>
        ) : (
          tickets.map((t) => (
            <div
              key={t.id}
              className="p-5 bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-sm text-slate-900 dark:text-white font-mono">
                    {t.ticket_number}
                  </span>
                  <span
                    className={`text-[10px] px-2.5 py-0.5 rounded-full font-semibold border ${
                      statusBadges[t.status]?.class
                    }`}
                  >
                    {statusBadges[t.status]?.label}
                  </span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-semibold uppercase ${
                      priorityBadges[t.priority]
                    }`}
                  >
                    Prioritas {t.priority}
                  </span>
                  <span className="text-xs text-slate-500">
                    Pelanggan: <strong className="text-slate-800 dark:text-zinc-200">{t.customer.name}</strong> {t.customer.company_name && `(${t.customer.company_name})`}
                  </span>
                </div>

                <div>
                  <h3 className="font-semibold text-xs text-slate-900 dark:text-white">
                    {t.subject}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-zinc-400 mt-1 leading-relaxed">
                    {t.description}
                  </p>
                </div>

                {t.resolution_notes && (
                  <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/50 text-[11px] text-emerald-800 dark:text-emerald-300">
                    <strong>Catatan Resolusi CS:</strong> {t.resolution_notes}
                  </div>
                )}

                <div className="text-[11px] text-slate-400 flex flex-wrap items-center gap-3 pt-1">
                  <span>Dibuat: {t.created_at}</span>
                  {t.resolved_at && (
                    <>
                      <span>•</span>
                      <span className="text-emerald-600 font-medium">Selesai: {t.resolved_at}</span>
                    </>
                  )}
                  {t.assigned_to && (
                    <>
                      <span>•</span>
                      <span>Ditangani oleh: {t.assigned_to}</span>
                    </>
                  )}
                </div>
              </div>

              <div className="shrink-0">
                <button
                  onClick={() => {
                    setSelectedTicket(t);
                    setStatusUpdate(t.status === "open" ? "in_progress" : t.status);
                    setResolutionNotes(t.resolution_notes || "");
                  }}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 text-slate-700 dark:text-zinc-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Update Status / Catatan</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create Ticket Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Buka Tiket Keluhan Pelanggan Baru
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-medium">Pilih Pelanggan</label>
                <select
                  value={form.customer_id}
                  onChange={(e) => setForm({ ...form, customer_id: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code} - {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-medium">Tingkat Prioritas</label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800 font-semibold"
                  >
                    <option value="rendah">Rendah (Pertanyaan Umum)</option>
                    <option value="sedang">Sedang (Konsultasi Teknis)</option>
                    <option value="tinggi">Tinggi (Klaim Garansi/Cacat)</option>
                    <option value="darurat">Darurat (Pengiriman Terhenti)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-medium">Petugas Ditugaskan</label>
                  <input
                    type="text"
                    value={form.assigned_to}
                    onChange={(e) => setForm({ ...form, assigned_to: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-medium">Judul Keluhan / Subjek</label>
                <input
                  type="text"
                  required
                  placeholder="Ringkasan kendala yang dilaporkan"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800 font-medium"
                />
              </div>

              <div>
                <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-medium">Deskripsi Keluhan</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Penjelasan detail kendala atau kronologi dari klien"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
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
                  Terbitkan Tiket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Update Ticket Status Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Update Status Tiket {selectedTicket.ticket_number}
              </h3>
              <button onClick={() => setSelectedTicket(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleUpdateStatus} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-medium">Status Penanganan</label>
                <select
                  value={statusUpdate}
                  onChange={(e) => setStatusUpdate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800 font-bold text-sm"
                >
                  <option value="open">BARU (OPEN)</option>
                  <option value="in_progress">SEDANG DITANGANI (IN PROGRESS)</option>
                  <option value="resolved">SELESAI DITANGANI (RESOLVED)</option>
                  <option value="closed">DITUTUP (CLOSED)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-medium">Catatan Resolusi / Tindakan</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Tuliskan tindakan penanganan atau solusi yang diberikan kepada klien..."
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setSelectedTicket(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 hover:bg-slate-100 text-slate-700 dark:text-zinc-300 font-medium"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-xs"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
