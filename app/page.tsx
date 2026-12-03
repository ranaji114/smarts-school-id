import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  CreditCard,
  FileDown,
  Fingerprint,
  Layers,
  LayoutTemplate,
  Lock,
  Printer,
  QrCode,
  ShieldCheck,
  Sparkles,
  Upload,
  Users,
  Wand2,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CardSidePreview } from "@/components/card-preview";
import { LinkButton, Badge } from "@/components/ui";
import { sampleAdmit, sampleFront } from "@/lib/preview";
import { getSession } from "@/lib/auth";
import { ADMIT_CARD_TEMPLATES, ID_CARD_TEMPLATES } from "@/lib/templates/id-cards";

export const dynamic = "force-dynamic";

const STEPS = [
  {
    icon: Upload,
    title: "Import your students",
    body: "Upload an Excel/CSV spreadsheet or add students manually. Crop and position student photos cleanly.",
  },
  {
    icon: Sparkles,
    title: "Choose vertical or horizontal",
    body: "Pick from 48+ designs in 1 click or build your own in the custom designer with live data binding.",
  },
  {
    icon: Printer,
    title: "Export exact CR80 card-size PDF",
    body: "Download exact 85.60 × 53.98 mm card pages ready for PVC card printers — or A4 sheets when needed.",
  },
];

const FAQS = [
  {
    q: "Does the PDF export at exact ID card size (not A4)?",
    a: "Yes! By default, ID cards export at exact CR80 card-size pages (85.60 × 53.98 mm for horizontal, 53.98 × 85.60 mm for vertical) so you can print directly on PVC / thermal card printers. Optional 4, 6, or 8 per A4 sheet layouts are also included.",
  },
  {
    q: "Are both vertical (portrait) and horizontal (landscape) cards included?",
    a: "Yes. We provide dedicated vertical and horizontal school ID card designs, and you can also switch any template's orientation in one click inside the generator.",
  },
  {
    q: "Is each school's data separated from other schools?",
    a: "Yes. Every student, template and document record carries the school's identifier, and every server query is scoped to the signed-in school.",
  },
  {
    q: "Can we design our own custom card layout?",
    a: "Yes. The custom designer lets you start from a blank card and drag text, shapes, your school logo, student photo, QR code and any student field, then export at exact CR80 card size.",
  },
];

export default async function LandingPage() {
  const session = await getSession();
  const signedIn = Boolean(session);
  const heroHorizontal = sampleFront("cobalt-crest", { showQr: true });
  const heroVertical = sampleFront("royal-crest-portrait", { showQr: true });
  const admit = sampleAdmit("formal-blue");

  const horizontalIds = ["modern-blue", "obsidian-edge", "green-education", "ruby-edge"];
  const verticalIds = ["royal-crest-portrait", "emerald-vertical", "navy-gold-vertical", "slate-vertical"];

  const mapTemplates = (ids: string[]) =>
    ids.map((id) => {
      const tpl = ID_CARD_TEMPLATES.find((t) => t.id === id);
      return {
        id,
        name: tpl?.name ?? id,
        category: tpl?.category ?? "Modern",
        orientation: tpl?.orientation ?? "landscape",
        side: sampleFront(id, { showQr: true }),
      };
    });

  const horizontalGallery = mapTemplates(horizontalIds);
  const verticalGallery = mapTemplates(verticalIds);

  return (
    <div className="bg-white text-slate-900">
      <SiteHeader signedIn={signedIn} />

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#060B18] text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "radial-gradient(circle at 15% 20%, rgba(59, 118, 246, 0.5), transparent 42%), radial-gradient(circle at 85% 25%, rgba(16, 185, 129, 0.25), transparent 38%), radial-gradient(circle at 50% 90%, rgba(139, 92, 246, 0.22), transparent 45%)",
          }}
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
          aria-hidden
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.02fr_0.98fr] lg:px-8 lg:py-22">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-[12px] font-medium text-sky-200 backdrop-blur">
              <BadgeCheck size={14} className="text-emerald-400" />
              Built for Schools, Colleges &amp; Coaching Institutes
            </div>

            <h1 className="mt-6 text-4xl font-bold leading-[1.07] tracking-tight text-white sm:text-5xl lg:text-[54px]">
              School ID Cards.
              <br />
              <span className="bg-gradient-to-r from-sky-300 via-royal-300 to-emerald-300 bg-clip-text text-transparent">
                Print-Ready in Seconds.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-[15.5px] leading-relaxed text-slate-300">
              Design vertical and horizontal student ID cards, manage class records, and export{" "}
              <strong className="font-semibold text-white">exact CR80 card-size PDFs (85.60 × 53.98 mm)</strong> ready
              for PVC card printers — plus A5 examination admit cards.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <LinkButton href={signedIn ? "/dashboard" : "/register"} size="lg" className="shadow-lg shadow-royal-900/50">
                {signedIn ? "Open dashboard" : "Start free for your school"} <ArrowRight size={16} />
              </LinkButton>
              <Link
                href="/templates"
                className="inline-flex h-11 items-center gap-2 rounded-lg border border-white/20 bg-white/5 px-5 text-sm font-medium text-white backdrop-blur transition hover:bg-white/10"
              >
                Browse {ID_CARD_TEMPLATES.length + ADMIT_CARD_TEMPLATES.length} templates
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-2.5 text-[12.5px] text-slate-300 sm:flex sm:flex-wrap">
              {[
                "Exact card-size PDF (CR80)",
                "Vertical & horizontal cards",
                "Excel / CSV bulk import",
                "1-click template switching",
              ].map((item) => (
                <span key={item} className="inline-flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="shrink-0 text-emerald-400" /> {item}
                </span>
              ))}
            </div>
          </div>

          {/* Studio card showcase: Vertical + Horizontal side-by-side */}
          <div className="relative">
            <div className="rounded-2xl border border-white/15 bg-white/[0.06] p-4 shadow-2xl backdrop-blur-md sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-slate-300">
                <span className="inline-flex items-center gap-1.5 font-medium text-white">
                  <Layers size={14} className="text-sky-300" /> Vertical &amp; Horizontal CR80 Studio
                </span>
                <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                  PVC Card-Size Ready
                </span>
              </div>
              <div className="flex flex-col items-center justify-center gap-5 sm:flex-row sm:items-end">
                <div className="origin-center scale-90 transition hover:-translate-y-1 sm:scale-100">
                  <CardSidePreview side={heroVertical} scale={0.95} />
                  <p className="mt-2 text-center text-[11px] text-slate-400">Vertical · 53.98 × 85.60 mm</p>
                </div>
                <div className="origin-center scale-90 transition hover:-translate-y-1 sm:scale-100">
                  <CardSidePreview side={heroHorizontal} scale={0.98} />
                  <p className="mt-2 text-center text-[11px] text-slate-400">Horizontal · 85.60 × 53.98 mm</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Capability strip */}
      <section className="relative z-10 mx-auto -mt-6 max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-4 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xl shadow-slate-900/5 md:grid-cols-4 md:gap-6">
          {[
            { value: `${ID_CARD_TEMPLATES.length}`, label: "Vertical & Horizontal ID cards" },
            { value: `${ADMIT_CARD_TEMPLATES.length}`, label: "Admit card designs" },
            { value: "CR80 Exact", label: "85.60 × 53.98 mm PVC page" },
            { value: "1-Click", label: "Instant template & PDF export" },
          ].map((item) => (
            <div key={item.label} className="border-slate-100 md:border-r md:last:border-r-0 md:pr-4">
              <p className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">{item.value}</p>
              <p className="mt-0.5 text-[12.5px] text-slate-500">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Bento Feature Grid */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-22">
        <div className="max-w-2xl">
          <Badge tone="blue">Why schools switch to SmartID</Badge>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Built for real school printing, not generic templates
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
            Everything from bulk student Excel import to exact PVC card-size PDFs in one clean workspace.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {/* Featured Bento Card 1 */}
          <div className="rounded-2xl border border-royal-200/80 bg-gradient-to-br from-royal-50/90 via-white to-white p-6 shadow-sm lg:col-span-2">
            <div className="grid items-center gap-6 sm:grid-cols-[1.2fr_0.8fr]">
              <div>
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-royal-700 text-white shadow-sm">
                  <CreditCard size={20} />
                </span>
                <h3 className="mt-4 text-lg font-bold text-slate-900">Exact Card-Size PDF (PVC Printer Ready)</h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-slate-600">
                  No more cutting or cropping A4 sheets. By default, every PDF page matches the exact physical CR80 card
                  dimensions (<strong>85.60 × 53.98 mm</strong> or vertical <strong>53.98 × 85.60 mm</strong>) — ready
                  for Evolis, Zebra, Fargo, and print-shop machines.
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between text-[11px] font-medium text-slate-500">
                  <span>PDF Page Size</span>
                  <span className="rounded bg-emerald-50 px-2 py-0.5 text-emerald-700">1:1 CR80</span>
                </div>
                <div className="mt-3 flex items-center justify-center rounded-lg border border-dashed border-royal-300 bg-royal-50/40 p-4">
                  <div className="h-16 w-26 rounded border border-royal-600 bg-white p-2 shadow-sm">
                    <div className="h-2.5 w-full rounded-sm bg-royal-700" />
                    <div className="mt-1.5 flex gap-1.5">
                      <div className="h-7 w-5 rounded-sm bg-slate-200" />
                      <div className="flex-1 space-y-1">
                        <div className="h-1.5 w-full rounded bg-slate-300" />
                        <div className="h-1 w-3/4 rounded bg-slate-200" />
                        <div className="h-1 w-1/2 rounded bg-slate-200" />
                      </div>
                    </div>
                  </div>
                </div>
                <p className="mt-2.5 text-center text-[11px] text-slate-500">85.60 × 53.98 mm exact page</p>
              </div>
            </div>
          </div>

          {/* Bento Card 2 */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Users size={20} />
            </span>
            <h3 className="mt-4 text-[16px] font-semibold text-slate-900">Excel &amp; CSV Bulk Import</h3>
            <p className="mt-2 text-[13.5px] leading-relaxed text-slate-600">
              Upload your entire school spreadsheet, map columns automatically, catch duplicates, and import hundreds of
              students in seconds.
            </p>
          </div>

          {/* Bento Card 3 */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <Wand2 size={20} />
            </span>
            <h3 className="mt-4 text-[16px] font-semibold text-slate-900">Drag &amp; Drop Custom Designer</h3>
            <p className="mt-2 text-[13.5px] leading-relaxed text-slate-600">
              Build your own vertical or horizontal layout from scratch — drag text, student fields, photos, logos, and
              QR codes anywhere.
            </p>
          </div>

          {/* Bento Card 4 */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-purple-700">
              <QrCode size={20} />
            </span>
            <h3 className="mt-4 text-[16px] font-semibold text-slate-900">QR Verification on Front &amp; Back</h3>
            <p className="mt-2 text-[13.5px] leading-relaxed text-slate-600">
              Toggle scannable student QR codes on the front or back of any ID card for gate attendance and library
              checkouts.
            </p>
          </div>

          {/* Bento Card 5 */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
              <LayoutTemplate size={20} />
            </span>
            <h3 className="mt-4 text-[16px] font-semibold text-slate-900">1-Click Template Switching</h3>
            <p className="mt-2 text-[13.5px] leading-relaxed text-slate-600">
              Switch between {ID_CARD_TEMPLATES.length} ID designs in one click, customise school colours, and keep
              every PDF saved in history.
            </p>
          </div>
        </div>
      </section>

      {/* Template preview: Horizontal + Vertical */}
      <section className="border-y border-slate-100 bg-slate-50/80">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <Badge tone="blue">Template library</Badge>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Vertical &amp; Horizontal School ID Cards
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
                Choose a horizontal or vertical style in one click — customise colours, fonts, fields, and QR codes.
              </p>
            </div>
            <LinkButton href="/templates" variant="secondary">
              View all {ID_CARD_TEMPLATES.length + ADMIT_CARD_TEMPLATES.length} designs <ArrowRight size={14} />
            </LinkButton>
          </div>

          {/* Horizontal row */}
          <div className="mt-10">
            <p className="mb-4 text-[12px] font-semibold uppercase tracking-wider text-slate-500">
              Horizontal (Landscape · 85.60 × 53.98 mm)
            </p>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {horizontalGallery.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col items-center rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <CardSidePreview side={item.side} scale={0.86} />
                  <div className="mt-4 flex w-full items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-slate-900">{item.name}</p>
                      <p className="text-[11px] uppercase tracking-wide text-slate-400">{item.category}</p>
                    </div>
                    <Link
                      href={signedIn ? `/dashboard/id-cards?template=${item.id}` : `/register?template=${item.id}`}
                      className="shrink-0 rounded-lg bg-royal-50 px-2.5 py-1.5 text-[11.5px] font-semibold text-royal-700 transition hover:bg-royal-700 hover:text-white"
                    >
                      Use
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Vertical row */}
          <div className="mt-12">
            <p className="mb-4 text-[12px] font-semibold uppercase tracking-wider text-slate-500">
              Vertical (Portrait · 53.98 × 85.60 mm)
            </p>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {verticalGallery.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col items-center rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <CardSidePreview side={item.side} scale={0.88} />
                  <div className="mt-4 flex w-full items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-slate-900">{item.name}</p>
                      <p className="text-[11px] uppercase tracking-wide text-slate-400">Portrait</p>
                    </div>
                    <Link
                      href={signedIn ? `/dashboard/id-cards?template=${item.id}` : `/register?template=${item.id}`}
                      className="shrink-0 rounded-lg bg-royal-50 px-2.5 py-1.5 text-[11.5px] font-semibold text-royal-700 transition hover:bg-royal-700 hover:text-white"
                    >
                      Use
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Workflow steps + Admit cards */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <Badge tone="amber">Examinations &amp; Workflow</Badge>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              From student list to printed cards &amp; admit cards in 3 steps
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
              Create examinations with subject timetables and generate A5 admit cards for an entire class in one click.
            </p>
            <div className="mt-8 space-y-5">
              {STEPS.map((step, index) => {
                const Icon = step.icon;
                return (
                  <div key={step.title} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <span className="grid h-10 w-10 place-items-center rounded-xl bg-royal-50 text-royal-700">
                        <Icon size={18} />
                      </span>
                      {index < STEPS.length - 1 ? <span className="mt-1 h-full w-px flex-1 bg-slate-200" /> : null}
                    </div>
                    <div className="pb-4">
                      <p className="text-[14.5px] font-semibold text-slate-900">{step.title}</p>
                      <p className="mt-1 text-[13.5px] leading-relaxed text-slate-600">{step.body}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="flex justify-center">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-md shadow-slate-900/5">
              <CardSidePreview side={admit} scale={0.76} />
            </div>
          </div>
        </div>
      </section>

      {/* Security */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-20">
        <div className="overflow-hidden rounded-2xl bg-slate-950 text-white shadow-xl">
          <div className="grid gap-10 p-8 lg:grid-cols-[1.1fr_1fr] lg:p-12">
            <div>
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-royal-600 text-white">
                <ShieldCheck size={20} />
              </span>
              <h2 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Student data deserves real access control
              </h2>
              <p className="mt-3 text-[14.5px] leading-relaxed text-slate-300">
                Photographs and personal details are sensitive. SmartID School enforces authorisation on the server for
                every request and keeps documents in private storage.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <LinkButton href="/register">Create school account</LinkButton>
                <Link
                  href="/features"
                  className="inline-flex h-10 items-center rounded-lg border border-white/20 px-4 text-sm font-medium text-white transition hover:bg-white/10"
                >
                  Read about security
                </Link>
              </div>
            </div>
            <div className="space-y-4">
              {[
                { icon: Fingerprint, title: "School-level isolation", body: "Requests are scoped to the signed-in school's identifier; record ids alone never grant access." },
                { icon: Lock, title: "Private storage + signed links", body: "Logos, photographs and PDFs are stored privately and served through short-lived signatures." },
                { icon: FileDown, title: "Protected administrator routes", body: "Administrator privileges live on the server session, never in the interface." },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex gap-3 rounded-xl border border-white/10 bg-white/5 p-4">
                    <Icon size={18} className="mt-0.5 shrink-0 text-royal-300" />
                    <div>
                      <p className="text-[13.5px] font-semibold text-white">{item.title}</p>
                      <p className="mt-0.5 text-[12.5px] leading-relaxed text-slate-300">{item.body}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-slate-100 bg-slate-50/70">
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="text-center">
            <Badge tone="blue">Questions</Badge>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Frequently asked</h2>
          </div>
          <div className="mt-8 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white shadow-sm">
            {FAQS.map((faq) => (
              <details key={faq.q} className="group px-5 py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[14px] font-medium text-slate-900">
                  {faq.q}
                  <span className="text-slate-400 transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-2 text-[13px] leading-relaxed text-slate-600">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-royal-800 via-royal-700 to-royal-900">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-14 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white">Ready to print your first set of cards?</h2>
            <p className="mt-2 max-w-xl text-[14.5px] text-royal-100">
              Create your school account, add students and generate exact card-size PDFs today.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <LinkButton href="/register" variant="secondary" size="lg">Create school account</LinkButton>
            <Link href="/login" className="inline-flex h-11 items-center rounded-lg border border-white/25 px-5 text-sm font-medium text-white transition hover:bg-white/10">
              Sign in
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
