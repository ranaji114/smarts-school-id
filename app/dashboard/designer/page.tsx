import { requireSchool } from "@/lib/auth";
import { listStudents, listCustomTemplates } from "@/lib/queries";
import { presentStudents } from "@/lib/present";
import { signedFileUrl } from "@/lib/storage";
import { PageHeader } from "@/components/ui";
import { Designer } from "@/components/designer";
import type { GenStudent } from "@/components/id-card-generator";

export const dynamic = "force-dynamic";
export const metadata = { title: "Custom designer" };

export default async function DesignerPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; template?: string }>;
}) {
  const session = await requireSchool();
  const params = await searchParams;
  const schoolId = session.user.school_id;
  const [{ students: rows }, templates] = await Promise.all([
    listStudents(schoolId, { limit: 300 }),
    listCustomTemplates(schoolId, "id"),
  ]);
  const students = await presentStudents(rows);
  const logoUrl = await signedFileUrl(session.profile?.logo_key ?? null, 3600);

  const genStudents: GenStudent[] = students.map((student) => ({
    id: student.id,
    fullName: student.full_name,
    fatherName: student.father_name,
    motherName: student.mother_name,
    className: student.class,
    section: student.section,
    rollNo: student.roll_no,
    admissionNo: student.admission_no,
    dob: student.dob,
    gender: student.gender,
    bloodGroup: student.blood_group,
    phone: student.phone,
    parentPhone: student.parent_phone,
    address: student.address,
    photoKey: student.photo_key,
    photoUrl: student.photoUrl,
  }));

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Custom designer"
        title="Build your own card"
        description="Place text, shapes, your logo, the student photograph and data fields on a real-size canvas, then save the design as a reusable template."
      />
      <Designer
        school={{
          name: session.school.name,
          address: session.profile?.address ?? null,
          phone: session.profile?.phone ?? null,
          email: session.profile?.email ?? null,
          website: session.profile?.website ?? null,
          session: session.profile?.academic_session ?? null,
          principalName: session.profile?.principal_name ?? null,
          affiliationNo: session.profile?.affiliation_no ?? null,
          logoKey: session.profile?.logo_key ?? null,
          logoUrl,
        }}
        students={genStudents}
        savedTemplates={templates.map((template) => ({
          id: template.id,
          name: template.name,
          layout: template.layout,
          updated_at: template.updated_at,
        }))}
        seedFromBuiltin={params.from}
        initialTemplateId={params.template}
      />
    </div>
  );
}
