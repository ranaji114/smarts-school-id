import { requireSchool } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { listStudents } from "@/lib/queries";
import { presentStudents } from "@/lib/present";
import { signedFileUrl } from "@/lib/storage";
import { PageHeader } from "@/components/ui";
import { IdCardGenerator, type GenStudent, type GenTemplate } from "@/components/id-card-generator";
import { ID_CARD_TEMPLATES } from "@/lib/templates/id-cards";

export const dynamic = "force-dynamic";
export const metadata = { title: "ID card generator" };

export default async function IdCardsPage({
  searchParams,
}: {
  searchParams: Promise<{ ids?: string; template?: string }>;
}) {
  const session = await requireSchool();
  const params = await searchParams;
  const schoolId = session.user.school_id;

  const db = await getDb();
  const active = await db
    .prepare("SELECT id, active FROM id_card_templates")
    .all<{ id: string; active: number }>();
  const activeIds = new Set((active.results ?? []).filter((row) => row.active === 1).map((row) => row.id));

  const templates: GenTemplate[] = ID_CARD_TEMPLATES.filter((template) =>
    activeIds.size === 0 ? true : activeIds.has(template.id),
  ).map((template) => ({
    id: template.id,
    name: template.name,
    category: template.category,
    orientation: template.orientation,
  }));

  const { students: rows } = await listStudents(schoolId, { limit: 500 });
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

  const initialIds = (params.ids ?? "").split(",").map((id) => id.trim()).filter(Boolean);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="ID card generator"
        title="Generate student ID cards"
        description="Choose a template, control exactly which fields appear, and export print-ready cards at true CR80 dimensions."
      />
      <IdCardGenerator
        templates={templates}
        students={genStudents}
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
        initialIds={initialIds}
        initialTemplate={params.template}
      />
    </div>
  );
}
