import { getDb, now } from "@/lib/db";
import { apiAdmin } from "@/lib/auth";
import { fail, isISODate, ok, readBody, str } from "@/lib/api";
import { logActivity } from "@/lib/activity";
import { deleteObject } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await apiAdmin();
  if ("error" in auth) return fail(auth.error, auth.status);
  const { session } = auth;
  const { id } = await params;
  const body = await readBody(request);

  const fullName = str(body.fullName, 140);
  const admissionNo = str(body.admissionNo, 60);
  const dob = str(body.dob, 20);
  if (fullName.length < 2) return fail("Enter the student's full name.");
  if (!admissionNo) return fail("Admission number is required.");
  if (dob && !isISODate(dob)) return fail("Date of birth must be YYYY-MM-DD.");

  const db = await getDb();
  const existing = await db.prepare("SELECT id, school_id FROM students WHERE id = ?").bind(id).first<{ id: string; school_id: string }>();
  if (!existing) return fail("Student not found.", 404);

  const dup = await db
    .prepare("SELECT id FROM students WHERE school_id = ? AND admission_no = ? AND id != ?")
    .bind(existing.school_id, admissionNo, id)
    .first();
  if (dup) return fail("Another student in this school already uses that admission number.", 409);

  await db
    .prepare(
      `UPDATE students SET full_name = ?, father_name = ?, mother_name = ?, admission_no = ?, roll_no = ?, class = ?, section = ?, dob = ?, gender = ?, blood_group = ?, phone = ?, parent_phone = ?, address = ?, updated_at = ?
       WHERE id = ?`,
    )
    .bind(
      fullName,
      str(body.fatherName, 140) || null,
      str(body.motherName, 140) || null,
      admissionNo,
      str(body.rollNo, 40) || null,
      str(body.className, 40) || null,
      str(body.section, 20) || null,
      dob || null,
      str(body.gender, 20) || null,
      str(body.bloodGroup, 10) || null,
      str(body.phone, 40) || null,
      str(body.parentPhone, 40) || null,
      str(body.address, 300) || null,
      now(),
      id,
    )
    .run();

  await logActivity({
    schoolId: existing.school_id,
    userId: session.user.id,
    actorEmail: session.user.email,
    action: "student.updated",
    detail: `Admin updated student ${fullName}`,
  });
  return ok({ message: "Student updated." });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await apiAdmin();
  if ("error" in auth) return fail(auth.error, auth.status);
  const { session } = auth;
  const { id } = await params;

  const db = await getDb();
  const existing = await db
    .prepare("SELECT id, school_id, full_name, photo_key FROM students WHERE id = ?")
    .bind(id)
    .first<{ id: string; school_id: string; full_name: string; photo_key: string | null }>();
  if (!existing) return fail("Student not found.", 404);

  if (existing.photo_key) {
    try {
      await deleteObject(existing.photo_key);
    } catch {
      /* best effort */
    }
  }
  await db.batch([
    db.prepare("DELETE FROM document_items WHERE student_id = ?").bind(id),
    db.prepare("DELETE FROM students WHERE id = ?").bind(id),
  ]);

  await logActivity({
    schoolId: existing.school_id,
    userId: session.user.id,
    actorEmail: session.user.email,
    action: "student.deleted",
    detail: `Admin deleted student ${existing.full_name}`,
  });
  return ok({ message: "Student deleted." });
}
