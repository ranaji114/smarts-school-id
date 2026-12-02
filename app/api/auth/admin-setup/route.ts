import { getDb, getEnv, newId, now } from "@/lib/db";
import { fail, isEmail, ok, readBody, str } from "@/lib/api";
import { hashPassword } from "@/lib/auth-crypto";
import { createSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** First-run administrator creation, protected by ADMIN_SETUP_TOKEN. */
export async function POST(request: Request) {
  const body = await readBody(request);
  const email = str(body.email, 180).toLowerCase();
  const password = String(body.password ?? "");
  const setupToken = str(body.setupToken, 200);

  const env = await getEnv();
  const db = await getDb();
  const existing = await db
    .prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'super_admin'")
    .first<{ c: number }>();
  if ((existing?.c ?? 0) > 0) return fail("An administrator account already exists. Sign in instead.", 409);
  if (!env.ADMIN_SETUP_TOKEN) {
    return fail(
      "Administrator setup is not enabled. Set the ADMIN_SETUP_TOKEN environment variable (or ADMIN_EMAIL and ADMIN_PASSWORD) and restart the app.",
      503,
    );
  }
  if (setupToken !== env.ADMIN_SETUP_TOKEN) return fail("Invalid setup token.", 403);
  if (!isEmail(email)) return fail("Enter a valid email address.");
  if (password.length < 10) return fail("Use a password of at least 10 characters for the administrator account.");

  const id = newId();
  const hash = await hashPassword(password);
  await db
    .prepare(
      "INSERT INTO users (id, email, password_hash, role, school_id, full_name, status, created_at) VALUES (?, ?, ?, 'super_admin', NULL, ?, 'active', ?)",
    )
    .bind(id, email, hash, "Platform Administrator", now())
    .run();
  await createSession(id, null);
  return ok({ redirect: "/admin" });
}
