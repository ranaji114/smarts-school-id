import { getDb } from "@/lib/db";
import { apiAdmin } from "@/lib/auth";
import { fail, ok, readBody, str } from "@/lib/api";
import { logActivity } from "@/lib/activity";
import { deleteObject } from "@/lib/storage";

export const dynamic = "force-dynamic";

const STATUSES = ["pending", "active", "suspended"];

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await apiAdmin();
  if ("error" in auth) return fail(auth.error, auth.status);
  const { session } = auth;
  const { id } = await params;
  const body = await readBody(request);
  const status = str(body.status, 20);
  if (!STATUSES.includes(status)) return fail("Unknown account status.");

  const db = await getDb();
  const school = await db.prepare("SELECT * FROM schools WHERE id = ?").bind(id).first<{ id: string; name: string }>();
  if (!school) return fail("School not found.", 404);
  await db.prepare("UPDATE schools SET status = ? WHERE id = ?").bind(status, id).run();
  await logActivity({
    schoolId: id,
    userId: session.user.id,
    actorEmail: session.user.email,
    action: `school.${status}`,
    detail: `${school.name} marked ${status}`,
  });
  return ok({ message: `School ${status === "active" ? "approved" : status}.`, status });
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await apiAdmin();
  if ("error" in auth) return fail(auth.error, auth.status);
  const { session } = auth;
  const { id } = await params;
  const body = await readBody(request);

  const name = str(body.name, 140);
  if (name.length < 2) return fail("Enter a school name.");
  const status = STATUSES.includes(str(body.status, 20)) ? str(body.status, 20) : undefined;

  const db = await getDb();
  const school = await db.prepare("SELECT id FROM schools WHERE id = ?").bind(id).first<{ id: string }>();
  if (!school) return fail("School not found.", 404);

  if (status) {
    await db.prepare("UPDATE schools SET name = ?, status = ? WHERE id = ?").bind(name, status, id).run();
  } else {
    await db.prepare("UPDATE schools SET name = ? WHERE id = ?").bind(name, id).run();
  }

  await db
    .prepare(
      `INSERT INTO school_profiles (school_id, address, phone, email, website, principal_name, affiliation_no, academic_session)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(school_id) DO UPDATE SET
         address = excluded.address,
         phone = excluded.phone,
         email = excluded.email,
         website = excluded.website,
         principal_name = excluded.principal_name,
         affiliation_no = excluded.affiliation_no,
         academic_session = excluded.academic_session`,
    )
    .bind(
      id,
      str(body.address, 300) || null,
      str(body.phone, 40) || null,
      str(body.email, 180) || null,
      str(body.website, 180) || null,
      str(body.principalName, 120) || null,
      str(body.affiliationNo, 80) || null,
      str(body.academicSession, 40) || null,
    )
    .run();

  await logActivity({
    schoolId: id,
    userId: session.user.id,
    actorEmail: session.user.email,
    action: "school.updated",
    detail: `Admin updated ${name}`,
  });
  return ok({ message: "School updated." });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await apiAdmin();
  if ("error" in auth) return fail(auth.error, auth.status);
  const { session } = auth;
  const { id } = await params;

  const db = await getDb();
  const school = await db.prepare("SELECT id, name FROM schools WHERE id = ?").bind(id).first<{ id: string; name: string }>();
  if (!school) return fail("School not found.", 404);

  const [profile, photos, docs] = await Promise.all([
    db.prepare("SELECT logo_key FROM school_profiles WHERE school_id = ?").bind(id).first<{ logo_key: string | null }>(),
    db.prepare("SELECT photo_key FROM students WHERE school_id = ? AND photo_key IS NOT NULL").bind(id).all<{ photo_key: string }>(),
    db.prepare("SELECT file_key FROM generated_documents WHERE school_id = ?").bind(id).all<{ file_key: string }>(),
  ]);
  const fileKeys = [
    profile?.logo_key,
    ...(photos.results ?? []).map((r) => r.photo_key),
    ...(docs.results ?? []).map((r) => r.file_key),
  ].filter((k): k is string => Boolean(k));
  for (const key of fileKeys) {
    try {
      await deleteObject(key);
    } catch {
      /* best-effort file cleanup */
    }
  }

  await db.batch([
    db.prepare("DELETE FROM sessions WHERE school_id = ?").bind(id),
    db.prepare("DELETE FROM password_resets WHERE user_id IN (SELECT id FROM users WHERE school_id = ?)").bind(id),
    db.prepare("DELETE FROM document_items WHERE school_id = ?").bind(id),
    db.prepare("DELETE FROM generated_documents WHERE school_id = ?").bind(id),
    db.prepare("DELETE FROM examination_subjects WHERE school_id = ?").bind(id),
    db.prepare("DELETE FROM examinations WHERE school_id = ?").bind(id),
    db.prepare("DELETE FROM custom_templates WHERE school_id = ?").bind(id),
    db.prepare("DELETE FROM students WHERE school_id = ?").bind(id),
    db.prepare("DELETE FROM school_profiles WHERE school_id = ?").bind(id),
    db.prepare("DELETE FROM users WHERE school_id = ?").bind(id),
    db.prepare("DELETE FROM schools WHERE id = ?").bind(id),
  ]);

  await logActivity({
    schoolId: null,
    userId: session.user.id,
    actorEmail: session.user.email,
    action: "school.deleted",
    detail: `Deleted school ${school.name} (${id})`,
  });
  return ok({ message: "School and all related data deleted." });
}
