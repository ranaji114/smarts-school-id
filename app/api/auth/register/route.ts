import { getDb, newId, now } from "@/lib/db";
import { fail, isEmail, ok, readBody, str } from "@/lib/api";
import { hashPassword } from "@/lib/auth-crypto";
import { createSession } from "@/lib/auth";
import { logActivity } from "@/lib/activity";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = await readBody(request);
  const schoolName = str(body.schoolName, 120);
  const fullName = str(body.fullName, 120);
  const email = str(body.email, 180).toLowerCase();
  const password = String(body.password ?? "");
  const phone = str(body.phone, 30);
  const address = str(body.address, 300);

  if (schoolName.length < 2) return fail("Please enter your school name.");
  if (!isEmail(email)) return fail("Please enter a valid email address.");
  if (password.length < 8) return fail("Password must be at least 8 characters long.");

  const db = await getDb();
  const existing = await db.prepare("SELECT id FROM users WHERE email = ?").bind(email).first();
  if (existing) return fail("An account with this email already exists. Try signing in instead.", 409);

  const schoolId = newId();
  const userId = newId();
  const createdAt = now();
  const passwordHash = await hashPassword(password);

  await db.batch([
    db.prepare("INSERT INTO schools (id, name, status, created_at) VALUES (?, ?, 'pending', ?)").bind(schoolId, schoolName, createdAt),
    db.prepare("INSERT INTO school_profiles (school_id, phone, email, address) VALUES (?, ?, ?, ?)").bind(schoolId, phone, email, address),
    db
      .prepare(
        "INSERT INTO users (id, email, password_hash, role, school_id, full_name, status, created_at) VALUES (?, ?, ?, 'school', ?, ?, 'active', ?)",
      )
      .bind(userId, email, passwordHash, schoolId, fullName, createdAt),
  ]);

  await logActivity({
    schoolId,
    userId,
    actorEmail: email,
    action: "school.registered",
    detail: schoolName,
  });
  await createSession(userId, schoolId);
  return ok({ redirect: "/dashboard" });
}
