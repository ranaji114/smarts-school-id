import {
  CheckCircle2,
  Database,
  FileDown,
  IdCard,
  Layers,
  Lock,
  PenTool,
  ShieldCheck,
  Smartphone,
  Upload,
  Users,
  Wand2,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Badge, LinkButton } from "@/components/ui";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Features" };

const GROUPS = [
  {
    title: "Student records",
    icon: Users,
    items: [
      { title: "Complete student profiles", body: "Name, parents, admission and roll numbers, class, section, date of birth, gender, blood group, contacts, address and photograph." },
      { title: "Search, filter and bulk select", body: "Find students by name, admission number or roll number, filter by class and section, then select a whole group for generation." },
      { title: "Excel and CSV import", body: "Upload a spreadsheet, map columns, review validation results and import only the clean rows. Sample template included." },
      { title: "Photograph cropping", body: "Upload JPG, PNG or WEBP photos and crop, zoom and reposition them before saving." },
    ],
  },
  {
    title: "Card design",
    icon: PenTool,
    items: [
      { title: "20 ID card templates", body: "Landscape and portrait designs across modern, premium, classic, education and creative families — each with a back side." },
      { title: "Field-level control", body: "Toggle each data field on or off, change colours, fonts and orientation, and add a signature line, QR code and custom text." },
      { title: "Custom designer", body: "Build a card from a blank canvas: text, shapes, images, your school logo, the student photograph and bound data fields." },
      { title: "Live preview", body: "Previews use real millimetre geometry, so the design on screen matches the PDF exactly." },
    ],
  },
  {
    title: "PDF and printing",
    icon: FileDown,
    items: [
      { title: "Exact physical dimensions", body: "Cards are laid out at CR80 85.60 × 53.98 mm (portrait 53.98 × 85.60 mm) with no scaling." },
      { title: "Flexible sheet layouts", body: "One card per page, 4, 6 or 8 per A4 sheet, or a card-sized page. Multi-card grids are centred at true size." },
      { title: "Double-sided ready", body: "Front and back sheets are mirrored per row so long-edge duplex printing lines up correctly." },
      { title: "Admit card output", body: "A5 admit cards with the examination schedule, centre, instructions and signature blocks." },
    ],
  },
  {
    title: "Security and access",
    icon: ShieldCheck,
    items: [
      { title: "Server-side authorisation", body: "Every read and write is scoped to the signed-in school's identifier. Client-supplied record ids are never trusted." },
      { title: "Private document storage", body: "PDFs, logos and photographs are stored in private object storage. Files are served through short-lived signatures." },
      { title: "Protected admin routes", body: "The platform administrator role is stored on the server session and verified on every admin request." },
      { title: "Activity logging", body: "Registrations, imports, generations, deletions and administrator actions are recorded for review." },
    ],
  },
];

export default async function FeaturesPage() {
  const session = await getSession();
  return (
    <div className="bg-white">
      <SiteHeader signedIn={Boolean(session)} />
      <section className="border-b border-slate-100 bg-gradient-to-b from-royal-50/70 to-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <Badge tone="blue" className="mb-4">Features</Badge>
          <h1 className="max-w-3xl text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            A complete identity workflow for your school office
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-slate-600">
            SmartID School is built around the tasks that actually take time: collecting student data, keeping card
            designs consistent, and producing print-ready sheets without manual file editing.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <LinkButton href="/register">Create school account</LinkButton>
            <LinkButton href="/templates" variant="secondary">Browse templates</LinkButton>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-16 px-4 py-16 sm:px-6 lg:px-8">
        {GROUPS.map((group) => {
          const Icon = group.icon;
          return (
            <section key={group.title}>
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-royal-50 text-royal-700">
                  <Icon size={19} />
                </span>
                <h2 className="text-xl font-semibold tracking-tight text-slate-900">{group.title}</h2>
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {group.items.map((item) => (
                  <div key={item.title} className="card-base p-5">
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-royal-600" />
                      <div>
                        <h3 className="text-[14px] font-semibold text-slate-900">{item.title}</h3>
                        <p className="mt-1 text-[13px] leading-relaxed text-slate-600">{item.body}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}

        <section className="card-base p-8">
          <h2 className="text-xl font-semibold tracking-tight text-slate-900">Technical foundation</h2>
          <p className="mt-2 max-w-3xl text-[13.5px] leading-relaxed text-slate-600">
            SmartID School runs on Next.js with a relational database, private object storage and server-rendered
            authorisation. PDF documents are generated on the server with real vector geometry, so fonts and card
            dimensions are reliable at print time.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Layers, label: "Next.js + TypeScript", body: "App Router, server components, route handlers" },
              { icon: Database, label: "Relational database", body: "Indexed tables with per-school scoping" },
              { icon: Lock, label: "Private storage", body: "Object storage with signed file access" },
              { icon: Smartphone, label: "Responsive", body: "Designed for desktop, tablet and phone" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="rounded-lg border border-slate-100 bg-slate-50/60 p-4">
                  <Icon size={17} className="text-royal-700" />
                  <p className="mt-2 text-[13px] font-semibold text-slate-900">{item.label}</p>
                  <p className="mt-0.5 text-[12px] text-slate-600">{item.body}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-xl bg-royal-800 p-8 sm:flex sm:items-center sm:justify-between sm:gap-8">
          <div>
            <h2 className="text-xl font-semibold text-white">See it with your own students</h2>
            <p className="mt-1.5 max-w-xl text-[13.5px] text-royal-100">
              Create an account, import a class and generate a PDF. Your data stays in your school account.
            </p>
          </div>
          <div className="mt-5 flex gap-2 sm:mt-0">
            <LinkButton href="/register" variant="secondary">Get started</LinkButton>
          </div>
        </section>
      </div>
      <SiteFooter />
    </div>
  );
}
