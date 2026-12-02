import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { TemplateGallery } from "@/components/template-gallery";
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

      <TemplateGallery idCards={idCards} admits={admits} signedIn={Boolean(session)} />
      <SiteFooter />
    </div>
  );
}
