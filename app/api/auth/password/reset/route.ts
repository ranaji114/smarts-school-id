import { getDb, now } from "@/lib/db";
import { fail, ok, readBody, str } from "@/lib/api";
import { hashPassword, sha256Hex } from "@/lib/auth-crypto";
import { logActivity } from "@/lib/activity";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = await readBody(request);
  const token = str(body.token, 200);
  const password = String(body.password ?? "");
  if (!token) return fail("This reset link is invalid.");
  if (password.length < 8) return fail("Password must be at least 8 characters long.");

  const db = await getDb();
  const tokenHash = await sha256Hex(token);
  const record = await db
    .prepare("SELECT * FROM password_resets WHERE token_hash = ?")
    .bind(tokenHash)
    .first<{ id: string; user_id: string; expires_at: string; used_at: string | null }>();
  if (!record) return fail("This reset link is invalid or has already been used.", 400);
  if (record.used_at) return fail("This reset link has already been used.", 400);
  if (new Date(record.expires_at).getTime() < Date.now()) return fail("This reset link has expired. Request a new one.", 400);

  const hash = await hashPassword(password);
  await db.batch([
    db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").bind(hash, record.user_id),
    db.prepare("UPDATE password_resets SET used_at = ? WHERE id = ?").bind(now(), record.id),
    db.prepare("DELETE FROM sessions WHERE user_id = ?").bind(record.user_id),
  ]);

  const user = await db.prepare("SELECT email, school_id FROM users WHERE id = ?").bind(record.user_id).first<{
    email: string;
    school_id: string | null;
  }>();
  await logActivity({
    schoolId: user?.school_id ?? null,
    actorEmail: user?.email ?? null,
    action: "auth.password_reset",
    detail: "Password changed via reset link",
  });
  return ok({ redirect: "/login" });
}
