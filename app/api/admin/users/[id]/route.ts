import { getDb } from "@/lib/db";
import { apiAdmin } from "@/lib/auth";
import { fail, isEmail, ok, readBody, str } from "@/lib/api";
import { hashPassword } from "@/lib/auth-crypto";
import { logActivity } from "@/lib/activity";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await apiAdmin();
  if ("error" in auth) return fail(auth.error, auth.status);
  const { session } = auth;
  const { id } = await params;
  const body = await readBody(request);
  const action = str(body.action, 30);
  const status = str(body.status, 20);

  const db = await getDb();
  const target = await db
    .prepare("SELECT id, email, school_id, role, status FROM users WHERE id = ?")
    .bind(id)
    .first<{ id: string; email: string; school_id: string | null; role: string; status: string }>();
  if (!target) return fail("User not found.", 404);

  if (action === "force_logout") {
    await db.prepare("DELETE FROM sessions WHERE user_id = ?").bind(id).run();
    await logActivity({
      schoolId: target.school_id,
      userId: session.user.id,
      actorEmail: session.user.email,
      action: "user.force_logout",
      detail: `Terminated sessions for ${target.email}`,
    });
    return ok({ message: "All active sessions terminated." });
  }

  if (status === "active" || status === "disabled") {
    if (target.id === session.user.id && status === "disabled") {
      return fail("You cannot disable your own administrator account.");
    }
    await db.prepare("UPDATE users SET status = ? WHERE id = ?").bind(status, id).run();
    if (status === "disabled") {
      await db.prepare("DELETE FROM sessions WHERE user_id = ?").bind(id).run();
    }
    await logActivity({
      schoolId: target.school_id,
      userId: session.user.id,
      actorEmail: session.user.email,
      action: `user.${status}`,
      detail: `${target.email} marked ${status}`,
    });
    return ok({ message: `User ${status}.`, status });
  }

  return fail("Invalid user action.");
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await apiAdmin();
  if ("error" in auth) return fail(auth.error, auth.status);
  const { session } = auth;
  const { id } = await params;

  if (id === session.user.id) {
    return fail("You cannot delete your own administrator account.");
  }

  const db = await getDb();
  const target = await db
    .prepare("SELECT id, email, school_id FROM users WHERE id = ?")
    .bind(id)
    .first<{ id: string; email: string; school_id: string | null }>();
  if (!target) return fail("User not found.", 404);

  await db.batch([
    db.prepare("DELETE FROM sessions WHERE user_id = ?").bind(id),
    db.prepare("DELETE FROM password_resets WHERE user_id = ?").bind(id),
    db.prepare("DELETE FROM users WHERE id = ?").bind(id),
  ]);

  await logActivity({
    schoolId: target.school_id,
    userId: session.user.id,
    actorEmail: session.user.email,
    action: "user.deleted",
    detail: `Deleted user ${target.email}`,
  });
  return ok({ message: "User deleted." });
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await apiAdmin();
  if ("error" in auth) return fail(auth.error, auth.status);
  const { session } = auth;
  const { id } = await params;
  const body = await readBody(request);

  const email = str(body.email, 180).toLowerCase();
  const fullName = str(body.fullName, 120);
  const role = str(body.role, 20) === "super_admin" ? "super_admin" : "school";
  const schoolId = role === "super_admin" ? null : str(body.schoolId, 80) || null;
  const newPassword = String(body.password ?? "");

  if (!isEmail(email)) return fail("Enter a valid email address.");
  if (role === "school" && !schoolId) return fail("Select a school for a school user.");
  if (newPassword && newPassword.length < 8) return fail("New password must be at least 8 characters.");
  if (id === session.user.id && role !== "super_admin") {
    return fail("You cannot downgrade your own administrator role.");
  }

  const db = await getDb();
  const target = await db.prepare("SELECT id, email FROM users WHERE id = ?").bind(id).first<{ id: string; email: string }>();
  if (!target) return fail("User not found.", 404);

  const dup = await db.prepare("SELECT id FROM users WHERE email = ? AND id != ?").bind(email, id).first();
  if (dup) return fail("Another user already uses this email.", 409);

  if (newPassword) {
    const hash = await hashPassword(newPassword);
    await db
      .prepare("UPDATE users SET email = ?, full_name = ?, role = ?, school_id = ?, password_hash = ? WHERE id = ?")
      .bind(email, fullName || null, role, schoolId, hash, id)
      .run();
  } else {
    await db
      .prepare("UPDATE users SET email = ?, full_name = ?, role = ?, school_id = ? WHERE id = ?")
      .bind(email, fullName || null, role, schoolId, id)
      .run();
  }

  await logActivity({
    schoolId,
    userId: session.user.id,
    actorEmail: session.user.email,
    action: "user.updated",
    detail: `Updated user ${email}`,
  });
  return ok({ message: "User updated." });
}
