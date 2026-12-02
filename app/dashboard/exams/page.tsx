import { requireSchool } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { listExaminations } from "@/lib/queries";
import { PageHeader } from "@/components/ui";
import { ExamsManager, type ExamWithSubjects } from "@/components/exams-manager";

export const dynamic = "force-dynamic";
export const metadata = { title: "Examinations" };

export default async function ExamsPage() {
  const session = await requireSchool();
  const db = await getDb();
  const exams = await listExaminations(session.user.school_id);
  const subjects = await db
    .prepare("SELECT * FROM examination_subjects WHERE school_id = ? ORDER BY exam_date ASC")
    .bind(session.user.school_id)
    .all<{ id: string; examination_id: string; subject: string; exam_date: string | null; start_time: string | null; end_time: string | null }>();

  const withSubjects: ExamWithSubjects[] = exams.map((exam) => ({
    ...exam,
    subjects: (subjects.results ?? []).filter((subject) => subject.examination_id === exam.id),
  }));

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Examination management"
        title="Examinations"
        description="Create examinations with a subject schedule, then generate individual or class-wise admit cards."
      />
      <ExamsManager exams={withSubjects} session={session.profile?.academic_session ?? "2025-26"} />
    </div>
  );
}
