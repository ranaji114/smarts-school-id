import { getDb, now } from "@/lib/db";
import { apiSchool } from "@/lib/auth";
import { fail, ok, readBody, str } from "@/lib/api";
import { getCustomTemplate } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await apiSchool();
  if ("error" in auth) return fail(auth.error, auth.status);
  const { session } = auth;
  const { id } = await params;
  const existing = await getCustomTemplate(session.user.school_id, id);
  if (!existing) return fail("Template not found.", 404);

  const body = await readBody(request);
  const name = str(body.name, 100) || existing.name;
  const raw = body.layout;
  if (!raw || typeof raw !== "object") return fail("Design data is missing.");
  const obj = raw as { orientation?: unknown; background?: unknown; elements?: unknown };
  if (!Array.isArray(obj.elements)) return fail("Design must contain an element list.");
  if (obj.elements.length > 80) return fail("A card can contain at most 80 elements.");

  const layout = JSON.stringify({
    orientation: obj.orientation === "portrait" ? "portrait" : "landscape",
    background: typeof obj.background === "string" ? obj.background : "#ffffff",
    elements: obj.elements,
  });
  const db = await getDb();
  await db
    .prepare("UPDATE custom_templates SET name = ?, layout = ?, updated_at = ? WHERE id = ? AND school_id = ?")
    .bind(name, layout, now(), id, session.user.school_id)
    .run();
  return ok({ message: "Template updated." });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await apiSchool();
  if ("error" in auth) return fail(auth.error, auth.status);
  const { session } = auth;
  const { id } = await params;
  const existing = await getCustomTemplate(session.user.school_id, id);
  if (!existing) return fail("Template not found.", 404);
  const db = await getDb();
  await db
    .prepare("DELETE FROM custom_templates WHERE id = ? AND school_id = ?")
    .bind(id, session.user.school_id)
    .run();
  return ok({ message: "Template deleted." });
}
