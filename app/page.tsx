import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  FileDown,
  Fingerprint,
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
import { ID_CARD_TEMPLATES } from "@/lib/templates/id-cards";

export const dynamic = "force-dynamic";

const FEATURES = [
  {
    icon: Users,
    title: "Student records that stay organised",
    body: "Add students one by one or import a whole class from Excel or CSV. Search by name, roll number, class or section in seconds.",
  },
  {
    icon: LayoutTemplate,
    title: "20 professional card designs",
    body: "Landscape and portrait layouts, each with its own typography and colour system — plus six examination admit card designs.",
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
    title: "QR codes on cards",
    body: "Optionally embed a scannable student reference on the card for gate verification and library checkouts.",
  },
  {
    icon: Lock,
    title: "Private by design",
    body: "Every record is scoped to your school on the server. Documents live in private storage behind short-lived links.",
  },
];

const STEPS = [
  {
    icon: Upload,
    title: "Import your students",
    body: "Upload a spreadsheet or add students manually. Photos can be cropped and positioned before saving.",
  },
  {
    icon: Sparkles,
    title: "Choose and customise",
    body: "Pick a template, toggle which fields appear, change colours and fonts, then preview the exact card.",
  },
  {
    icon: Printer,
    title: "Generate and print",
    body: "Download a print-ready PDF with front and back sheets aligned for duplex printing.",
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
  const front = sampleFront("modern-blue", { showQr: true });
  const back = sampleBack("modern-blue");
  const admit = sampleAdmit("formal-blue");
  const gallery = ["green-education", "premium-navy", "minimal-white", "maroon-heritage"].map((id) => ({
    id,
    name: ID_CARD_TEMPLATES.find((t) => t.id === id)?.name ?? id,
    side: sampleFront(id),
  }));

  return (
    <div className="bg-white">
      <SiteHeader signedIn={Boolean(session)} />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-slate-100 bg-gradient-to-b from-royal-50/60 to-white">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <div>
            <Badge tone="blue" className="mb-5 px-3 py-1">
              <BadgeCheck size={13} /> Built for schools, colleges and coaching institutes
            </Badge>
            <h1 className="text-[34px] font-semibold leading-[1.1] tracking-tight text-slate-900 sm:text-5xl">
              Every student.
              <br />
              <span className="text-royal-700">One smart identity.</span>
            </h1>
            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-slate-600">
              SmartID School replaces spreadsheets and template files with one secure workspace for student records,
              ID cards and examination admit cards — designed, previewed and exported as print-ready PDFs in minutes.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <LinkButton href="/register" size="lg">
                Create school account <ArrowRight size={16} />
              </LinkButton>
              <LinkButton href="/templates" variant="secondary" size="lg">
                Explore templates
              </LinkButton>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[12.5px] text-slate-500">
              {["Exact CR80 card size", "Bulk PDF export", "Private document storage", "No card details leave your school"].map((item) => (
                <span key={item} className="inline-flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-royal-600" /> {item}
                </span>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-tr from-royal-100/70 via-white to-transparent blur-2xl" aria-hidden />
            <div className="relative flex flex-col items-center gap-6">
              <div className="rotate-[-2deg]">
                <CardSidePreview side={front} scale={1.25} />
              </div>
              <div className="translate-x-6 rotate-[1.5deg]">
                <CardSidePreview side={back} scale={1.25} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Capability strip */}
      <section className="border-b border-slate-100 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 sm:px-6 md:grid-cols-4 lg:px-8">
          {[
            { value: "20", label: "ID card designs" },
            { value: "6", label: "Admit card designs" },
            { value: "85.60 × 53.98 mm", label: "Exact CR80 geometry" },
            { value: "4 / 6 / 8", label: "Cards per A4 sheet" },
          ].map((item) => (
            <div key={item.label}>
              <p className="text-lg font-semibold tracking-tight text-slate-900">{item.value}</p>
              <p className="mt-0.5 text-[12.5px] text-slate-500">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-royal-600">Platform</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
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
              <div key={feature.title} className="card-base p-6">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-royal-50 text-royal-700">
                  <Icon size={19} />
                </span>
                <h3 className="mt-4 text-[15px] font-semibold text-slate-900">{feature.title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">{feature.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Template preview */}
      <section className="border-y border-slate-100 bg-slate-50/70">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-royal-600">Template library</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                Designs that already look like your school
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
                Modern, premium, classic and creative families — each with a front and back layout, and every field
                can be switched on or off.
              </p>
            </div>
            <LinkButton href="/templates" variant="secondary">View all 26 designs</LinkButton>
          </div>
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {gallery.map((item) => (
              <div key={item.id} className="flex flex-col items-center gap-3">
                <CardSidePreview side={item.side} scale={0.95} />
                <p className="text-[12.5px] font-medium text-slate-600">{item.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bulk generation */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-royal-600">Bulk generation</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              A whole class of cards, one PDF
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
              Select students by class, section or individually. SmartID Schools binds each design to the right
              student — name, class, roll number, photograph and every enabled field update automatically.
            </p>
            <div className="mt-8 space-y-5">
              {STEPS.map((step, index) => {
                const Icon = step.icon;
                return (
                  <div key={step.title} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-royal-50 text-royal-700">
                        <Icon size={17} />
                      </span>
                      {index < STEPS.length - 1 ? <span className="mt-1 h-full w-px flex-1 bg-slate-200" /> : null}
                    </div>
                    <div className="pb-4">
                      <p className="text-[14px] font-semibold text-slate-900">{step.title}</p>
                      <p className="mt-1 text-[13px] leading-relaxed text-slate-600">{step.body}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="card-base overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
              <p className="text-[13px] font-semibold text-slate-800">Print layout preview</p>
              <Badge tone="blue">A4 · 8 cards</Badge>
            </div>
            <div className="bg-slate-50 p-6">
              <div className="mx-auto grid max-w-md grid-cols-2 gap-3 rounded-lg border border-dashed border-slate-300 bg-white p-4">
                {Array.from({ length: 8 }).map((_, index) => (
                  <div key={index} className="overflow-hidden rounded-sm border border-slate-200">
                    <div className="h-2 bg-royal-700" />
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
              <p className="mt-4 text-center text-[11.5px] text-slate-500">
                Front and back sheets are ordered for long-edge duplex printing.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Admit cards */}
      <section className="border-y border-slate-100 bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-20">
          <div className="order-2 lg:order-1">
            <div className="mx-auto w-fit">
              <CardSidePreview side={admit} scale={0.78} />
            </div>
          </div>
          <div className="order-1 lg:order-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-royal-600">Examinations</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Admit cards with the full examination schedule
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
              Create an examination, add subjects with dates and timings, then generate individual or class-wise admit
              cards. Instructions, centre details and signature lines are built in.
            </p>
            <ul className="mt-6 space-y-3">
              {[
                "Individual, bulk or class-wise generation",
                "Six formal admit card designs",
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
        <div className="card-base overflow-hidden">
          <div className="grid gap-10 p-8 lg:grid-cols-[1.1fr_1fr] lg:p-12">
            <div>
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-slate-900 text-white">
                <ShieldCheck size={19} />
              </span>
              <h2 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900">
                Student data deserves real access control
              </h2>
              <p className="mt-3 text-[14px] leading-relaxed text-slate-600">
                Photographs and personal details are sensitive. SmartID School enforces authorisation on the server for
                every request — not in the browser — and keeps documents in private object storage.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <LinkButton href="/register">Create school account</LinkButton>
                <LinkButton href="/features" variant="secondary">Read about security</LinkButton>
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
                  <div key={item.title} className="flex gap-3 rounded-lg border border-slate-100 bg-slate-50/60 p-4">
                    <Icon size={17} className="mt-0.5 shrink-0 text-royal-700" />
                    <div>
                      <p className="text-[13.5px] font-semibold text-slate-900">{item.title}</p>
                      <p className="mt-0.5 text-[12.5px] leading-relaxed text-slate-600">{item.body}</p>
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
            <p className="text-[11px] font-semibold uppercase tracking-wider text-royal-600">Plans</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">Prepared for how schools grow</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
              The plan structure is in place and pricing will be published before billing is enabled. Every school
              account created today gets full access to the generator, designer and document history.
            </p>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              { name: "Single school", body: "One campus with student records, ID cards and admit cards.", points: ["Unlimited students", "20 ID card designs", "Custom designer", "PDF history"] },
              { name: "School group", body: "For trusts and groups managing several campuses.", points: ["Multiple school accounts", "Shared platform administration", "Per-school document history", "Priority support"] },
              { name: "Institution", body: "Colleges, coaching institutes and large campuses.", points: ["Bulk imports at scale", "Custom card dimensions", "Onboarding assistance", "Custom retention controls"] },
            ].map((plan) => (
              <div key={plan.name} className="card-base flex flex-col p-6">
                <h3 className="text-[15px] font-semibold text-slate-900">{plan.name}</h3>
                <p className="mt-1 text-[13px] text-slate-600">{plan.body}</p>
                <p className="mt-4 text-sm font-medium text-royal-700">Pricing on request</p>
                <ul className="mt-4 flex-1 space-y-2">
                  {plan.points.map((point) => (
                    <li key={point} className="flex items-center gap-2 text-[12.5px] text-slate-600">
                      <CheckCircle2 size={14} className="text-royal-600" /> {point}
                    </li>
                  ))}
                </ul>
                <LinkButton href="/contact" variant="secondary" size="sm" className="mt-5">Talk to us</LinkButton>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="text-center">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-royal-600">Questions</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">Frequently asked</h2>
        </div>
        <div className="mt-8 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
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
      <section className="bg-royal-800">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-14 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-white">Ready to print your first set of cards?</h2>
            <p className="mt-2 max-w-xl text-[14px] text-royal-100">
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
