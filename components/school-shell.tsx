"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Building2,
  ChevronDown,
  FileText,
  IdCard,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Menu,
  PenTool,
  Settings,
  ShieldCheck,
  Users,
  X,
  FileCheck2,
} from "lucide-react";
import { cn } from "./ui";

const NAV = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/students", label: "Students", icon: Users },
  { href: "/dashboard/id-cards", label: "ID card generator", icon: IdCard },
  { href: "/dashboard/templates", label: "Template library", icon: LayoutTemplate },
  { href: "/dashboard/designer", label: "Custom designer", icon: PenTool },
  { href: "/dashboard/exams", label: "Examinations", icon: FileCheck2 },
  { href: "/dashboard/admit-cards", label: "Admit card generator", icon: FileText },
  { href: "/dashboard/documents", label: "PDF documents", icon: FileText },
  { href: "/dashboard/profile", label: "School profile", icon: Building2 },
  { href: "/dashboard/settings", label: "Account settings", icon: Settings },
];

export function SchoolShell({
  schoolName,
  userName,
  email,
  status,
  children,
}: {
  schoolName: string;
  userName: string;
  email: string;
  status: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/";
  };

  const isActive = (href: string) =>
    href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(href);

  return (
    <div className="min-h-screen bg-slate-50">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-royal-700 text-white">
              <ShieldCheck size={17} strokeWidth={2.2} />
            </span>
            <span className="text-sm font-semibold text-slate-900">
              SmartID <span className="text-royal-700">School</span>
            </span>
          </Link>
          <button onClick={() => setOpen(false)} className="text-slate-400 lg:hidden" aria-label="Close navigation">
            <X size={18} />
          </button>
        </div>

        <nav className="thin-scroll flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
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
                  active ? "bg-royal-50 text-royal-800" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                )}
              >
                <Icon size={16} className={active ? "text-royal-700" : "text-slate-400"} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 p-3">
          <div className="rounded-lg bg-slate-50 p-3">
            <p className="truncate text-[12.5px] font-semibold text-slate-800">{schoolName}</p>
            <p className="mt-0.5 text-[11px] capitalize text-slate-500">
              {status === "active" ? "Verified account" : status === "pending" ? "Awaiting approval" : status}
            </p>
          </div>
        </div>
      </aside>

      {open ? (
        <button
          className="fixed inset-0 z-40 bg-slate-900/30 lg:hidden"
          onClick={() => setOpen(false)}
          aria-label="Close navigation overlay"
        />
      ) : null}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setOpen(true)}
              className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-600 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu size={18} />
            </button>
            <div className="hidden text-[13px] text-slate-500 sm:block">
              School workspace
              <span className="mx-2 text-slate-300">/</span>
              <span className="font-medium text-slate-800">{schoolName}</span>
            </div>
          </div>

          <div className="relative">
            <button
              onClick={() => setMenu((v) => !v)}
              className="flex items-center gap-2 rounded-lg border border-slate-200 px-2.5 py-1.5 text-left transition hover:bg-slate-50"
            >
              <span className="grid h-7 w-7 place-items-center rounded-full bg-royal-100 text-[11px] font-semibold text-royal-800">
                {(userName || email).slice(0, 1).toUpperCase()}
              </span>
              <span className="hidden sm:block">
                <span className="block text-[12.5px] font-medium leading-tight text-slate-800">{userName || "School admin"}</span>
                <span className="block text-[11px] leading-tight text-slate-500">{email}</span>
              </span>
              <ChevronDown size={14} className="text-slate-400" />
            </button>
            {menu ? (
              <div className="absolute right-0 mt-2 w-52 overflow-hidden rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
                <Link href="/dashboard/profile" onClick={() => setMenu(false)} className="block px-3 py-2 text-[13px] text-slate-700 hover:bg-slate-50">
                  School profile
                </Link>
                <Link href="/dashboard/settings" onClick={() => setMenu(false)} className="block px-3 py-2 text-[13px] text-slate-700 hover:bg-slate-50">
                  Account settings
                </Link>
                <button onClick={logout} className="flex w-full items-center gap-2 border-t border-slate-100 px-3 py-2 text-left text-[13px] text-red-600 hover:bg-red-50">
                  <LogOut size={14} /> Sign out
                </button>
              </div>
            ) : null}
          </div>
        </header>

        <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
