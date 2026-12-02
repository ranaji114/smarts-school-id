import { requireSchool } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { StudentForm } from "@/components/student-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Add student" };

export default async function NewStudentPage() {
  await requireSchool();
  return (
    <div className="space-y-5">
      <PageHeader eyebrow="Student management" title="Add student" description="Create a student record and upload a photograph for their ID card." />
      <StudentForm />
    </div>
  );
}
