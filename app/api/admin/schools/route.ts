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

  const name = str(body.name, 140);
  const status = ["pending", "active", "suspended"].includes(str(body.status, 20)) ? str(body.status, 20) : "active";
  const email = str(body.email, 180).toLowerCase();
  const phone = str(body.phone, 40) || null;
  const address = str(body.address, 300) || null;
  const password = String(body.password ?? "");
  const fullName = str(body.fullName, 120) || "School Administrator";

  if (name.length < 2) return fail("Enter a school name.");
  if (email && !isEmail(email)) return fail("Enter a valid email address.");
  if (email && password && password.length < 8) return fail("Password must be at least 8 characters.");

  const db = await getDb();
  if (email && password) {
    const existing = await db.prepare("SELECT id FROM users WHERE email = ?").bind(email).first();
    if (existing) return fail("A user with this email already exists.", 409);
  }

  const schoolId = newId();
  const ts = now();
  const stmts = [
    db.prepare("INSERT INTO schools (id, name, status, created_at) VALUES (?, ?, ?, ?)").bind(schoolId, name, status, ts),
    db
      .prepare("INSERT INTO school_profiles (school_id, address, phone, email, academic_session) VALUES (?, ?, ?, ?, ?)")
      .bind(schoolId, address, phone, email || null, "2025-26"),
  ];
  if (email && password) {
    const hash = await hashPassword(password);
    stmts.push(
      db
        .prepare(
          "INSERT INTO users (id, email, password_hash, role, school_id, full_name, status, created_at) VALUES (?, ?, ?, 'school', ?, ?, 'active', ?)",
        )
        .bind(newId(), email, hash, schoolId, fullName, ts),
    );
  }
  await db.batch(stmts);

  await logActivity({
    schoolId,
    userId: session.user.id,
    actorEmail: session.user.email,
    action: "school.created",
    detail: `Admin created school ${name}`,
  });

  return ok({ id: schoolId, message: "School created." });
}
