import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { PageHeader, Badge } from "@/components/ui";
import { AdminTemplateToggle } from "@/components/admin-template-toggle";
import { ID_CARD_TEMPLATES, ADMIT_CARD_TEMPLATES } from "@/lib/templates/id-cards";

export const dynamic = "force-dynamic";
export const metadata = { title: "Template management" };

export default async function AdminTemplatesPage() {
  await requireAdmin();
  const db = await getDb();
  const [idRows, admitRows] = await Promise.all([
    db.prepare("SELECT id, active FROM id_card_templates").all<{ id: string; active: number }>(),
    db.prepare("SELECT id, active FROM admit_card_templates").all<{ id: string; active: number }>(),
  ]);
  const idMap = new Map((idRows.results ?? []).map((row) => [row.id, row.active === 1]));
  const admitMap = new Map((admitRows.results ?? []).map((row) => [row.id, row.active === 1]));

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Template management"
        title="Available templates"
        description="Control which designs schools can use. Disabled templates remain in existing documents but disappear from the generator."
      />

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="card-base overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
            <h2 className="text-[14px] font-semibold text-slate-900">ID card templates</h2>
            <Badge tone="blue">{ID_CARD_TEMPLATES.length}</Badge>
          </div>
          <ul className="divide-y divide-slate-100">
            {ID_CARD_TEMPLATES.map((template) => (
              <li key={template.id} className="flex items-center justify-between gap-3 px-5 py-2.5">
                <div>
                  <p className="text-[12.5px] font-medium text-slate-800">{template.name}</p>
                  <p className="text-[11px] uppercase tracking-wide text-slate-400">
                    {template.category} · {template.orientation} · {template.font}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-500">{idMap.get(template.id) === false ? "Disabled" : "Enabled"}</span>
                  <AdminTemplateToggle kind="id" id={template.id} name={template.name} active={idMap.get(template.id) !== false} />
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="card-base overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
            <h2 className="text-[14px] font-semibold text-slate-900">Admit card templates</h2>
            <Badge tone="amber">{ADMIT_CARD_TEMPLATES.length}</Badge>
          </div>
          <ul className="divide-y divide-slate-100">
            {ADMIT_CARD_TEMPLATES.map((template) => (
              <li key={template.id} className="flex items-center justify-between gap-3 px-5 py-2.5">
                <div>
                  <p className="text-[12.5px] font-medium text-slate-800">{template.name}</p>
                  <p className="text-[11px] uppercase tracking-wide text-slate-400">{template.category} · A5 portrait</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-500">{admitMap.get(template.id) === false ? "Disabled" : "Enabled"}</span>
                  <AdminTemplateToggle kind="admit" id={template.id} name={template.name} active={admitMap.get(template.id) !== false} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="card-base p-5">
        <h2 className="text-[14px] font-semibold text-slate-900">School-created designs</h2>
        <p className="mt-1 text-[12.5px] text-slate-500">
          Templates built in a school&apos;s custom designer belong to that school and are not listed here. Administrators
          can review generated documents from those designs in Document management.
        </p>
      </div>
    </div>
  );
}
