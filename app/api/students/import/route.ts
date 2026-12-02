import { getDb, newId, now } from "@/lib/db";
import { apiSchool } from "@/lib/auth";
import { fail, ok, readBody } from "@/lib/api";
import { mapStudentBody, validateStudent, type StudentInput } from "@/lib/students";
import { logActivity } from "@/lib/activity";

export const dynamic = "force-dynamic";

interface ImportRow extends Partial<Record<keyof StudentInput, unknown>> {
  [key: string]: unknown;
}

/**
 * Bulk import: validates every row, rejects duplicates (existing or within the
 * upload) and inserts only clean records. Returns a per-row error report.
 */
export async function POST(request: Request) {
  const auth = await apiSchool();
  if ("error" in auth) return fail(auth.error, auth.status);
  const { session } = auth;
  const schoolId = session.user.school_id;

  const body = await readBody<{ rows?: ImportRow[] }>(request);
  const rows = Array.isArray(body.rows) ? body.rows : [];
  if (rows.length === 0) return fail("No rows found in the uploaded file.");
  if (rows.length > 2000) return fail("Please import at most 2000 students per file.");

  const db = await getDb();
  const existingRows = await db
    .prepare("SELECT admission_no FROM students WHERE school_id = ?")
    .bind(schoolId)
    .all<{ admission_no: string }>();
  const existing = new Set((existingRows.results ?? []).map((r) => r.admission_no.toLowerCase()));

  const errors: { row: number; message: string }[] = [];
  const seen = new Set<string>();
  const valid: StudentInput[] = [];
  const studentIds: string[] = [];

  rows.forEach((row, index) => {
    const input = mapStudentBody(row as Record<string, unknown>);
    const rowErrors = validateStudent(input);
    if (rowErrors.length) {
      errors.push({ row: index + 2, message: rowErrors[0] });
      return;
    }
    const key = input.admissionNo.toLowerCase();
    if (existing.has(key)) {
      errors.push({ row: index + 2, message: `Admission number ${input.admissionNo} already exists.` });
      return;
    }
    if (seen.has(key)) {
      errors.push({ row: index + 2, message: `Duplicate admission number ${input.admissionNo} within the file.` });
      return;
    }
    seen.add(key);
    valid.push(input);
  });

  if (valid.length > 0) {
    const createdAt = now();
    const stmt = db.prepare(
      `INSERT INTO students (id, school_id, full_name, father_name, mother_name, admission_no, roll_no, class, section, dob, gender, blood_group, phone, parent_phone, address, photo_key, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    const batchSize = 50;
    for (let i = 0; i < valid.length; i += batchSize) {
      const chunk = valid.slice(i, i + batchSize);
      const statements = chunk.map((input) => {
        const id = newId();
        studentIds.push(id);
        return stmt.bind(
          id, schoolId, input.fullName, input.fatherName || null, input.motherName || null, input.admissionNo,
          input.rollNo || null, input.className || null, input.section || null, input.dob || null,
          input.gender || null, input.bloodGroup || null, input.phone || null, input.parentPhone || null,
          input.address || null, input.photoKey, createdAt, createdAt,
        );
      });
      await db.batch(statements);
    }
  }

  await logActivity({
    schoolId,
    userId: session.user.id,
    actorEmail: session.user.email,
    action: "students.imported",
    detail: `${valid.length} imported, ${errors.length} skipped`,
  });

  return ok({
    imported: valid.length,
    skipped: errors.length,
    total: rows.length,
    errors: errors.slice(0, 100),
    message: `${valid.length} student${valid.length === 1 ? "" : "s"} imported. ${errors.length} row${errors.length === 1 ? "" : "s"} skipped.`,
  });
}
