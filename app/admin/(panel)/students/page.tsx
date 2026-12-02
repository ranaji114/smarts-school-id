import { Search } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { listAllStudents, listSchools } from "@/lib/queries";
import { Input, PageHeader, Select } from "@/components/ui";
import { AdminStudentsManager } from "@/components/admin-students-manager";

export const dynamic = "force-dynamic";
export const metadata = { title: "All students" };

export default async function AdminStudentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; school?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const [students, schools] = await Promise.all([
    listAllStudents({ search: params.q, schoolId: params.school }),
    listSchools(),
  ]);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Records"
        title="All students"
        description="View, add, edit, or delete student records across every school on the platform."
      />

      <form className="card-base flex flex-wrap items-end gap-3 p-4" action="/admin/students">
        <div className="min-w-[200px] flex-1">
          <label className="label-base" htmlFor="student-search">Search students</label>
          <div className="relative">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input id="student-search" name="q" defaultValue={params.q ?? ""} placeholder="Name, admission no, roll no, or school" className="pl-9" />
          </div>
        </div>
        <div className="w-full sm:w-56">
          <label className="label-base" htmlFor="school-filter">Filter by school</label>
          <Select id="school-filter" name="school" defaultValue={params.school ?? ""}>
            <option value="">All schools</option>
            {schools.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </Select>
        </div>
        <button type="submit" className="inline-flex h-10 items-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50">
          Filter
        </button>
      </form>

      <AdminStudentsManager
        students={students}
        schools={schools.map((s) => ({ id: s.id, name: s.name }))}
      />
    </div>
  );
}
