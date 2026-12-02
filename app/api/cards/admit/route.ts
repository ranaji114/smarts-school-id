import { getDb } from "@/lib/db";
import { apiSchool } from "@/lib/auth";
import { fail, ok, readBody, str } from "@/lib/api";
import { getExamination, getStudentsByIds, listStudents } from "@/lib/queries";
import { generateAdmitCardDocument } from "@/lib/documents";
import { getAdmitTemplate } from "@/lib/templates/id-cards";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const auth = await apiSchool();
  if ("error" in auth) return fail(auth.error, auth.status);
  const { session } = auth;
  const schoolId = session.user.school_id;
  const body = await readBody(request);

  const examId = str(body.examId, 60);
  if (!examId) return fail("Select an examination.");
  const record = await getExamination(schoolId, examId);
  if (!record) return fail("Examination not found.", 404);

  const templateId = str(body.templateId, 60) || "formal-blue";
  const template = getAdmitTemplate(templateId);
  if (!template) return fail("Unknown admit card template.", 404);
  const db = await getDb();
  const templateRow = await db
    .prepare("SELECT active FROM admit_card_templates WHERE id = ?")
    .bind(templateId)
    .first<{ active: number }>();
  if (templateRow && templateRow.active !== 1) return fail("This template has been disabled by the administrator.", 403);

  let students = [];
  const classWise = body.classWise === true;
  if (classWise && record.exam.class) {
    const list = await listStudents(schoolId, { className: record.exam.class, limit: 300 });
    students = list.students;
  } else {
    const ids = Array.isArray(body.studentIds) ? body.studentIds.map((v: unknown) => String(v)) : [];
    if (ids.length === 0) return fail("Select at least one student.");
    students = await getStudentsByIds(schoolId, ids);
  }
  if (students.length === 0) return fail("No students matched this selection.", 404);
  if (students.length > 300) return fail("Generate at most 300 admit cards per PDF.");

  try {
    const result = await generateAdmitCardDocument({
      school: { id: schoolId, name: session.school.name, profile: session.profile },
      userId: session.user.id,
      students,
      exam: record.exam,
      subjects: record.subjects,
      template,
      centerName: str(body.centre, 160) || record.exam.centre,
      title: str(body.title, 160) || undefined,
    });
    return ok({
      documentId: result.documentId,
      title: result.title,
      url: `/api/documents/${result.documentId}/file`,
      students: students.length,
    });
  } catch (error) {
    console.error("Admit card generation failed", error);
    return fail("PDF generation failed. Please try again.", 500);
  }
}
