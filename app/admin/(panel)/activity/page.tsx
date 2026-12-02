import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { PageHeader, Badge, EmptyState, formatDateTime } from "@/components/ui";
import { Activity } from "lucide-react";

export const dynamic = "force-dynamic";
export const metadata = { title: "Activity logs" };

export default async function AdminActivityPage() {
  await requireAdmin();
  const db = await getDb();
  const rows = await db
    .prepare(
      `SELECT a.*, s.name AS school_name FROM activity_logs a
       LEFT JOIN schools s ON s.id = a.school_id
       ORDER BY a.created_at DESC LIMIT 200`,
    )
    .all<{ id: string; action: string; detail: string | null; created_at: string; actor_email: string | null; school_name: string | null }>();
  const entries = rows.results ?? [];

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Monitoring"
        title="Platform activity"
        description="Registrations, sign-ins, imports, generated documents, deletions and administrator actions."
      />
      <div className="card-base overflow-hidden">
        {entries.length === 0 ? (
          <EmptyState icon={<Activity size={20} />} title="No activity recorded yet" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-[12.5px]">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Action</th>
                  <th className="px-3 py-2.5 font-medium">School</th>
                  <th className="px-3 py-2.5 font-medium">Actor</th>
                  <th className="px-3 py-2.5 font-medium">Detail</th>
                  <th className="px-4 py-2.5 font-medium">When</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {entries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-2">
                      <Badge tone={entry.action.startsWith("admin") ? "purple" : entry.action.startsWith("auth") ? "slate" : "blue"}>
                        {entry.action.replace(/[._]/g, " ")}
                      </Badge>
                    </td>
                    <td className="px-3 py-2 text-slate-700">{entry.school_name || "Platform"}</td>
                    <td className="px-3 py-2 text-slate-500">{entry.actor_email || "—"}</td>
                    <td className="max-w-[320px] truncate px-3 py-2 text-slate-600">{entry.detail || "—"}</td>
                    <td className="px-4 py-2 text-slate-500">{formatDateTime(entry.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
