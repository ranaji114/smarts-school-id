import { getDb } from "@/lib/db";
import { apiAdmin } from "@/lib/auth";
import { fail, ok, readBody, str } from "@/lib/api";
import { logActivity } from "@/lib/activity";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request) {
  const auth = await apiAdmin();
  if ("error" in auth) return fail(auth.error, auth.status);
  const { session } = auth;
  const body = await readBody(request);
  const kind = str(body.kind, 10);
  const id = str(body.id, 80);
  const active = body.active === true ? 1 : 0;
  if (kind !== "id" && kind !== "admit") return fail("Unknown template type.");
  if (!id) return fail("Template id is required.");

  const table = kind === "id" ? "id_card_templates" : "admit_card_templates";
  const db = await getDb();
  const template = await db.prepare(`SELECT * FROM ${table} WHERE id = ?`).bind(id).first<{ name: string }>();
  if (!template) return fail("Template not found.", 404);
  await db.prepare(`UPDATE ${table} SET active = ? WHERE id = ?`).bind(active, id).run();
  await logActivity({
    userId: session.user.id,
    actorEmail: session.user.email,
    action: "admin.template_toggled",
    detail: `${template.name} ${active ? "enabled" : "disabled"}`,
  });
  return ok({ message: `${template.name} ${active ? "enabled" : "disabled"}.` });
}
