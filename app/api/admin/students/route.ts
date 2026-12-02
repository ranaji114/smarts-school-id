import { getDb, newId, now } from "@/lib/db";
import { apiAdmin } from "@/lib/auth";
import { fail, isISODate, ok, readBody, str } from "@/lib/api";
import { logActivity } from "@/lib/activity";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const auth = await apiAdmin();
  if ("error" in auth) return fail(auth.error, auth.status);
  const { session } = auth;
  const body = await readBody(request);

  const schoolId = str(body.schoolId, 80);
  const fullName = str(body.fullName, 140);
  const admissionNo = str(body.admissionNo, 60);
  const dob = str(body.dob, 20);

  if (!schoolId) return fail("Select a school.");
  if (fullName.length < 2) return fail("Enter the student's full name.");
  if (!admissionNo) return fail("Admission number is required.");
  if (dob && !isISODate(dob)) return fail("Date of birth must be YYYY-MM-DD.");

  const db = await getDb();
  const school = await db.prepare("SELECT id FROM schools WHERE id = ?").bind(schoolId).first();
  if (!school) return fail("School not found.", 404);

  const dup = await db
    .prepare("SELECT id FROM students WHERE school_id = ? AND admission_no = ?")
    .bind(schoolId, admissionNo)
    .first();
  if (dup) return fail("A student with this admission number already exists in this school.", 409);

  const id = newId();
  const ts = now();
  await db
    .prepare(
      `INSERT INTO students (id, school_id, full_name, father_name, mother_name, admission_no, roll_no, class, section, dob, gender, blood_group, phone, parent_phone, address, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      id,
      schoolId,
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
      ts,
      ts,
    )
    .run();

  await logActivity({
    schoolId,
    userId: session.user.id,
    actorEmail: session.user.email,
    action: "student.created",
    detail: `Admin added student ${fullName} (${admissionNo})`,
  });
  return ok({ id, message: "Student added." });
}
