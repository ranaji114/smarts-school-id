import { requireSchool } from "@/lib/auth";
import { listClasses, listStudents } from "@/lib/queries";
import { presentStudents } from "@/lib/present";
import { PageHeader, LinkButton } from "@/components/ui";
import { StudentsManager } from "@/components/students-manager";
import { Upload, UserPlus } from "lucide-react";

export const dynamic = "force-dynamic";
export const metadata = { title: "Students" };

const PAGE_SIZE = 25;

export default async function StudentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; class?: string; section?: string; page?: string }>;
}) {
  const session = await requireSchool();
  const params = await searchParams;
  const page = Math.max(1, Number(params.page ?? 1) || 1);
  const filters = {
    search: params.q ?? "",
    className: params.class ?? "",
    section: params.section ?? "",
  };
  const [{ students, total }, classes] = await Promise.all([
    listStudents(session.user.school_id, {
      search: filters.search,
      className: filters.className,
      section: filters.section,
      limit: PAGE_SIZE,
      offset: (page - 1) * PAGE_SIZE,
    }),
    listClasses(session.user.school_id),
  ]);
  const withPhotos = await presentStudents(students);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Student management"
        title="Students"
        description="Manage student records, photographs and class groups. Select students to generate ID cards in bulk."
        action={
          <div className="flex gap-2">
            <LinkButton href="/dashboard/students/import" variant="secondary"><Upload size={15} /> Bulk import</LinkButton>
            <LinkButton href="/dashboard/students/new"><UserPlus size={15} /> Add student</LinkButton>
          </div>
        }
      />
      <StudentsManager
        students={withPhotos}
        classes={classes}
        filters={filters}
        total={total}
        page={page}
        pageSize={PAGE_SIZE}
      />
    </div>
  );
}
