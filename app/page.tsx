import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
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
import { sampleAdmit, sampleBack, sampleFront } from "@/lib/preview";
import { getSession } from "@/lib/auth";
import { ADMIT_CARD_TEMPLATES, ID_CARD_TEMPLATES } from "@/lib/templates/id-cards";

export const dynamic = "force-dynamic";

const FEATURES = [
  {
    icon: Users,
    title: "Student records that stay organised",
    body: "Add students one by one or import a whole class from Excel or CSV. Search by name, roll number, class or section in seconds.",
  },
  {
    icon: LayoutTemplate,
    title: `${ID_CARD_TEMPLATES.length} professional card designs`,
    body: `Landscape and portrait layouts across modern, classic, executive and heritage styles — plus ${ADMIT_CARD_TEMPLATES.length} examination admit card designs.`,
  },
  {
    icon: Wand2,
    title: "A designer, not just templates",
    body: "Start from a blank card and drag text, shapes, logos and student photo placeholders. Bind fields to real student data.",
  },
  {
    icon: FileDown,
    title: "Print-ready PDF in one click",
    body: "Export single cards, 4, 6 or 8 per A4 sheet, or a card-sized page — always at exact CR80 85.60 × 53.98 mm.",
  },
  {
    icon: QrCode,
    title: "QR codes on front & back",
    body: "Embed a scannable student reference directly on the front or back of any card for gate verification and library checkouts.",
  },
  {
    icon: Lock,
    title: "Private by design",
    body: "Every record is scoped to your school on the server. Documents live in private storage behind short-lived signed links.",
  },
];

const STEPS = [
  {
    icon: Upload,
    title: "Import your students",
    body: "Upload an Excel/CSV spreadsheet or add students manually. Photos can be cropped and positioned before saving.",
  },
  {
    icon: Sparkles,
    title: "Choose in one click & customise",
    body: "Pick from 42 built-in designs or your own custom layout, toggle fields, change colours and preview the exact card.",
  },
  {
    icon: Printer,
    title: "Generate and print",
    body: "Download a print-ready vector PDF with front and back sheets mirrored and aligned for duplex printing.",
  },
];

const FAQS = [
  {
    q: "Is each school's data separated from other schools?",
    a: "Yes. Every student, template and document record carries the school's identifier, and every server query is scoped to the signed-in school. Changing a URL or record id does not grant access to another school's data.",
  },
  {
    q: "Can I print several ID cards per sheet?",
    a: "Yes. ID cards can be exported one per page, four, six or eight per A4 sheet, or as a single card-sized page for professional print shops. Cards always keep their exact physical size.",
  },
  {
    q: "Do the generated cards match real card dimensions?",
    a: "Cards use the standard CR80 size of 85.60 mm × 53.98 mm (and the portrait equivalent), and the PDF is generated with real millimetre geometry — not a screenshot.",
  },
  {
    q: "What happens to documents after generation?",
    a: "Every PDF is stored in private storage and appears in your document history for re-download. Platform administrators can review generated documents for support purposes, but other schools never can.",
  },
  {
    q: "Can we bring our own design?",
    a: "Yes. The custom designer lets you start from a blank card and place text, shapes, your logo, the student photograph and any student field, then save it as a reusable template.",
  },
];

export default async function LandingPage() {
  const session = await getSession();
  const signedIn = Boolean(session);
  const front = sampleFront("cobalt-crest", { showQr: true });
  const back = sampleBack("cobalt-crest");
  const admit = sampleAdmit("formal-blue");
  const galleryIds = ["modern-blue", "obsidian-edge", "green-education", "ruby-edge", "saffron-heritage", "minimal-white"];
  const gallery = galleryIds.map((id) => {
    const tpl = ID_CARD_TEMPLATES.find((t) => t.id === id);
    return {
      id,
      name: tpl?.name ?? id,
      category: tpl?.category ?? "Modern",
      side: sampleFront(id, { showQr: true }),
    };
  });

  return (
    <div className="bg-white text-slate-900">
      <SiteHeader signedIn={signedIn} />

      {/* Hero */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, rgba(59, 118, 246, 0.45), transparent 45%), radial-gradient(circle at 80% 30%, rgba(16, 185, 129, 0.22), transparent 40%)",
          }}
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
          aria-hidden
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-24">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-[12px] font-medium text-royal-200 backdrop-blur">
              <BadgeCheck size={14} className="text-emerald-400" />
              Built for schools, colleges &amp; coaching institutes
            </div>

            <h1 className="mt-6 text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[54px]">
              Every student.
              <br />
              <span className="bg-gradient-to-r from-royal-300 via-sky-300 to-emerald-300 bg-clip-text text-transparent">
                One smart identity.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-[15.5px] leading-relaxed text-slate-300">
              SmartID School replaces messy spreadsheets and design files with one fast workspace for student records,
              ID cards, custom designs, and examination admit cards — exported as exact print-ready PDFs in seconds.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <LinkButton href={signedIn ? "/dashboard" : "/register"} size="lg" className="shadow-lg shadow-royal-900/40">
                {signedIn ? "Open dashboard" : "Create school account"} <ArrowRight size={16} />
              </LinkButton>
              <Link
                href="/templates"
                className="inline-flex h-11 items-center gap-2 rounded-lg border border-white/20 bg-white/5 px-5 text-sm font-medium text-white backdrop-blur transition hover:bg-white/10"
              >
                Explore {ID_CARD_TEMPLATES.length + ADMIT_CARD_TEMPLATES.length} templates
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-2.5 text-[12.5px] text-slate-300 sm:flex sm:flex-wrap">
              {["Exact CR80 card size", "Bulk A4 print sheets", "Live custom designer", "Private school isolation"].map((item) => (
                <span key={item} className="inline-flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="shrink-0 text-emerald-400" /> {item}
                </span>
              ))}
            </div>
          </div>

          {/* Studio card showcase */}
          <div className="relative">
            <div className="rounded-2xl border border-white/15 bg-white/[0.06] p-5 shadow-2xl backdrop-blur-md sm:p-7">
              <div className="mb-4 flex items-center justify-between text-[11.5px] text-slate-300">
                <span className="inline-flex items-center gap-1.5 font-medium text-white">
                  <Layers size={14} className="text-royal-300" /> Live CR80 Vector Preview
                </span>
                <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                  85.60 × 53.98 mm
                </span>
              </div>
              <div className="flex flex-col items-center gap-5">
                <div className="origin-center scale-90 transition hover:-translate-y-0.5 sm:scale-105">
                  <CardSidePreview side={front} scale={1.08} />
                </div>
                <div className="origin-center scale-90 transition hover:-translate-y-0.5 sm:translate-x-4 sm:scale-105">
                  <CardSidePreview side={back} scale={1.08} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Capability strip */}
      <section className="relative z-10 mx-auto -mt-6 max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-4 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-lg shadow-slate-900/5 md:grid-cols-4 md:gap-6">
          {[
            { value: `${ID_CARD_TEMPLATES.length}`, label: "ID card designs" },
            { value: `${ADMIT_CARD_TEMPLATES.length}`, label: "Admit card designs" },
            { value: "85.60 × 53.98 mm", label: "Exact CR80 geometry" },
            { value: "4 / 6 / 8", label: "Cards per A4 sheet" },
          ].map((item) => (
            <div key={item.label} className="border-slate-100 md:border-r md:last:border-r-0 md:pr-4">
              <p className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">{item.value}</p>
              <p className="mt-0.5 text-[12.5px] text-slate-500">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-22">
        <div className="max-w-2xl">
          <Badge tone="blue">Platform</Badge>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Everything a school office needs, in one place
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
            From the first admission number to the final printed sheet, SmartID School keeps the whole process inside a
            single, permission-aware workspace.
          </p>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="group rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-royal-200 hover:shadow-md"
              >
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-royal-50 text-royal-700 transition group-hover:bg-royal-700 group-hover:text-white">
                  <Icon size={20} />
                </span>
                <h3 className="mt-4 text-[15.5px] font-semibold text-slate-900">{feature.title}</h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-600">{feature.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Template preview */}
      <section className="border-y border-slate-100 bg-slate-50/80">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <Badge tone="blue">Template library</Badge>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Pick a design in one click
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
                {ID_CARD_TEMPLATES.length} ID card designs and {ADMIT_CARD_TEMPLATES.length} admit card designs — switch
                colours, fonts, fields, and QR codes instantly.
              </p>
            </div>
            <LinkButton href="/templates" variant="secondary">
              View all {ID_CARD_TEMPLATES.length + ADMIT_CARD_TEMPLATES.length} designs <ArrowRight size={14} />
            </LinkButton>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {gallery.map((item) => (
              <div
                key={item.id}
                className="flex flex-col items-center rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <CardSidePreview side={item.side} scale={0.92} />
                <div className="mt-4 flex w-full items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <div>
                    <p className="text-[13.5px] font-semibold text-slate-900">{item.name}</p>
                    <p className="text-[11px] uppercase tracking-wide text-slate-400">{item.category}</p>
                  </div>
                  <Link
                    href={signedIn ? `/dashboard/id-cards?template=${item.id}` : `/register?template=${item.id}`}
                    className="inline-flex h-8 items-center rounded-lg bg-royal-50 px-3 text-[12px] font-semibold text-royal-700 transition hover:bg-royal-700 hover:text-white"
                  >
                    Use template
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bulk generation */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <Badge tone="blue">Bulk generation</Badge>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              A whole class of cards, one PDF
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
              Select students by class, section or individually. SmartID School binds each design to the right student —
              name, class, roll number, photograph and every enabled field update automatically.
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
          <div className="rounded-2xl border border-slate-200 bg-white shadow-md shadow-slate-900/5 overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
              <p className="text-[13px] font-semibold text-slate-800">Print layout preview</p>
              <Badge tone="blue">A4 · 8 cards</Badge>
            </div>
            <div className="bg-slate-50 p-6">
              <div className="mx-auto grid max-w-md grid-cols-2 gap-3 rounded-xl border border-dashed border-slate-300 bg-white p-4 shadow-inner">
                {Array.from({ length: 8 }).map((_, index) => (
                  <div key={index} className="overflow-hidden rounded border border-slate-200">
                    <div className="h-2.5 bg-royal-700" />
                    <div className="flex gap-1.5 p-1.5">
                      <div className="h-8 w-6 shrink-0 rounded-sm bg-slate-200" />
                      <div className="flex-1 space-y-1 pt-0.5">
                        <div className="h-1.5 w-full rounded bg-slate-300" />
                        <div className="h-1 w-4/5 rounded bg-slate-200" />
                        <div className="h-1 w-3/5 rounded bg-slate-200" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-center text-[12px] text-slate-500">
                Front and back sheets are mirrored for long-edge duplex printing.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Admit cards */}
      <section className="border-y border-slate-100 bg-slate-50/50">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-20">
          <div className="order-2 flex justify-center lg:order-1">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-md shadow-slate-900/5">
              <CardSidePreview side={admit} scale={0.76} />
            </div>
          </div>
          <div className="order-1 lg:order-2">
            <Badge tone="amber">Examinations</Badge>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Admit cards with the full examination schedule
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
              Create an examination, add subjects with dates and timings, then generate individual or class-wise admit
              cards. Instructions, centre details and signature lines are built in.
            </p>
            <ul className="mt-6 space-y-3">
              {[
                "Individual, bulk or class-wise generation",
                `${ADMIT_CARD_TEMPLATES.length} formal & modern admit card designs`,
                "Subject table, centre and general instructions",
                "Principal and class teacher signature blocks",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-[13.5px] text-slate-700">
                  <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-royal-600" />
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-7">
              <LinkButton href="/register" variant="secondary">Set up your first examination</LinkButton>
            </div>
          </div>
        </div>
      </section>

      {/* Security */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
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
                every request — not in the browser — and keeps documents in private storage.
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
                { icon: ShieldCheck, title: "Protected administrator routes", body: "Administrator privileges live on the server session, never in the interface." },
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

      {/* Pricing */}
      <section className="border-y border-slate-100 bg-slate-50/70">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-2xl">
            <Badge tone="blue">Plans</Badge>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Prepared for how schools grow</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
              Every school account created today gets full access to all {ID_CARD_TEMPLATES.length} ID card designs,{" "}
              {ADMIT_CARD_TEMPLATES.length} admit card designs, custom designer, and PDF history.
            </p>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              { name: "Single school", body: "One campus with student records, ID cards and admit cards.", points: ["Unlimited students", `${ID_CARD_TEMPLATES.length} ID card designs`, "Custom designer", "PDF history"] },
              { name: "School group", body: "For trusts and groups managing several campuses.", points: ["Multiple school accounts", "Shared platform administration", "Per-school document history", "Priority support"], featured: true },
              { name: "Institution", body: "Colleges, coaching institutes and large campuses.", points: ["Bulk imports at scale", "Custom card dimensions", "Onboarding assistance", "Custom retention controls"] },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`flex flex-col rounded-2xl border bg-white p-6 shadow-sm ${
                  plan.featured ? "border-royal-500 ring-1 ring-royal-500/30" : "border-slate-200"
                }`}
              >
                <h3 className="text-[15.5px] font-semibold text-slate-900">{plan.name}</h3>
                <p className="mt-1 text-[13px] text-slate-600">{plan.body}</p>
                <p className="mt-4 text-sm font-semibold text-royal-700">Pricing on request</p>
                <ul className="mt-4 flex-1 space-y-2">
                  {plan.points.map((point) => (
                    <li key={point} className="flex items-center gap-2 text-[12.5px] text-slate-600">
                      <CheckCircle2 size={14} className="text-royal-600" /> {point}
                    </li>
                  ))}
                </ul>
                <LinkButton href="/contact" variant={plan.featured ? "primary" : "secondary"} size="sm" className="mt-5">
                  Talk to us
                </LinkButton>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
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
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-royal-800 via-royal-700 to-royal-900">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-14 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white">Ready to print your first set of cards?</h2>
            <p className="mt-2 max-w-xl text-[14.5px] text-royal-100">
              Create your school account, add students and generate a print-ready PDF today. No card design skills
              required.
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
