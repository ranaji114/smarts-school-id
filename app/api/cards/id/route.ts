import { getDb } from "@/lib/db";
import { apiSchool } from "@/lib/auth";
import { fail, ok, readBody, str } from "@/lib/api";
import { getStudentsByIds } from "@/lib/queries";
import { generateIdCardDocument } from "@/lib/documents";
import { getCardTemplate } from "@/lib/templates/id-cards";
import { DEFAULT_CARD_FIELDS, FIELD_KEYS } from "@/lib/fields";
import type { CardOptions, } from "@/lib/card-layout";
import type { PrintLayout } from "@/lib/pdf";
import type { Palette } from "@/lib/templates/id-cards";

export const dynamic = "force-dynamic";

const LAYOUTS: PrintLayout[] = ["single", "4", "6", "8", "card"];
const COLOR_KEYS = ["bg", "header", "headerText", "text", "muted", "accent"] as const;

export async function POST(request: Request) {
  const auth = await apiSchool();
  if ("error" in auth) return fail(auth.error, auth.status);
  const { session } = auth;
  const schoolId = session.user.school_id;
  const body = await readBody(request);

  const templateId = str(body.templateId, 60) || "modern-blue";
  const template = getCardTemplate(templateId);
  if (!template) return fail("Unknown ID card template.", 404);

  const db = await getDb();
  const templateRow = await db
    .prepare("SELECT active FROM id_card_templates WHERE id = ?")
    .bind(templateId)
    .first<{ active: number }>();
  if (templateRow && templateRow.active !== 1) return fail("This template has been disabled by the administrator.", 403);

  const studentIds = Array.isArray(body.studentIds) ? body.studentIds.map((v: unknown) => String(v)) : [];
  if (studentIds.length === 0) return fail("Select at least one student.");
  if (studentIds.length > 300) return fail("Generate at most 300 ID cards per PDF.");

  const students = await getStudentsByIds(schoolId, studentIds);
  if (students.length === 0) return fail("Selected students could not be found.", 404);

  const fields = Array.isArray(body.fields)
    ? body.fields.map((v: unknown) => String(v)).filter((k: string) => FIELD_KEYS.includes(k))
    : DEFAULT_CARD_FIELDS;

  const palette: Partial<Palette> = {};
  if (body.colors && typeof body.colors === "object") {
    for (const key of COLOR_KEYS) {
      const value = (body.colors as Record<string, unknown>)[key];
      if (typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value)) palette[key] = value;
    }
  }

  const layout = (LAYOUTS.includes(str(body.layout, 10) as PrintLayout) ? str(body.layout, 10) : "single") as PrintLayout;
  const orientation = body.orientation === "portrait" || body.orientation === "landscape" ? body.orientation : template.orientation;

  const options: CardOptions = {
    fields,
    palette,
    font: body.font === "times" ? "times" : body.font === "helvetica" ? "helvetica" : template.font,
    orientation,
    customText: str(body.customText, 400) || undefined,
    signature: str(body.signature, 120) || session.profile?.principal_name || "Principal",
    showQr: body.showQr === true,
  };

  try {
    const result = await generateIdCardDocument({
      school: { id: schoolId, name: session.school.name, profile: session.profile },
      userId: session.user.id,
      students,
      template,
      options,
      layout,
      includeBack: body.includeBack !== false,
      title: str(body.title, 160) || undefined,
    });
    return ok({
      documentId: result.documentId,
      title: result.title,
      url: `/api/documents/${result.documentId}/file`,
      students: students.length,
    });
  } catch (error) {
    console.error("ID card generation failed", error);
    return fail("PDF generation failed. Please try again or reduce the number of students.", 500);
  }
}
