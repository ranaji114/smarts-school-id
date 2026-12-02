import { getDb, newId, now } from "@/lib/db";
import { apiAdmin } from "@/lib/auth";
import { fail, isEmail, ok, readBody, str } from "@/lib/api";
import { hashPassword } from "@/lib/auth-crypto";
import { logActivity } from "@/lib/activity";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const auth = await apiAdmin();
  if ("error" in auth) return fail(auth.error, auth.status);
  const { session } = auth;
  const body = await readBody(request);

  const email = str(body.email, 180).toLowerCase();
  const fullName = str(body.fullName, 120) || "User";
  const password = String(body.password ?? "");
  const role = str(body.role, 20) === "super_admin" ? "super_admin" : "school";
  const schoolId = role === "super_admin" ? null : str(body.schoolId, 80) || null;

  if (!isEmail(email)) return fail("Enter a valid email address.");
  if (password.length < 8) return fail("Password must be at least 8 characters.");
  if (role === "school" && !schoolId) return fail("Select a school for a school user.");

  const db = await getDb();
  const existing = await db.prepare("SELECT id FROM users WHERE email = ?").bind(email).first();
  if (existing) return fail("A user with this email already exists.", 409);

  if (schoolId) {
    const school = await db.prepare("SELECT id FROM schools WHERE id = ?").bind(schoolId).first();
    if (!school) return fail("Selected school does not exist.", 404);
  }

  const id = newId();
  const hash = await hashPassword(password);
  await db
    .prepare(
      "INSERT INTO users (id, email, password_hash, role, school_id, full_name, status, created_at) VALUES (?, ?, ?, ?, ?, ?, 'active', ?)",
    )
    .bind(id, email, hash, role, schoolId, fullName, now())
    .run();

  await logActivity({
    schoolId,
    userId: session.user.id,
    actorEmail: session.user.email,
    action: "user.created",
    detail: `Admin created ${role} user ${email}`,
  });

  return ok({ id, message: "User created." });
}
