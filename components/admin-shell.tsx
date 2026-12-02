"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Activity,
  ChevronDown,
  FileText,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Menu,
  RefreshCw,
  School,
  Settings,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { cn } from "./ui";

const NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/schools", label: "Schools", icon: School },
  { href: "/admin/users", label: "Users & sessions", icon: Users },
  { href: "/admin/students", label: "Students", icon: Users },
  { href: "/admin/documents", label: "Documents", icon: FileText },
  { href: "/admin/templates", label: "Templates", icon: LayoutTemplate },
  { href: "/admin/activity", label: "Activity logs", icon: Activity },
  { href: "/admin/settings", label: "Admin settings", icon: Settings },
];

export function AdminShell({ email, children }: { email: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [live, setLive] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (!live) return;
    const id = setInterval(() => {
      router.refresh();
    }, 10000);
    return () => clearInterval(id);
  }, [live, router]);

  const manualRefresh = () => {
    setRefreshing(true);
    router.refresh();
    setTimeout(() => setRefreshing(false), 600);
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/admin/login";
  };

  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  return (
    <div className="min-h-screen bg-slate-100">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-slate-900 text-slate-300 transition-transform lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <Link href="/admin" className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-royal-600 text-white">
              <ShieldCheck size={17} strokeWidth={2.2} />
            </span>
            <span className="text-sm font-semibold text-white">
              SmartID <span className="text-royal-300">Admin</span>
            </span>
          </Link>
          <button onClick={() => setOpen(false)} className="text-slate-400 lg:hidden" aria-label="Close navigation">
            <X size={18} />
          </button>
        </div>
        <nav className="flex-1 space-y-0.5 px-3 py-4">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition",
                  active ? "bg-white/10 text-white" : "text-slate-400 hover:bg-white/5 hover:text-slate-100",
                )}
              >
                <Icon size={16} className={active ? "text-royal-300" : "text-slate-500"} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-white/10 p-3">
          <Link href="/" className="block rounded-lg px-3 py-2 text-[12px] text-slate-400 hover:bg-white/5 hover:text-white">
            View public site
          </Link>
          <p className="mt-1 px-3 text-[11px] text-slate-500">Platform administration</p>
        </div>
      </aside>

      {open ? (
        <button className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden" onClick={() => setOpen(false)} aria-label="Close overlay" />
      ) : null}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setOpen(true)}
              className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-600 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu size={18} />
            </button>
            <span className="text-[13px] text-slate-500">
              Super administrator
              <span className="mx-2 text-slate-300">/</span>
              <span className="font-medium text-slate-800">Platform control</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLive((v) => !v)}
              className={cn(
                "hidden items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11.5px] font-medium transition sm:inline-flex",
                live
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-slate-200 bg-white text-slate-500",
              )}
              title="Auto-refresh admin data every 10 seconds"
            >
              <span className={cn("h-1.5 w-1.5 rounded-full", live ? "animate-pulse bg-emerald-500" : "bg-slate-400")} />
              {live ? "Live 10s" : "Paused"}
            </button>
            <button
              type="button"
              onClick={manualRefresh}
              className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50"
              aria-label="Refresh now"
              title="Refresh now"
            >
              <RefreshCw size={15} className={refreshing ? "animate-spin" : ""} />
            </button>
            <div className="relative">
            <button
              onClick={() => setMenu((v) => !v)}
              className="flex items-center gap-2 rounded-lg border border-slate-200 px-2.5 py-1.5 transition hover:bg-slate-50"
            >
              <span className="grid h-7 w-7 place-items-center rounded-full bg-slate-900 text-[11px] font-semibold text-white">A</span>
              <span className="hidden text-[12.5px] font-medium text-slate-700 sm:block">{email}</span>
              <ChevronDown size={14} className="text-slate-400" />
            </button>
            {menu ? (
              <div className="absolute right-0 mt-2 w-48 overflow-hidden rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
                <Link href="/admin/settings" onClick={() => setMenu(false)} className="block px-3 py-2 text-[13px] text-slate-700 hover:bg-slate-50">
                  Admin settings
                </Link>
                <button onClick={logout} className="flex w-full items-center gap-2 border-t border-slate-100 px-3 py-2 text-left text-[13px] text-red-600 hover:bg-red-50">
                  <LogOut size={14} /> Sign out
                </button>
              </div>
            ) : null}
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
