import { getDb, newId, now } from "@/lib/db";
import { apiSchool } from "@/lib/auth";
import { fail, ok, readBody, str } from "@/lib/api";
import { logActivity } from "@/lib/activity";

export const dynamic = "force-dynamic";

interface SubjectInput {
  subject?: unknown;
  exam_date?: unknown;
  start_time?: unknown;
  end_time?: unknown;
}

export async function POST(request: Request) {
  const auth = await apiSchool();
  if ("error" in auth) return fail(auth.error, auth.status);
  const { session } = auth;
  const body = await readBody(request);
  const name = str(body.name, 140);
  if (name.length < 2) return fail("Examination name is required.");

  const schoolId = session.user.school_id;
  const db = await getDb();
  const examId = newId();
  const createdAt = now();
  await db
    .prepare(
      `INSERT INTO examinations (id, school_id, name, session, class, start_date, end_date, centre, instructions, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      examId, schoolId, name,
      str(body.session, 40) || session.profile?.academic_session || null,
      str(body.className, 40) || null,
      str(body.startDate, 20) || null,
      str(body.endDate, 20) || null,
      str(body.centre, 160) || null,
      str(body.instructions, 2000) || null,
      createdAt,
    )
    .run();

  const subjects = Array.isArray(body.subjects) ? (body.subjects as SubjectInput[]) : [];
  const clean = subjects
    .map((s) => ({
      subject: str(s.subject, 100),
      exam_date: str(s.exam_date, 20) || null,
      start_time: str(s.start_time, 20) || null,
      end_time: str(s.end_time, 20) || null,
    }))
    .filter((s) => s.subject);
  if (clean.length) {
    const stmt = db.prepare(
      "INSERT INTO examination_subjects (id, examination_id, school_id, subject, exam_date, start_time, end_time) VALUES (?, ?, ?, ?, ?, ?, ?)",
    );
    await db.batch(clean.map((s) => stmt.bind(newId(), examId, schoolId, s.subject, s.exam_date, s.start_time, s.end_time)));
  }

  await logActivity({
    schoolId,
    userId: session.user.id,
    actorEmail: session.user.email,
    action: "exam.created",
    detail: name,
  });
  return ok({ id: examId, message: "Examination created." });
}
