import Link from "next/link";
import { Activity, ArrowRight, Building2, FileText, IdCard, School, Users } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { adminStats, listSchools, recentActivity, listDocuments } from "@/lib/queries";
import { Badge, PageHeader, StatCard, formatDateTime, statusTone, EmptyState } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin overview" };

export default async function AdminOverviewPage() {
  await requireAdmin();
  const [stats, schools, activity, documents] = await Promise.all([
    adminStats(),
    listSchools(),
    recentActivity(null, 8),
    listDocuments(null, { limit: 5 }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Platform"
        title="Administrator overview"
        description="Monitor registered schools, student records and every document generated across the platform."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Registered schools" value={stats.totalSchools} icon={<School size={17} />} hint={`${stats.activeSchools} active · ${stats.pendingSchools} pending`} />
        <StatCard label="Total students" value={stats.totalStudents} icon={<Users size={17} />} tone="green" hint="Across all schools" />
        <StatCard label="ID cards generated" value={stats.totalIdCards} icon={<IdCard size={17} />} tone="amber" hint={`${stats.totalCardPrints} cards printed`} />
        <StatCard label="Documents stored" value={stats.totalDocuments} icon={<FileText size={17} />} tone="purple" hint={`${stats.totalAdmitCards} admit card PDFs`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="card-base overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
            <h2 className="text-[14px] font-semibold text-slate-900">Schools</h2>
            <Link href="/admin/schools" className="inline-flex items-center gap-1 text-[12.5px] font-medium text-royal-700 hover:text-royal-800">
              Manage all <ArrowRight size={13} />
            </Link>
          </div>
          {schools.length === 0 ? (
            <EmptyState icon={<Building2 size={20} />} title="No schools registered yet" description="Schools will appear here once they create an account." />
          ) : (
            <ul className="divide-y divide-slate-100">
              {schools.slice(0, 6).map((school) => (
                <li key={school.id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <Link href={`/admin/schools/${school.id}`} className="block truncate text-[13px] font-medium text-slate-900 hover:text-royal-700">
                      {school.name}
                    </Link>
                    <p className="text-[11.5px] text-slate-500">
                      {school.students} students · {school.documents} documents · joined {formatDateTime(school.created_at)}
                    </p>
                  </div>
                  <Badge tone={statusTone(school.status)}>{school.status}</Badge>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card-base overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
            <h2 className="text-[14px] font-semibold text-slate-900">Recent activity</h2>
            <Link href="/admin/activity" className="text-[12.5px] font-medium text-royal-700 hover:text-royal-800">View logs</Link>
          </div>
          {activity.length === 0 ? (
            <EmptyState icon={<Activity size={20} />} title="No activity yet" />
          ) : (
            <ul className="divide-y divide-slate-100">
              {activity.map((entry) => (
                <li key={entry.id} className="px-5 py-2.5">
                  <p className="text-[12.5px] text-slate-800">
                    <span className="font-medium capitalize">{entry.action.replace(/[._]/g, " ")}</span>
                    {entry.detail ? <span className="text-slate-500"> — {entry.detail}</span> : null}
                  </p>
                  <p className="text-[11px] text-slate-400">{formatDateTime(entry.created_at)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="card-base overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
          <h2 className="text-[14px] font-semibold text-slate-900">Latest generated documents</h2>
          <Link href="/admin/documents" className="text-[12.5px] font-medium text-royal-700 hover:text-royal-800">All documents</Link>
        </div>
        {documents.documents.length === 0 ? (
          <EmptyState icon={<FileText size={20} />} title="No documents generated yet" />
        ) : (
          <ul className="divide-y divide-slate-100">
            {documents.documents.map((doc) => (
              <li key={doc.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-2.5 text-[12.5px]">
                <div className="min-w-0">
                  <p className="truncate font-medium text-slate-800">{doc.title}</p>
                  <p className="text-[11px] text-slate-500">{doc.school_name} · {doc.student_count} students</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={doc.type === "id_card" ? "blue" : "amber"}>{doc.type === "id_card" ? "ID cards" : "Admit cards"}</Badge>
                  <a href={`/api/documents/${doc.id}/file`} target="_blank" rel="noreferrer" className="text-royal-700 hover:text-royal-800">Open</a>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
