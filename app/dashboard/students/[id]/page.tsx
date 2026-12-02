import { notFound } from "next/navigation";
import { requireSchool } from "@/lib/auth";
import { getStudent } from "@/lib/queries";
import { PageHeader } from "@/components/ui";
import { StudentForm } from "@/components/student-form";
import { signedFileUrl } from "@/lib/storage";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit student" };

export default async function EditStudentPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireSchool();
  const { id } = await params;
  const student = await getStudent(session.user.school_id, id);
  if (!student) notFound();
  const photoUrl = await signedFileUrl(student.photo_key, 3600);

  return (
    <div className="space-y-5">
      <PageHeader eyebrow="Student management" title={student.full_name} description={`Admission number ${student.admission_no}`} />
      <StudentForm student={{ ...student, photoUrl }} />
    </div>
  );
}
