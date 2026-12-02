import Link from "next/link";
import { requireSchool } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { PageHeader, Badge, LinkButton } from "@/components/ui";
import { CardSidePreview } from "@/components/card-preview";
import { ADMIT_CARD_TEMPLATES, ID_CARD_TEMPLATES } from "@/lib/templates/id-cards";
import { SAMPLE_SCHOOL, SAMPLE_STUDENT, sampleOptions } from "@/lib/preview";
import { layoutAdmitCard, layoutIdCardBack, layoutIdCardFront } from "@/lib/card-layout";

export const dynamic = "force-dynamic";
export const metadata = { title: "Template library" };

export default async function TemplateLibraryPage() {
  const session = await requireSchool();
  const db = await getDb();
  const [idRows, admitRows] = await Promise.all([
    db.prepare("SELECT id, active FROM id_card_templates").all<{ id: string; active: number }>(),
    db.prepare("SELECT id, active FROM admit_card_templates").all<{ id: string; active: number }>(),
  ]);
  const idActive = new Map((idRows.results ?? []).map((row) => [row.id, row.active === 1]));
  const admitActive = new Map((admitRows.results ?? []).map((row) => [row.id, row.active === 1]));

  const options = sampleOptions({ fields: ["father", "class", "roll", "admission", "dob", "blood"] });
  const school = { ...SAMPLE_SCHOOL, name: session.school.name || SAMPLE_SCHOOL.name, session: session.profile?.academic_session ?? "2025-26" };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Template library"
        title="Card designs"
        description={`${ID_CARD_TEMPLATES.length} ID card designs and ${ADMIT_CARD_TEMPLATES.length} admit card designs. Open a design in one click to customise colours, fields and fonts.`}
        action={<LinkButton href="/dashboard/id-cards">Open generator</LinkButton>}
      />

      <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {ID_CARD_TEMPLATES.map((template) => {
          const enabled = idActive.size === 0 ? true : idActive.get(template.id) !== false;
          const front = layoutIdCardFront(template, school, SAMPLE_STUDENT, options);
          const back = layoutIdCardBack(template, school, SAMPLE_STUDENT, options);
          return (
            <div key={template.id} className="card-base overflow-hidden">
              <div className="flex items-center justify-center gap-2 bg-slate-50/80 p-4">
                <CardSidePreview side={front} scale={0.72} />
                <CardSidePreview side={back} scale={0.72} />
              </div>
              <div className="border-t border-slate-100 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[13px] font-semibold text-slate-900">{template.name}</p>
                    <p className="mt-0.5 text-[11px] uppercase tracking-wide text-slate-400">
                      {template.category} · {template.orientation}
                    </p>
                  </div>
                  {enabled ? <Badge tone="green">Active</Badge> : <Badge tone="slate">Disabled</Badge>}
                </div>
                <div className="mt-3 flex gap-2">
                  <Link
                    href={`/dashboard/id-cards?template=${template.id}`}
                    className={`inline-flex h-8 flex-1 items-center justify-center rounded-lg text-[12px] font-medium ${enabled ? "bg-royal-700 text-white hover:bg-royal-800" : "pointer-events-none bg-slate-100 text-slate-400"}`}
                  >
                    Use template
                  </Link>
                  <Link
                    href={`/dashboard/designer?from=${template.id}`}
                    className="inline-flex h-8 items-center justify-center rounded-lg border border-slate-200 px-2.5 text-[12px] font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Duplicate
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div>
        <h2 className="text-lg font-semibold tracking-tight text-slate-900">Examination admit cards</h2>
        <p className="mt-1 text-[13px] text-slate-500">A5 portrait designs with the examination schedule and signature blocks.</p>
        <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {ADMIT_CARD_TEMPLATES.map((template) => {
            const enabled = admitActive.size === 0 ? true : admitActive.get(template.id) !== false;
            const side = layoutAdmitCard(template.palette, template.font, template.variant, school, SAMPLE_STUDENT, {
              examName: "Annual Examination 2026",
              session: session.profile?.academic_session ?? "2025-26",
              centre: session.profile?.address ?? "Main campus",
              instructions: "Carry this admit card to the examination hall.",
              subjects: [
                { subject: "English", exam_date: "02 Mar 2026", start_time: "09:00", end_time: "12:00" },
                { subject: "Mathematics", exam_date: "04 Mar 2026", start_time: "09:00", end_time: "12:00" },
                { subject: "Science", exam_date: "06 Mar 2026", start_time: "09:00", end_time: "12:00" },
              ],
            });
            return (
              <div key={template.id} className="card-base overflow-hidden">
                <div className="flex justify-center bg-slate-50/80 p-4">
                  <CardSidePreview side={side} scale={0.62} />
                </div>
                <div className="flex items-center justify-between border-t border-slate-100 p-4">
                  <div>
                    <p className="text-[13px] font-semibold text-slate-900">{template.name}</p>
                    <p className="mt-0.5 text-[11px] uppercase tracking-wide text-slate-400">{template.category}</p>
                  </div>
                  <Link
                    href={`/dashboard/admit-cards?template=${template.id}`}
                    className={`inline-flex h-8 items-center rounded-lg px-3 text-[12px] font-medium ${enabled ? "bg-royal-700 text-white hover:bg-royal-800" : "pointer-events-none bg-slate-100 text-slate-400"}`}
                  >
                    Use
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
