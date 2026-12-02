import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CardSidePreview } from "@/components/card-preview";
import { Badge, LinkButton } from "@/components/ui";
import { ADMIT_CARD_TEMPLATES, ID_CARD_TEMPLATES } from "@/lib/templates/id-cards";
import { getSession } from "@/lib/auth";
import { sampleAdmit, sampleFront } from "@/lib/preview";

export const dynamic = "force-dynamic";
export const metadata = { title: "Template gallery" };

export default async function TemplatesPage() {
  const session = await getSession();
  const idCards = ID_CARD_TEMPLATES.map((template) => ({
    ...template,
    side: sampleFront(template.id),
  }));
  const admits = ADMIT_CARD_TEMPLATES.map((template) => ({
    ...template,
    side: sampleAdmit(template.id),
  }));

  return (
    <div className="bg-slate-50">
      <SiteHeader signedIn={Boolean(session)} />
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <Badge tone="blue" className="mb-4">Template gallery</Badge>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">Card designs, ready to customise</h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-slate-600">
            Every design is fully editable: colours, fonts, field visibility, orientation and QR codes. Sample data is
            shown below — your students and logo appear automatically.
          </p>
          <div className="mt-6 flex gap-3">
            <LinkButton href="/register">Start with a template</LinkButton>
            <LinkButton href="/features" variant="secondary">See what you can change</LinkButton>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-slate-900">ID card designs</h2>
            <p className="mt-1 text-[13px] text-slate-500">{idCards.length} designs · landscape and portrait · front and back</p>
          </div>
        </div>
        <div className="mt-8 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {idCards.map((template) => (
            <div key={template.id} className="flex flex-col items-center">
              <CardSidePreview side={template.side} scale={0.95} />
              <div className="mt-3 text-center">
                <p className="text-[13.5px] font-semibold text-slate-900">{template.name}</p>
                <p className="mt-0.5 text-[11.5px] uppercase tracking-wide text-slate-400">
                  {template.category} · {template.orientation}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16">
          <h2 className="text-xl font-semibold tracking-tight text-slate-900">Examination admit cards</h2>
          <p className="mt-1 text-[13px] text-slate-500">{admits.length} designs · A5 portrait · schedule table included</p>
          <div className="mt-8 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {admits.map((template) => (
              <div key={template.id} className="flex flex-col items-center">
                <CardSidePreview side={template.side} scale={1} />
                <div className="mt-3 text-center">
                  <p className="text-[13.5px] font-semibold text-slate-900">{template.name}</p>
                  <p className="mt-0.5 text-[11.5px] uppercase tracking-wide text-slate-400">{template.category}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
