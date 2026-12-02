import { getDb, now } from "@/lib/db";
import { apiSchool } from "@/lib/auth";
import { fail, ok, readBody } from "@/lib/api";
import { mapStudentBody, validateStudent } from "@/lib/students";
import { logActivity } from "@/lib/activity";
import { deleteObject } from "@/lib/storage";
import type { StudentRow } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await apiSchool();
  if ("error" in auth) return fail(auth.error, auth.status);
  const { session } = auth;
  const { id } = await params;
  const schoolId = session.user.school_id;
  const db = await getDb();
  const existing = await db
    .prepare("SELECT * FROM students WHERE id = ? AND school_id = ?")
    .bind(id, schoolId)
    .first<StudentRow>();
  if (!existing) return fail("Student not found.", 404);

  const body = await readBody(request);
  const input = mapStudentBody(body);
  const errors = validateStudent(input);
  if (errors.length) return fail(errors[0], 422, { errors });

  const duplicate = await db
    .prepare("SELECT id FROM students WHERE school_id = ? AND admission_no = ? AND id != ?")
    .bind(schoolId, input.admissionNo, id)
    .first();
  if (duplicate) return fail(`Admission number ${input.admissionNo} is already used by another student.`, 409);

  await db
    .prepare(
      `UPDATE students SET full_name = ?, father_name = ?, mother_name = ?, admission_no = ?, roll_no = ?, class = ?, section = ?,
        dob = ?, gender = ?, blood_group = ?, phone = ?, parent_phone = ?, address = ?, photo_key = ?, updated_at = ?
       WHERE id = ? AND school_id = ?`,
    )
    .bind(
      input.fullName, input.fatherName || null, input.motherName || null, input.admissionNo, input.rollNo || null,
      input.className || null, input.section || null, input.dob || null, input.gender || null,
      input.bloodGroup || null, input.phone || null, input.parentPhone || null, input.address || null,
      input.photoKey, now(), id, schoolId,
    )
    .run();

  if (existing.photo_key && existing.photo_key !== input.photoKey) {
    try {
      await deleteObject(existing.photo_key);
    } catch {
      /* orphan cleanup is best effort */
    }
  }

  await logActivity({
    schoolId,
    userId: session.user.id,
    actorEmail: session.user.email,
    action: "student.updated",
    detail: `${input.fullName} (${input.admissionNo})`,
  });
  return ok({ message: "Student updated." });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await apiSchool();
  if ("error" in auth) return fail(auth.error, auth.status);
  const { session } = auth;
  const { id } = await params;
  const schoolId = session.user.school_id;
  const db = await getDb();
  const existing = await db
    .prepare("SELECT * FROM students WHERE id = ? AND school_id = ?")
    .bind(id, schoolId)
    .first<StudentRow>();
  if (!existing) return fail("Student not found.", 404);

  await db.prepare("DELETE FROM students WHERE id = ? AND school_id = ?").bind(id, schoolId).run();
  if (existing.photo_key) {
    try {
      await deleteObject(existing.photo_key);
    } catch {
      /* ignore */
    }
  }
  await logActivity({
    schoolId,
    userId: session.user.id,
    actorEmail: session.user.email,
    action: "student.deleted",
    detail: `${existing.full_name} (${existing.admission_no})`,
  });
  return ok({ message: "Student deleted." });
}
