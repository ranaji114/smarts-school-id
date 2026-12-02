import { getDb, now } from "@/lib/db";
import { fail, isEmail, ok, readBody, str } from "@/lib/api";
import { verifyPassword } from "@/lib/auth-crypto";
import { createSession } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import type { UserRow } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = await readBody(request);
  const email = str(body.email, 180).toLowerCase();
  const password = String(body.password ?? "");
  const adminOnly = body.adminOnly === true;

  if (!isEmail(email) || !password) return fail("Enter your email address and password.");

  const db = await getDb();
  const user = await db.prepare("SELECT * FROM users WHERE email = ?").bind(email).first<UserRow>();
  const genericError = "Incorrect email address or password.";
  if (!user) return fail(genericError, 401);
  const valid = await verifyPassword(password, (user as unknown as { password_hash: string }).password_hash);
  if (!valid) return fail(genericError, 401);
  if (user.status !== "active") return fail("This user account has been disabled.", 403);
  if (adminOnly && user.role !== "super_admin") return fail(genericError, 401);
  if (!adminOnly && user.role === "super_admin") return ok({ redirect: "/admin" });

  if (user.school_id) {
    const school = await db.prepare("SELECT status FROM schools WHERE id = ?").bind(user.school_id).first<{ status: string }>();
    if (school?.status === "suspended") {
      return fail("This school account has been suspended. Please contact the platform administrator.", 403);
    }
  }

  await db.prepare("UPDATE users SET last_login_at = ? WHERE id = ?").bind(now(), user.id).run();
  await createSession(user.id, user.school_id);
  await logActivity({
    schoolId: user.school_id,
    userId: user.id,
    actorEmail: email,
    action: "auth.login",
    detail: user.role === "super_admin" ? "Administrator signed in" : "School signed in",
  });
  return ok({ redirect: user.role === "super_admin" ? "/admin" : "/dashboard" });
}
