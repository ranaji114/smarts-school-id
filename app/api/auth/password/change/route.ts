import { getDb } from "@/lib/db";
import { apiSchool } from "@/lib/auth";
import { fail, ok, readBody } from "@/lib/api";
import { hashPassword, verifyPassword } from "@/lib/auth-crypto";
import { logActivity } from "@/lib/activity";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const auth = await apiSchool();
  if ("error" in auth) return fail(auth.error, auth.status);
  const { session } = auth;
  const body = await readBody(request);
  const current = String(body.currentPassword ?? "");
  const next = String(body.newPassword ?? "");
  if (next.length < 8) return fail("New password must be at least 8 characters long.");

  const db = await getDb();
  const user = await db
    .prepare("SELECT * FROM users WHERE id = ?")
    .bind(session.user.id)
    .first<{ password_hash: string }>();
  if (!user) return fail("Account not found.", 404);
  const valid = await verifyPassword(current, user.password_hash);
  if (!valid) return fail("Your current password is incorrect.", 401);

  await db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").bind(await hashPassword(next), session.user.id).run();
  await logActivity({
    schoolId: session.user.school_id,
    userId: session.user.id,
    actorEmail: session.user.email,
    action: "auth.password_changed",
    detail: "Password updated from account settings",
  });
  return ok({ message: "Password updated." });
}
