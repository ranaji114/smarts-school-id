import { apiSchool } from "@/lib/auth";
import { fail, ok, readBody, str } from "@/lib/api";
import { getCustomTemplate, getStudentsByIds } from "@/lib/queries";
import { generateCustomDocument } from "@/lib/documents";
import type { PrintLayout } from "@/lib/pdf";

export const dynamic = "force-dynamic";

const LAYOUTS: PrintLayout[] = ["single", "4", "6", "8", "card"];

export async function POST(request: Request) {
  const auth = await apiSchool();
  if ("error" in auth) return fail(auth.error, auth.status);
  const { session } = auth;
  const schoolId = session.user.school_id;
  const body = await readBody(request);

  const templateId = str(body.customTemplateId, 80);
  const template = await getCustomTemplate(schoolId, templateId);
  if (!template) return fail("Custom template not found.", 404);

  const studentIds = Array.isArray(body.studentIds) ? body.studentIds.map((v: unknown) => String(v)) : [];
  if (studentIds.length === 0) return fail("Select at least one student.");
  if (studentIds.length > 300) return fail("Generate at most 300 cards per PDF.");
  const students = await getStudentsByIds(schoolId, studentIds);
  if (students.length === 0) return fail("Selected students could not be found.", 404);

  const layout = (LAYOUTS.includes(str(body.layout, 10) as PrintLayout) ? str(body.layout, 10) : "single") as PrintLayout;

  try {
    const result = await generateCustomDocument({
      school: { id: schoolId, name: session.school.name, profile: session.profile },
      userId: session.user.id,
      students,
      template,
      layout,
      includeBack: false,
    });
    return ok({
      documentId: result.documentId,
      title: result.title,
      url: `/api/documents/${result.documentId}/file`,
      students: students.length,
    });
  } catch (error) {
    console.error("Custom card generation failed", error);
    return fail(error instanceof Error ? error.message : "PDF generation failed.", 500);
  }
}
