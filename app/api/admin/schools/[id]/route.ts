import { getDb } from "@/lib/db";
import { apiAdmin } from "@/lib/auth";
import { fail, ok, readBody, str } from "@/lib/api";
import { logActivity } from "@/lib/activity";

export const dynamic = "force-dynamic";

const STATUSES = ["pending", "active", "suspended"];

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await apiAdmin();
  if ("error" in auth) return fail(auth.error, auth.status);
  const { session } = auth;
  const { id } = await params;
  const body = await readBody(request);
  const status = str(body.status, 20);
  if (!STATUSES.includes(status)) return fail("Unknown account status.");

  const db = await getDb();
  const school = await db.prepare("SELECT * FROM schools WHERE id = ?").bind(id).first<{ id: string; name: string }>();
  if (!school) return fail("School not found.", 404);
  await db.prepare("UPDATE schools SET status = ? WHERE id = ?").bind(status, id).run();
  await logActivity({
    schoolId: id,
    userId: session.user.id,
    actorEmail: session.user.email,
    action: `school.${status}`,
    detail: `${school.name} marked ${status}`,
  });
  return ok({ message: `School ${status === "active" ? "approved" : status}.`, status });
}
