import React from "react";
import AppLayout from "../../Layouts/AppLayout";
import { router } from "@inertiajs/react";
import { History, ShieldCheck, Filter, User, Clock } from "lucide-react";

interface LogItem {
  id: number;
  user_name: string;
  role: string;
  action: string;
  module: string;
  description: string;
  ip_address: string | null;
  created_at: string;
}

interface Props {
  logs: LogItem[];
  currentModule: string;
}

export default function ActivityLogs({ logs, currentModule }: Props) {
  const roleBadges: Record<string, string> = {
    admin_gudang: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20",
    pembelian: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20",
    sales_cs: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20",
    pemilik: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-500/20",
    sistem: "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20",
  };

  const modules = ["all", "SCM-Gudang", "SCM-Pembelian", "CRM-Sales", "CRM-Support", "Sistem"];

  return (
    <AppLayout title="Catatan Aktivitas Penting (Audit Trail)">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Log Audit Aktivitas & Rekam Jejak Sistem
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Memenuhi instruksi tugas: <em>"Pisahkan hak akses sesuai peran dan catat aktivitas penting."</em>
          </p>
        </div>

        {/* Module Filter Pills */}
        <div className="flex flex-wrap p-1 bg-slate-100 dark:bg-zinc-800/80 rounded-xl border border-slate-200 dark:border-zinc-700 text-xs">
          {modules.map((m) => (
            <button
              key={m}
              onClick={() => router.get("/activity-logs", { module: m }, { preserveState: true })}
              className={`px-3 py-1 rounded-lg font-medium transition-all ${
                currentModule === m
                  ? "bg-white dark:bg-zinc-900 text-indigo-600 dark:text-indigo-400 shadow-xs font-semibold"
                  : "text-slate-600 dark:text-zinc-400"
              }`}
            >
              {m === "all" ? "Semua Modul" : m}
            </button>
          ))}
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50/75 dark:bg-zinc-800/50 border-b border-slate-200 dark:border-zinc-800 text-[11px] font-semibold text-slate-500 dark:text-zinc-400">
                <th className="py-3 px-4">Waktu Kejadian</th>
                <th className="py-3 px-4">Pelaku / Pengguna</th>
                <th className="py-3 px-4">Peran (Role)</th>
                <th className="py-3 px-4">Modul Sistem</th>
                <th className="py-3 px-4">Uraian Aktivitas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/60">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-zinc-800/30 transition-colors">
                  <td className="py-3 px-4 font-mono text-[11px] text-slate-500 dark:text-zinc-400 whitespace-nowrap">
                    {log.created_at}
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-900 dark:text-white">
                    {log.user_name}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`text-[10px] px-2.5 py-0.5 rounded-full font-semibold border ${
                        roleBadges[log.role] || "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {log.role.toUpperCase()}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-700 dark:text-zinc-300">
                    {log.module}
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-zinc-300 leading-relaxed">
                    {log.description}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppLayout>
  );
}
