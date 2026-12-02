import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-1">
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-royal-700 text-white">
              <ShieldCheck size={18} strokeWidth={2.2} />
            </span>
            <span className="text-[15px] font-semibold text-slate-900">
              SmartID <span className="text-royal-700">School</span>
            </span>
          </div>
          <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-slate-500">
            Student identity cards and examination admit cards for schools — designed, generated and printed from one
            secure dashboard.
          </p>
        </div>
        <div>
          <p className="text-[13px] font-semibold text-slate-900">Product</p>
          <ul className="mt-3 space-y-2 text-[13px] text-slate-500">
            <li><Link href="/features" className="hover:text-royal-700">Features</Link></li>
            <li><Link href="/templates" className="hover:text-royal-700">Template gallery</Link></li>
            <li><Link href="/register" className="hover:text-royal-700">Create school account</Link></li>
            <li><Link href="/login" className="hover:text-royal-700">School sign in</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-[13px] font-semibold text-slate-900">Company</p>
          <ul className="mt-3 space-y-2 text-[13px] text-slate-500">
            <li><Link href="/about" className="hover:text-royal-700">About</Link></li>
            <li><Link href="/contact" className="hover:text-royal-700">Contact</Link></li>
            <li><Link href="/admin/login" className="hover:text-royal-700">Administrator</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-[13px] font-semibold text-slate-900">Data protection</p>
          <ul className="mt-3 space-y-2 text-[13px] text-slate-500">
            <li>School-level data isolation</li>
            <li>Private document storage</li>
            <li>Short-lived file links</li>
            <li>Activity logging</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-100">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-[12px] text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} SmartID School. All rights reserved.</p>
          <p>Student information is handled with school-authorised access controls.</p>
        </div>
      </div>
    </footer>
  );
}
