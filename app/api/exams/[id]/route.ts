import { getDb, newId, now } from "@/lib/db";
import { apiSchool } from "@/lib/auth";
import { fail, ok, readBody, str } from "@/lib/api";
import { logActivity } from "@/lib/activity";
import type { ExaminationRow } from "@/lib/types";

export const dynamic = "force-dynamic";

interface SubjectInput {
  subject?: unknown;
  exam_date?: unknown;
  start_time?: unknown;
  end_time?: unknown;
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await apiSchool();
  if ("error" in auth) return fail(auth.error, auth.status);
  const { session } = auth;
  const { id } = await params;
  const schoolId = session.user.school_id;
  const db = await getDb();
  const exam = await db
    .prepare("SELECT * FROM examinations WHERE id = ? AND school_id = ?")
    .bind(id, schoolId)
    .first<ExaminationRow>();
  if (!exam) return fail("Examination not found.", 404);

  const body = await readBody(request);
  const name = str(body.name, 140);
  if (name.length < 2) return fail("Examination name is required.");

  await db
    .prepare(
      `UPDATE examinations SET name = ?, session = ?, class = ?, start_date = ?, end_date = ?, centre = ?, instructions = ? WHERE id = ? AND school_id = ?`,
    )
    .bind(
      name,
      str(body.session, 40) || null,
      str(body.className, 40) || null,
      str(body.startDate, 20) || null,
      str(body.endDate, 20) || null,
      str(body.centre, 160) || null,
      str(body.instructions, 2000) || null,
      id,
      schoolId,
    )
    .run();

  const subjects = Array.isArray(body.subjects) ? (body.subjects as SubjectInput[]) : null;
  if (subjects) {
    await db.prepare("DELETE FROM examination_subjects WHERE examination_id = ? AND school_id = ?").bind(id, schoolId).run();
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
      await db.batch(clean.map((s) => stmt.bind(newId(), id, schoolId, s.subject, s.exam_date, s.start_time, s.end_time)));
    }
  }

  await logActivity({
    schoolId,
    userId: session.user.id,
    actorEmail: session.user.email,
    action: "exam.updated",
    detail: name,
  });
  return ok({ message: "Examination updated." });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await apiSchool();
  if ("error" in auth) return fail(auth.error, auth.status);
  const { session } = auth;
  const { id } = await params;
  const schoolId = session.user.school_id;
  const db = await getDb();
  const exam = await db
    .prepare("SELECT * FROM examinations WHERE id = ? AND school_id = ?")
    .bind(id, schoolId)
    .first<ExaminationRow>();
  if (!exam) return fail("Examination not found.", 404);
  await db.batch([
    db.prepare("DELETE FROM examination_subjects WHERE examination_id = ? AND school_id = ?").bind(id, schoolId),
    db.prepare("DELETE FROM examinations WHERE id = ? AND school_id = ?").bind(id, schoolId),
  ]);
  await logActivity({
    schoolId,
    userId: session.user.id,
    actorEmail: session.user.email,
    action: "exam.deleted",
    detail: exam.name,
  });
  return ok({ message: "Examination deleted.", deletedAt: now() });
}
