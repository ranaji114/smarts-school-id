import Link from "next/link";
import { CheckCircle2, ShieldCheck } from "lucide-react";

export function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen bg-slate-50 lg:grid-cols-[1fr_1.05fr]">
      <div className="flex flex-col justify-center px-5 py-10 sm:px-10 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <Link href="/" className="mb-8 inline-flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-royal-700 text-white">
              <ShieldCheck size={19} strokeWidth={2.2} />
            </span>
            <span className="text-[15px] font-semibold tracking-tight text-slate-900">
              SmartID <span className="text-royal-700">School</span>
            </span>
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{title}</h1>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-500">{subtitle}</p>
          <div className="mt-7">{children}</div>
          {footer ? <div className="mt-6">{footer}</div> : null}
        </div>
      </div>

      <div className="relative hidden overflow-hidden bg-royal-800 lg:block">
        <div className="absolute inset-0 opacity-[0.14]" aria-hidden>
          <div className="absolute -left-20 top-16 h-72 w-72 rounded-full bg-white blur-3xl" />
          <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-royal-300 blur-3xl" />
        </div>
        <div className="relative flex h-full flex-col justify-between p-12">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-royal-200">SmartID School</p>
            <h2 className="mt-3 max-w-md text-3xl font-semibold leading-tight text-white">
              Student identity cards and admit cards, handled properly.
            </h2>
            <p className="mt-4 max-w-md text-[14px] leading-relaxed text-royal-100">
              One workspace for student records, card design, PDF generation and document history — with strict
              school-level data isolation.
            </p>
          </div>
          <div className="space-y-3">
            {[
              "20 ID card designs with front and back layouts",
              "Bulk import from Excel or CSV",
              "Print-ready PDFs at exact CR80 size",
              "Private storage with signed links",
            ].map((item) => (
              <div key={item} className="flex items-center gap-2.5 text-[13px] text-royal-50">
                <CheckCircle2 size={16} className="text-royal-300" />
                {item}
              </div>
            ))}
          </div>
          <p className="text-[11.5px] text-royal-200">Every student. One smart identity.</p>
        </div>
      </div>
    </div>
  );
}
