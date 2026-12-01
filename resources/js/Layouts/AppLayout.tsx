import React, { ReactNode } from "react";
import { Link, usePage, router } from "@inertiajs/react";
import {
  LayoutDashboard,
  Package,
  ArrowLeftRight,
  Truck,
  ShoppingCart,
  FileCheck2,
  Users2,
  UserCheck,
  Receipt,
  Headphones,
  BarChart3,
  History,
  ShieldAlert,
  Boxes,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  X,
} from "lucide-react";

interface Props {
  children: ReactNode;
  title?: string;
}

export default function AppLayout({ children, title }: Props) {
  const { url } = usePage();
  const pageProps = usePage().props as any;
  const activeRole = pageProps.activeRole || "pemilik";
  const flash = pageProps.flash || {};

  const handleRoleSwitch = (role: string) => {
    router.post(`/role/switch/${role}`, {}, { preserveScroll: true });
  };

  const navGroups = [
    {
      label: "Utama",
      items: [
        {
          name: "Dashboard KPI",
          href: "/dashboard",
          icon: LayoutDashboard,
          active: url === "/dashboard" || url === "/",
        },
      ],
    },
    {
      label: "SCM — Gudang (Inventory)",
      roles: ["admin_gudang", "pemilik"],
      items: [
        {
          name: "Barang & Min-Stok",
          href: "/warehouse/products",
          icon: Package,
          active: url.startsWith("/warehouse/products"),
        },
        {
          name: "Mutasi & Koreksi",
          href: "/warehouse/mutations",
          icon: ArrowLeftRight,
          active: url.startsWith("/warehouse/mutations"),
        },
        {
          name: "Penerimaan Barang PO",
          href: "/warehouse/receipts",
          icon: Truck,
          active: url.startsWith("/warehouse/receipts"),
        },
      ],
    },
    {
      label: "SCM — Pembelian (Procurement)",
      roles: ["pembelian", "pemilik"],
      items: [
        {
          name: "Permintaan Otomatis",
          href: "/purchasing/requests",
          icon: Sparkles,
          badge: "Auto Min-Stok",
          active: url.startsWith("/purchasing/requests"),
        },
        {
          name: "Pesanan Pembelian (PO)",
          href: "/purchasing/orders",
          icon: FileCheck2,
          active: url.startsWith("/purchasing/orders"),
        },
        {
          name: "Master Pemasok",
          href: "/purchasing/suppliers",
          icon: Users2,
          active: url.startsWith("/purchasing/suppliers"),
        },
      ],
    },
    {
      label: "CRM — Sales & Support",
      roles: ["sales_cs", "pemilik"],
      items: [
        {
          name: "Pesanan Penjualan (SO)",
          href: "/sales/orders",
          icon: Receipt,
          active: url.startsWith("/sales/orders"),
        },
        {
          name: "Master Pelanggan",
          href: "/sales/customers",
          icon: UserCheck,
          active: url.startsWith("/sales/customers"),
        },
        {
          name: "Tiket Keluhan CS",
          href: "/crm/tickets",
          icon: Headphones,
          active: url.startsWith("/crm/tickets"),
        },
      ],
    },
    {
      label: "Analitik & Audit",
      items: [
        {
          name: "Laporan Stok Dinamis",
          href: "/reports/stock",
          icon: BarChart3,
          badge: "Point-in-Time",
          active: url.startsWith("/reports/stock"),
        },
        {
          name: "Catatan Aktivitas (Log)",
          href: "/activity-logs",
          icon: History,
          active: url.startsWith("/activity-logs"),
        },
      ],
    },
  ];

  const roleLabels: Record<string, { title: string; color: string; desc: string }> = {
    admin_gudang: {
      title: "Admin Gudang",
      color: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30",
      desc: "Kewenangan: CRUD Barang, Mutasi Stok, Penerimaan PO, Monitoring Min-Stok",
    },
    pembelian: {
      title: "Pembelian (Purchasing)",
      color: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/30",
      desc: "Kewenangan: Approval Auto Request, Terbitkan PO, Kelola Supplier",
    },
    sales_cs: {
      title: "Sales / CS",
      color: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
      desc: "Kewenangan: CRUD Pelanggan, Pesanan Penjualan, Tiket Keluhan",
    },
    pemilik: {
      title: "Pemilik (Owner)",
      color: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-500/30",
      desc: "Kewenangan: Akses Penuh, Dashboard KPI, Laporan Stok Dinamis & Audit",
    },
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-zinc-950 text-slate-800 dark:text-zinc-200">
      {/* Sidebar */}
      <aside className="w-64 border-r border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex flex-col shrink-0 sticky top-0 h-screen overflow-y-auto">
        {/* Brand */}
        <div className="p-4 border-b border-slate-200 dark:border-zinc-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-700 text-white flex items-center justify-center font-bold shadow-md shadow-indigo-500/20">
            <Boxes className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-sm tracking-tight text-slate-900 dark:text-white leading-tight">
              SCM & CRM Terpadu
            </h1>
            <p className="text-[11px] text-slate-500 dark:text-zinc-400">
              Distributor Komputer & IT
            </p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-3 space-y-5 flex-1">
          {navGroups.map((group, idx) => (
            <div key={idx} className="space-y-1">
              <div className="px-3 py-1 text-[11px] font-semibold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">
                {group.label}
              </div>
              {group.items.map((item, itemIdx) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={itemIdx}
                    href={item.href}
                    className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                      item.active
                        ? "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-semibold shadow-xs"
                        : "text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800/60 hover:text-slate-900 dark:hover:text-zinc-100"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          item.active
                            ? "text-indigo-600 dark:text-indigo-400"
                            : "text-slate-400 dark:text-zinc-500"
                        }`}
                      />
                      <span className="truncate">{item.name}</span>
                    </div>
                    {item.badge && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 font-medium shrink-0">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Student Context Footer */}
        <div className="p-3 border-t border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/50 text-[11px] text-slate-500 dark:text-zinc-400">
          <p className="font-semibold text-slate-700 dark:text-zinc-300 truncate">
            Achmad Ridho Fa'iz
          </p>
          <p className="text-[10px]">NIM: 230411100197 • SI UTM</p>
          <p className="text-[10px] text-indigo-600 dark:text-indigo-400 mt-1">
            Dosen: Kurniawan Permana
          </p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header with Role Switcher */}
        <header className="h-16 border-b border-slate-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/80 backdrop-blur sticky top-0 z-30 px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {title || "Dashboard Sistem"}
            </h2>
            <div
              className={`hidden sm:inline-flex items-center gap-1.5 text-xs px-2.5 py-0.5 rounded-full border ${
                roleLabels[activeRole]?.color || "border-slate-300"
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
              <span className="font-medium">Peran: {roleLabels[activeRole]?.title}</span>
            </div>
          </div>

          {/* Quick Role Switcher Pill Bar */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-zinc-800/80 rounded-xl border border-slate-200 dark:border-zinc-700/60 text-xs shadow-xs">
            <span className="text-[10px] font-semibold text-slate-400 dark:text-zinc-500 px-2 uppercase tracking-wider hidden lg:inline">
              Ganti Peran:
            </span>
            {[
              { id: "admin_gudang", label: "Admin Gudang" },
              { id: "pembelian", label: "Pembelian" },
              { id: "sales_cs", label: "Sales / CS" },
              { id: "pemilik", label: "Pemilik" },
            ].map((role) => (
              <button
                key={role.id}
                onClick={() => handleRoleSwitch(role.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                  activeRole === role.id
                    ? "bg-white dark:bg-zinc-900 text-indigo-600 dark:text-indigo-400 shadow-xs font-semibold"
                    : "text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100"
                }`}
              >
                {role.label}
              </button>
            ))}
          </div>
        </header>

        {/* Flash Notifications */}
        {flash.success && (
          <div className="mx-6 mt-4 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{flash.success}</span>
            </div>
            <button
              onClick={() => router.reload({ only: [] })}
              className="text-emerald-600 hover:text-emerald-800"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {flash.error && (
          <div className="mx-6 mt-4 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 text-xs flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
              <span>{flash.error}</span>
            </div>
            <button
              onClick={() => router.reload({ only: [] })}
              className="text-rose-600 hover:text-rose-800"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Page Body */}
        <main className="p-6 flex-1">{children}</main>
      </div>
    </div>
  );
}
