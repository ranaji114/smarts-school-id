import { getDb, newId, now } from "@/lib/db";
import { apiSchool } from "@/lib/auth";
import { fail, ok, readBody } from "@/lib/api";
import { mapStudentBody, validateStudent } from "@/lib/students";
import { logActivity } from "@/lib/activity";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const auth = await apiSchool();
  if ("error" in auth) return fail(auth.error, auth.status);
  const { session } = auth;
  const body = await readBody(request);
  const input = mapStudentBody(body);
  const errors = validateStudent(input);
  if (errors.length) return fail(errors[0], 422, { errors });

  const schoolId = session.user.school_id;
  const db = await getDb();
  const duplicate = await db
    .prepare("SELECT id FROM students WHERE school_id = ? AND admission_no = ?")
    .bind(schoolId, input.admissionNo)
    .first();
  if (duplicate) return fail(`Admission number ${input.admissionNo} already exists for another student.`, 409);

  const id = newId();
  const createdAt = now();
  await db
    .prepare(
      `INSERT INTO students (id, school_id, full_name, father_name, mother_name, admission_no, roll_no, class, section, dob, gender, blood_group, phone, parent_phone, address, photo_key, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      id, schoolId, input.fullName, input.fatherName || null, input.motherName || null, input.admissionNo,
      input.rollNo || null, input.className || null, input.section || null, input.dob || null,
      input.gender || null, input.bloodGroup || null, input.phone || null, input.parentPhone || null,
      input.address || null, input.photoKey, createdAt, createdAt,
    )
    .run();
  await logActivity({
    schoolId,
    userId: session.user.id,
    actorEmail: session.user.email,
    action: "student.created",
    detail: `${input.fullName} (${input.admissionNo})`,
  });
  return ok({ id, message: "Student added successfully." });
}
