import Link from "next/link";
import { ArrowRight, FileText, IdCard, Users, Layers, Plus, Upload, PenTool } from "lucide-react";
import { requireSchool } from "@/lib/auth";
import { recentActivity, recentDocuments, schoolStats, listClasses } from "@/lib/queries";
import { Badge, LinkButton, PageHeader, StatCard, formatBytes, formatDateTime, EmptyState } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dashboard overview" };

export default async function DashboardPage() {
  const session = await requireSchool();
  const schoolId = session.user.school_id;
  const [stats, docs, activity, classes] = await Promise.all([
    schoolStats(schoolId),
    recentDocuments(schoolId, 5),
    recentActivity(schoolId, 6),
    listClasses(schoolId),
  ]);

  const steps = [
    { done: Boolean(session.profile?.logo_key), label: "Upload your school logo", href: "/dashboard/profile" },
    { done: Boolean(session.profile?.academic_session), label: "Set your academic session", href: "/dashboard/profile" },
    { done: stats.students > 0, label: "Add or import students", href: "/dashboard/students" },
    { done: stats.idCards > 0, label: "Generate your first ID card PDF", href: "/dashboard/id-cards" },
  ];
  const completed = steps.filter((step) => step.done).length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Overview"
        title={`Welcome back, ${session.school.name}`}
        description="Track students, generate cards and access every document your school has produced."
        action={
          <div className="flex gap-2">
            <LinkButton href="/dashboard/students/new" variant="secondary"><Plus size={15} /> Add student</LinkButton>
            <LinkButton href="/dashboard/id-cards"><IdCard size={15} /> Generate ID cards</LinkButton>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total students" value={stats.students} icon={<Users size={17} />} hint={`${classes.length} class groups`} />
        <StatCard label="ID cards generated" value={stats.idCards} icon={<IdCard size={17} />} tone="green" hint="PDF documents" />
        <StatCard label="Admit cards generated" value={stats.admitCards} icon={<FileText size={17} />} tone="amber" hint="PDF documents" />
        <StatCard label="Total PDFs created" value={stats.documents} icon={<Layers size={17} />} tone="purple" hint="Stored privately" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="card-base overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
            <h2 className="text-[14px] font-semibold text-slate-900">Recently generated documents</h2>
            <Link href="/dashboard/documents" className="inline-flex items-center gap-1 text-[12.5px] font-medium text-royal-700 hover:text-royal-800">
              View all <ArrowRight size={13} />
            </Link>
          </div>
          {docs.length === 0 ? (
            <EmptyState
              icon={<FileText size={20} />}
              title="No documents yet"
              description="Generate ID cards or admit cards to see them here."
              action={<LinkButton href="/dashboard/id-cards" size="sm">Generate ID cards</LinkButton>}
            />
          ) : (
            <ul className="divide-y divide-slate-100">
              {docs.map((doc) => (
                <li key={doc.id} className="flex items-center justify-between gap-4 px-5 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${doc.type === "id_card" ? "bg-royal-50 text-royal-700" : "bg-amber-50 text-amber-700"}`}>
                      {doc.type === "id_card" ? <IdCard size={15} /> : <FileText size={15} />}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-slate-800">{doc.title}</p>
                      <p className="text-[11.5px] text-slate-500">
                        {doc.student_count} student{doc.student_count === 1 ? "" : "s"} · {formatBytes(doc.file_size)} · {formatDateTime(doc.created_at)}
                      </p>
                    </div>
                  </div>
                  <Link href={`/dashboard/documents?open=${doc.id}`} className="shrink-0 text-[12.5px] font-medium text-royal-700 hover:text-royal-800">
                    Open
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="space-y-6">
          <div className="card-base p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-[14px] font-semibold text-slate-900">Setup progress</h2>
              <Badge tone={completed === steps.length ? "green" : "blue"}>{completed}/{steps.length}</Badge>
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-royal-600 transition-all" style={{ width: `${(completed / steps.length) * 100}%` }} />
            </div>
            <ul className="mt-4 space-y-2">
              {steps.map((step) => (
                <li key={step.label}>
                  <Link href={step.href} className="flex items-center gap-2.5 rounded-lg px-1 py-1 text-[12.5px] hover:bg-slate-50">
                    <span className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border text-[9px] ${step.done ? "border-emerald-500 bg-emerald-500 text-white" : "border-slate-300 text-transparent"}`}>
                      ✓
                    </span>
                    <span className={step.done ? "text-slate-400 line-through" : "text-slate-700"}>{step.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="card-base p-5">
            <h2 className="text-[14px] font-semibold text-slate-900">Quick actions</h2>
            <div className="mt-3 grid gap-2">
              <Link href="/dashboard/students/import" className="flex items-center gap-2.5 rounded-lg border border-slate-200 px-3 py-2 text-[12.5px] font-medium text-slate-700 hover:border-royal-200 hover:bg-royal-50/40">
                <Upload size={15} className="text-royal-700" /> Import students from Excel
              </Link>
              <Link href="/dashboard/templates" className="flex items-center gap-2.5 rounded-lg border border-slate-200 px-3 py-2 text-[12.5px] font-medium text-slate-700 hover:border-royal-200 hover:bg-royal-50/40">
                <Layers size={15} className="text-royal-700" /> Browse card templates
              </Link>
              <Link href="/dashboard/designer" className="flex items-center gap-2.5 rounded-lg border border-slate-200 px-3 py-2 text-[12.5px] font-medium text-slate-700 hover:border-royal-200 hover:bg-royal-50/40">
                <PenTool size={15} className="text-royal-700" /> Open custom designer
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="card-base overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5">
          <h2 className="text-[14px] font-semibold text-slate-900">Recent activity</h2>
        </div>
        {activity.length === 0 ? (
          <EmptyState title="No activity yet" description="Actions you take in the dashboard will appear here." />
        ) : (
          <ul className="divide-y divide-slate-100">
            {activity.map((entry) => (
              <li key={entry.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-2.5 text-[12.5px]">
                <div>
                  <span className="font-medium text-slate-800">{entry.action.replace(/[._]/g, " ")}</span>
                  {entry.detail ? <span className="text-slate-500"> — {entry.detail}</span> : null}
                </div>
                <span className="text-slate-400">{formatDateTime(entry.created_at)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
