import { requireSchool } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { listExaminations, listStudents } from "@/lib/queries";
import { presentStudents } from "@/lib/present";
import { signedFileUrl } from "@/lib/storage";
import { PageHeader } from "@/components/ui";
import { AdmitGenerator, type AdmitExam } from "@/components/admit-generator";
import type { GenStudent } from "@/components/id-card-generator";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admit card generator" };

export default async function AdmitCardsPage({
  searchParams,
}: {
  searchParams: Promise<{ exam?: string; template?: string }>;
}) {
  const session = await requireSchool();
  const params = await searchParams;
  const db = await getDb();
  const [exams, subjectRows, { students: rows }] = await Promise.all([
    listExaminations(session.user.school_id),
    db
      .prepare("SELECT * FROM examination_subjects WHERE school_id = ? ORDER BY exam_date ASC")
      .bind(session.user.school_id)
      .all<{ id: string; examination_id: string; subject: string; exam_date: string | null; start_time: string | null; end_time: string | null }>(),
    listStudents(session.user.school_id, { limit: 500 }),
  ]);
  const students = await presentStudents(rows);
  const logoUrl = await signedFileUrl(session.profile?.logo_key ?? null, 3600);

  const examData: AdmitExam[] = exams.map((exam) => ({
    id: exam.id,
    name: exam.name,
    session: exam.session,
    class: exam.class,
    start_date: exam.start_date,
    end_date: exam.end_date,
    centre: exam.centre,
    instructions: exam.instructions,
    subjects: (subjectRows.results ?? [])
      .filter((subject) => subject.examination_id === exam.id)
      .map((subject) => ({
        subject: subject.subject,
        exam_date: subject.exam_date,
        start_time: subject.start_time,
        end_time: subject.end_time,
      })),
  }));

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
        eyebrow="Admit card generator"
        title="Examination admit cards"
        description="Generate individual, selected or class-wise admit cards with the subject schedule, centre and instructions."
      />
      <AdmitGenerator
        exams={examData}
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
        initialExam={params.exam}
        initialTemplate={params.template}
      />
    </div>
  );
}
