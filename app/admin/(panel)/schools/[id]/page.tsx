import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileText, Users } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getSchoolById, listDocuments } from "@/lib/queries";
import { Badge, EmptyState, PageHeader, formatDateTime, statusTone } from "@/components/ui";
import { AdminSchoolActions } from "@/components/admin-school-actions";
import { AdminSchoolEdit } from "@/components/admin-school-edit";
import { signedFileUrl } from "@/lib/storage";

export const dynamic = "force-dynamic";
export const metadata = { title: "School details" };

export default async function AdminSchoolDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const school = await getSchoolById(id);
  if (!school) notFound();

  const db = await getDb();
  const [profile, students, documents, users, activity] = await Promise.all([
    db.prepare("SELECT * FROM school_profiles WHERE school_id = ?").bind(id).first<{
      logo_key: string | null; address: string | null; phone: string | null; email: string | null;
      website: string | null; principal_name: string | null; affiliation_no: string | null; academic_session: string | null;
    }>(),
    db.prepare("SELECT COUNT(*) AS c FROM students WHERE school_id = ?").bind(id).first<{ c: number }>(),
    listDocuments(id, { limit: 50 }),
    db.prepare("SELECT id, email, full_name, created_at, last_login_at FROM users WHERE school_id = ?").bind(id).all<{
      id: string; email: string; full_name: string | null; created_at: string; last_login_at: string | null;
    }>(),
    db.prepare("SELECT * FROM activity_logs WHERE school_id = ? ORDER BY created_at DESC LIMIT 12").bind(id).all<{
      id: string; action: string; detail: string | null; created_at: string; actor_email: string | null;
    }>(),
  ]);
  const logoUrl = await signedFileUrl(profile?.logo_key ?? null, 3600);

  return (
    <div className="space-y-5">
      <Link href="/admin/schools" className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-slate-500 hover:text-slate-800">
        <ArrowLeft size={14} /> Back to schools
      </Link>

      <PageHeader
        eyebrow="School account"
        title={school.name}
        description={profile?.address || "No address on file"}
        action={<AdminSchoolActions schoolId={school.id} status={school.status} />}
      />
      <AdminSchoolEdit school={school} profile={profile} />

      <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        <div className="card-base p-5">
          <div className="flex items-start gap-4">
            <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-1.5">
              {logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logoUrl} alt="School logo" className="h-full w-full object-contain" />
              ) : (
                <span className="text-[11px] text-slate-400">No logo</span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <Badge tone={statusTone(school.status)}>{school.status}</Badge>
                <span className="text-[11.5px] text-slate-500">Registered {formatDateTime(school.created_at)}</span>
              </div>
              <dl className="mt-3 grid gap-2 text-[12.5px] sm:grid-cols-2">
                {[
                  ["Principal", profile?.principal_name || "—"],
                  ["Affiliation", profile?.affiliation_no || "—"],
                  ["Academic session", profile?.academic_session || "—"],
                  ["Phone", profile?.phone || "—"],
                  ["Email", profile?.email || "—"],
                  ["Website", profile?.website || "—"],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-[11px] uppercase tracking-wide text-slate-400">{label}</dt>
                    <dd className="text-slate-700">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {[
              ["Students", students?.c ?? 0],
              ["Documents", documents.total],
              ["Users", users.results?.length ?? 0],
            ].map(([label, value]) => (
              <div key={label as string} className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
                <p className="text-[11px] text-slate-500">{label}</p>
                <p className="mt-0.5 text-base font-semibold text-slate-900">{value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="card-base p-5">
          <h2 className="text-[14px] font-semibold text-slate-900">School users</h2>
          <ul className="mt-3 divide-y divide-slate-100">
            {(users.results ?? []).map((user) => (
              <li key={user.id} className="py-2">
                <p className="text-[12.5px] font-medium text-slate-800">{user.full_name || "School administrator"}</p>
                <p className="text-[11.5px] text-slate-500">{user.email}</p>
                <p className="text-[11px] text-slate-400">Last sign-in {user.last_login_at ? formatDateTime(user.last_login_at) : "never"}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="card-base overflow-hidden">
        <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-3.5">
          <FileText size={15} className="text-slate-400" />
          <h2 className="text-[14px] font-semibold text-slate-900">Documents generated by this school</h2>
          <Badge tone="slate">{documents.total}</Badge>
        </div>
        {documents.documents.length === 0 ? (
          <EmptyState icon={<FileText size={20} />} title="No documents yet" description="This school has not generated any PDFs." />
        ) : (
          <ul className="divide-y divide-slate-100">
            {documents.documents.map((doc) => (
              <li key={doc.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-[12.5px] font-medium text-slate-800">{doc.title}</p>
                  <p className="text-[11px] text-slate-500">
                    {doc.student_count} students · {formatDateTime(doc.created_at)} · {doc.type === "id_card" ? "ID cards" : "Admit cards"}
                  </p>
                </div>
                <div className="flex gap-3 text-[12px] font-medium">
                  <a href={`/api/documents/${doc.id}/file`} target="_blank" rel="noreferrer" className="text-royal-700 hover:text-royal-800">Preview</a>
                  <a href={`/api/documents/${doc.id}/file?download=1`} className="text-slate-600 hover:text-slate-900">Download</a>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="card-base overflow-hidden">
        <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-3.5">
          <Users size={15} className="text-slate-400" />
          <h2 className="text-[14px] font-semibold text-slate-900">School activity</h2>
        </div>
        <ul className="divide-y divide-slate-100">
          {(activity.results ?? []).map((entry) => (
            <li key={entry.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-2 text-[12px]">
              <span className="text-slate-700">
                <span className="font-medium capitalize">{entry.action.replace(/[._]/g, " ")}</span>
                {entry.detail ? ` — ${entry.detail}` : ""}
              </span>
              <span className="text-slate-400">{formatDateTime(entry.created_at)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
