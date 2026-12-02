import { BookOpen, Building2, HeartHandshake, ShieldCheck } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Badge, LinkButton } from "@/components/ui";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "About" };

export default async function AboutPage() {
  const session = await getSession();
  return (
    <div className="bg-white">
      <SiteHeader signedIn={Boolean(session)} />
      <section className="border-b border-slate-100 bg-gradient-to-b from-royal-50/70 to-white">
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:py-20">
          <Badge tone="blue" className="mb-4">About SmartID School</Badge>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            Built for the reality of a school office
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-slate-600">
            Identity cards are a small part of a school&apos;s day, but they are shared with every student, printed in
            batches, reprinted after losses, and reissued every academic session. In most schools that work still
            happens through spreadsheets, image editors and a folder of final files.
          </p>
          <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
            SmartID School exists to make that process structured. Student data lives in one place, designs are
            reusable, and every generated document stays available to the school that created it — with strict
            separation between schools on the platform.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-5xl space-y-12 px-4 py-16 sm:px-6">
        <section className="grid gap-5 sm:grid-cols-2">
          {[
            {
              icon: Building2,
              title: "Designed for multiple schools",
              body: "Each school registers independently and receives a private workspace. Student records, designs and documents never mix between accounts.",
            },
            {
              icon: ShieldCheck,
              title: "Security treated as a feature",
              body: "Authorisation is enforced server-side on every request. Sensitive student data is never trusted to client-side role checks.",
            },
            {
              icon: BookOpen,
              title: "Print-accurate output",
              body: "Cards are generated as vector PDFs at true physical dimensions, with layouts for one to eight cards per A4 sheet.",
            },
            {
              icon: HeartHandshake,
              title: "Honest product communication",
              body: "We publish what the platform actually does. No invented customer counts, testimonials or partnership claims.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="card-base p-6">
                <Icon size={19} className="text-royal-700" />
                <h2 className="mt-3 text-[15px] font-semibold text-slate-900">{item.title}</h2>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">{item.body}</p>
              </div>
            );
          })}
        </section>

        <section className="card-base p-8">
          <h2 className="text-lg font-semibold text-slate-900">What the platform does today</h2>
          <ul className="mt-4 grid gap-2 text-[13.5px] text-slate-600 sm:grid-cols-2">
            {[
              "School registration, sign-in and password reset",
              "School profile with logo upload",
              "Student records with photograph cropping",
              "Excel/CSV bulk import with validation",
              "20 ID card templates with front and back",
              "Custom card designer with data binding",
              "Examination management with subject schedules",
              "Bulk and class-wise admit card generation",
              "Vector PDF export with print layouts",
              "Document history with re-download",
              "Platform administrator review of schools and documents",
              "Activity logging across the platform",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-royal-600" />
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl bg-slate-900 p-8 text-center">
          <h2 className="text-xl font-semibold text-white">Start with your own school</h2>
          <p className="mx-auto mt-2 max-w-lg text-[13.5px] text-slate-300">
            Create an account, add a few students and generate a card to see the full workflow.
          </p>
          <div className="mt-5 flex justify-center gap-2">
            <LinkButton href="/register">Create school account</LinkButton>
            <LinkButton href="/contact" variant="secondary">Ask a question</LinkButton>
          </div>
        </section>
      </div>
      <SiteFooter />
    </div>
  );
}
