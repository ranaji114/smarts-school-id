import { getDb, getEnv, newId, now } from "@/lib/db";
import { apiAdmin } from "@/lib/auth";
import { fail, ok, readBody, str } from "@/lib/api";
import { randomToken, sha256Hex } from "@/lib/auth-crypto";
import { logActivity } from "@/lib/activity";

export const dynamic = "force-dynamic";

/**
 * Issues a one-time password reset link for a school user. Administrators can
 * share it through their usual trusted channel when email delivery is not set up.
 */
export async function POST(request: Request) {
  const auth = await apiAdmin();
  if ("error" in auth) return fail(auth.error, auth.status);
  const { session } = auth;
  const body = await readBody(request);
  const userId = str(body.userId, 80);
  const schoolId = str(body.schoolId, 80);

  const db = await getDb();
  const env = await getEnv();
  const user = userId
    ? await db
        .prepare("SELECT id, email, school_id FROM users WHERE id = ? AND role = 'school'")
        .bind(userId)
        .first<{ id: string; email: string; school_id: string }>()
    : await db
        .prepare("SELECT id, email, school_id FROM users WHERE school_id = ? AND role = 'school' ORDER BY created_at ASC")
        .bind(schoolId)
        .first<{ id: string; email: string; school_id: string }>();
  if (!user) return fail("School user not found.", 404);

  const token = randomToken(32);
  await db
    .prepare("INSERT INTO password_resets (id, user_id, token_hash, expires_at, created_at) VALUES (?, ?, ?, ?, ?)")
    .bind(newId(), user.id, await sha256Hex(token), new Date(Date.now() + 60 * 60 * 1000).toISOString(), now())
    .run();

  const origin = env.APP_ORIGIN || new URL(request.url).origin;
  await logActivity({
    schoolId: user.school_id,
    userId: session.user.id,
    actorEmail: session.user.email,
    action: "admin.reset_link_issued",
    detail: user.email,
  });
  return ok({ link: `${origin}/reset/${token}`, email: user.email, expiresInMinutes: 60 });
}
