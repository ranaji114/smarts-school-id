import { getDb } from "@/lib/db";
import { apiSchool } from "@/lib/auth";
import { fail, ok, readBody, str } from "@/lib/api";
import { deleteObject } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const auth = await apiSchool();
  if ("error" in auth) return fail(auth.error, auth.status);
  const { session } = auth;
  const body = await readBody(request);
  const logoKey = str(body.logoKey, 400);
  if (!logoKey || !logoKey.startsWith(`schools/${session.user.school_id}/logos/`)) {
    return fail("Invalid logo reference.");
  }

  const db = await getDb();
  const existing = await db
    .prepare("SELECT logo_key FROM school_profiles WHERE school_id = ?")
    .bind(session.user.school_id)
    .first<{ logo_key: string | null }>();
  await db
    .prepare(
      `INSERT INTO school_profiles (school_id, logo_key) VALUES (?, ?)
       ON CONFLICT(school_id) DO UPDATE SET logo_key = excluded.logo_key`,
    )
    .bind(session.user.school_id, logoKey)
    .run();
  if (existing?.logo_key && existing.logo_key !== logoKey) {
    try {
      await deleteObject(existing.logo_key);
    } catch {
      /* ignore cleanup errors */
    }
  }
  return ok({ message: "School logo saved." });
}
