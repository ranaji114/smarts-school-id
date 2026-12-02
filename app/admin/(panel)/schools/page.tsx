import Link from "next/link";
import { ExternalLink, School, Search } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { listSchools } from "@/lib/queries";
import { Badge, EmptyState, Input, PageHeader, formatDateTime, statusTone } from "@/components/ui";
import { AdminSchoolActions } from "@/components/admin-school-actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "School management" };

export default async function AdminSchoolsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const schools = await listSchools(params.q);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="School management"
        title="Registered schools"
        description="Approve new registrations, suspend accounts, review school profiles and access generated documents."
      />

      <form className="card-base flex flex-wrap items-end gap-3 p-4" action="/admin/schools">
        <div className="min-w-[220px] flex-1">
          <label className="label-base" htmlFor="school-search">Search schools</label>
          <div className="relative">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input id="school-search" name="q" defaultValue={params.q ?? ""} placeholder="School name or email" className="pl-9" />
          </div>
        </div>
        <button type="submit" className="inline-flex h-10 items-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50">
          Search
        </button>
      </form>

      <div className="card-base overflow-hidden">
        {schools.length === 0 ? (
          <EmptyState icon={<School size={20} />} title="No schools found" description="Try a different search term." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-[13px]">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-[11.5px] uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-2.5 font-medium">School</th>
                  <th className="px-3 py-2.5 font-medium">Contact</th>
                  <th className="px-3 py-2.5 font-medium">Registered</th>
                  <th className="px-3 py-2.5 font-medium">Students</th>
                  <th className="px-3 py-2.5 font-medium">Docs</th>
                  <th className="px-3 py-2.5 font-medium">Status</th>
                  <th className="px-3 py-2.5 font-medium">Last activity</th>
                  <th className="px-4 py-2.5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {schools.map((school) => (
                  <tr key={school.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-2.5">
                      <Link href={`/admin/schools/${school.id}`} className="inline-flex items-center gap-1 font-medium text-slate-900 hover:text-royal-700">
                        {school.name} <ExternalLink size={11} className="text-slate-400" />
                      </Link>
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">
                      <p>{school.email || "—"}</p>
                      <p className="text-[11.5px] text-slate-400">{school.phone || ""}</p>
                    </td>
                    <td className="px-3 py-2.5 text-slate-500">{formatDateTime(school.created_at)}</td>
                    <td className="px-3 py-2.5 text-slate-600">{school.students}</td>
                    <td className="px-3 py-2.5 text-slate-600">{school.documents}</td>
                    <td className="px-3 py-2.5"><Badge tone={statusTone(school.status)}>{school.status}</Badge></td>
                    <td className="px-3 py-2.5 text-slate-500">{school.last_activity ? formatDateTime(school.last_activity) : "No activity"}</td>
                    <td className="px-4 py-2.5">
                      <AdminSchoolActions schoolId={school.id} status={school.status} compact />
                    </td>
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
