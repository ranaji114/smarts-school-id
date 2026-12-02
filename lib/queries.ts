import { getDb } from "./db";
import type {
  CustomTemplateRow,
  DocumentRow,
  ExaminationRow,
  SchoolProfileRow,
  SchoolRow,
  StudentRow,
} from "./types";

export async function getSchoolProfile(schoolId: string): Promise<SchoolProfileRow | null> {
  const db = await getDb();
  return db.prepare("SELECT * FROM school_profiles WHERE school_id = ?").bind(schoolId).first<SchoolProfileRow>();
}

export async function listStudents(
  schoolId: string,
  opts: { search?: string; className?: string; section?: string; limit?: number; offset?: number } = {},
): Promise<{ students: StudentRow[]; total: number }> {
  const db = await getDb();
  const where: string[] = ["school_id = ?"];
  const params: unknown[] = [schoolId];
  if (opts.search) {
    where.push("(full_name LIKE ? OR admission_no LIKE ? OR roll_no LIKE ?)");
    const like = `%${opts.search}%`;
    params.push(like, like, like);
  }
  if (opts.className) {
    where.push("class = ?");
    params.push(opts.className);
  }
  if (opts.section) {
    where.push("section = ?");
    params.push(opts.section);
  }
  const clause = where.join(" AND ");
  const totalRow = await db
    .prepare(`SELECT COUNT(*) AS c FROM students WHERE ${clause}`)
    .bind(...params)
    .first<{ c: number }>();
  const limit = opts.limit ?? 50;
  const offset = opts.offset ?? 0;
  const students = await db
    .prepare(`SELECT * FROM students WHERE ${clause} ORDER BY full_name ASC LIMIT ? OFFSET ?`)
    .bind(...params, limit, offset)
    .all<StudentRow>();
  return { students: students.results ?? [], total: totalRow?.c ?? 0 };
}

export async function getStudentsByIds(schoolId: string, ids: string[]): Promise<StudentRow[]> {
  if (ids.length === 0) return [];
  const db = await getDb();
  const placeholders = ids.map(() => "?").join(",");
  const rows = await db
    .prepare(`SELECT * FROM students WHERE school_id = ? AND id IN (${placeholders}) ORDER BY full_name ASC`)
    .bind(schoolId, ...ids)
    .all<StudentRow>();
  return rows.results ?? [];
}

export async function getStudent(schoolId: string, id: string): Promise<StudentRow | null> {
  const db = await getDb();
  return db
    .prepare("SELECT * FROM students WHERE school_id = ? AND id = ?")
    .bind(schoolId, id)
    .first<StudentRow>();
}

export async function listClasses(schoolId: string): Promise<{ class: string; section: string }[]> {
  const db = await getDb();
  const rows = await db
    .prepare(
      "SELECT DISTINCT class, section FROM students WHERE school_id = ? AND class IS NOT NULL ORDER BY class, section",
    )
    .bind(schoolId)
    .all<{ class: string; section: string }>();
  return (rows.results ?? []).filter((r) => r.class);
}

export async function listExaminations(schoolId: string): Promise<ExaminationRow[]> {
  const db = await getDb();
  const rows = await db
    .prepare("SELECT * FROM examinations WHERE school_id = ? ORDER BY created_at DESC")
    .bind(schoolId)
    .all<ExaminationRow>();
  return rows.results ?? [];
}

export async function getExamination(schoolId: string, id: string) {
  const db = await getDb();
  const exam = await db
    .prepare("SELECT * FROM examinations WHERE school_id = ? AND id = ?")
    .bind(schoolId, id)
    .first<ExaminationRow>();
  if (!exam) return null;
  const subjects = await db
    .prepare("SELECT * FROM examination_subjects WHERE school_id = ? AND examination_id = ? ORDER BY exam_date ASC")
    .bind(schoolId, id)
    .all<{ id: string; subject: string; exam_date: string | null; start_time: string | null; end_time: string | null }>();
  return { exam, subjects: subjects.results ?? [] };
}

export async function listDocuments(
  schoolId: string | null,
  opts: { type?: string; search?: string; limit?: number; offset?: number } = {},
): Promise<{ documents: (DocumentRow & { school_name?: string })[]; total: number }> {
  const db = await getDb();
  const where: string[] = [];
  const params: unknown[] = [];
  if (schoolId) {
    where.push("d.school_id = ?");
    params.push(schoolId);
  }
  if (opts.type) {
    where.push("d.type = ?");
    params.push(opts.type);
  }
  if (opts.search) {
    where.push("(d.title LIKE ? OR s.name LIKE ?)");
    const like = `%${opts.search}%`;
    params.push(like, like);
  }
  const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const totalRow = await db
    .prepare(`SELECT COUNT(*) AS c FROM generated_documents d JOIN schools s ON s.id = d.school_id ${clause}`)
    .bind(...params)
    .first<{ c: number }>();
  const limit = opts.limit ?? 25;
  const offset = opts.offset ?? 0;
  const rows = await db
    .prepare(
      `SELECT d.*, s.name AS school_name FROM generated_documents d
       JOIN schools s ON s.id = d.school_id
       ${clause} ORDER BY d.created_at DESC LIMIT ? OFFSET ?`,
    )
    .bind(...params, limit, offset)
    .all<DocumentRow & { school_name: string }>();
  return { documents: rows.results ?? [], total: totalRow?.c ?? 0 };
}

export async function getDocument(id: string): Promise<(DocumentRow & { school_name: string }) | null> {
  const db = await getDb();
  return db
    .prepare(
      `SELECT d.*, s.name AS school_name FROM generated_documents d
       JOIN schools s ON s.id = d.school_id WHERE d.id = ?`,
    )
    .bind(id)
    .first<DocumentRow & { school_name: string }>();
}

export async function listCustomTemplates(schoolId: string, kind?: "id" | "admit"): Promise<CustomTemplateRow[]> {
  const db = await getDb();
  const rows = kind
    ? await db
        .prepare("SELECT * FROM custom_templates WHERE school_id = ? AND kind = ? ORDER BY updated_at DESC")
        .bind(schoolId, kind)
        .all<CustomTemplateRow>()
    : await db
        .prepare("SELECT * FROM custom_templates WHERE school_id = ? ORDER BY updated_at DESC")
        .bind(schoolId)
        .all<CustomTemplateRow>();
  return rows.results ?? [];
}

export async function getCustomTemplate(schoolId: string, id: string): Promise<CustomTemplateRow | null> {
  const db = await getDb();
  return db
    .prepare("SELECT * FROM custom_templates WHERE school_id = ? AND id = ?")
    .bind(schoolId, id)
    .first<CustomTemplateRow>();
}

export async function schoolStats(schoolId: string) {
  const db = await getDb();
  const [students, idCards, admitCards, docs] = await db.batch([
    db.prepare("SELECT COUNT(*) AS c FROM students WHERE school_id = ?").bind(schoolId),
    db.prepare("SELECT COUNT(*) AS c FROM generated_documents WHERE school_id = ? AND type = 'id_card'").bind(schoolId),
    db.prepare("SELECT COUNT(*) AS c FROM generated_documents WHERE school_id = ? AND type = 'admit_card'").bind(schoolId),
    db.prepare("SELECT COUNT(*) AS c FROM generated_documents WHERE school_id = ?").bind(schoolId),
  ]);
  const pick = (r: unknown) => (r as { results?: { c: number }[] })?.results?.[0]?.c ?? 0;
  return { students: pick(students), idCards: pick(idCards), admitCards: pick(admitCards), documents: pick(docs) };
}

export async function recentDocuments(schoolId: string, limit = 5) {
  const db = await getDb();
  const rows = await db
    .prepare("SELECT * FROM generated_documents WHERE school_id = ? ORDER BY created_at DESC LIMIT ?")
    .bind(schoolId, limit)
    .all<DocumentRow>();
  return rows.results ?? [];
}

export async function recentActivity(schoolId: string | null, limit = 8) {
  const db = await getDb();
  const rows = schoolId
    ? await db
        .prepare("SELECT * FROM activity_logs WHERE school_id = ? ORDER BY created_at DESC LIMIT ?")
        .bind(schoolId, limit)
        .all<{ id: string; action: string; detail: string | null; created_at: string; actor_email: string | null }>()
    : await db
        .prepare("SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT ?")
        .bind(limit)
        .all<{ id: string; action: string; detail: string | null; created_at: string; actor_email: string | null }>();
  return rows.results ?? [];
}

export async function adminStats() {
  const db = await getDb();
  const schoolCounts = await db
    .prepare("SELECT status, COUNT(*) AS c FROM schools GROUP BY status")
    .all<{ status: string; c: number }>();
  const counts: Record<string, number> = {};
  for (const row of schoolCounts.results ?? []) counts[row.status] = row.c;
  const totals = await db.batch([
    db.prepare("SELECT COUNT(*) AS c FROM students"),
    db.prepare("SELECT COUNT(*) AS c FROM generated_documents WHERE type = 'id_card'"),
    db.prepare("SELECT COUNT(*) AS c FROM generated_documents WHERE type = 'admit_card'"),
    db.prepare("SELECT COUNT(*) AS c FROM generated_documents"),
    db.prepare("SELECT COALESCE(SUM(student_count), 0) AS c FROM generated_documents"),
  ]);
  const pick = (r: unknown) => (r as { results?: { c: number }[] })?.results?.[0]?.c ?? 0;
  return {
    totalSchools: Object.values(counts).reduce((a, b) => a + b, 0),
    activeSchools: counts.active ?? 0,
    pendingSchools: counts.pending ?? 0,
    suspendedSchools: counts.suspended ?? 0,
    totalStudents: pick(totals[0]),
    totalIdCards: pick(totals[1]),
    totalAdmitCards: pick(totals[2]),
    totalDocuments: pick(totals[3]),
    totalCardPrints: pick(totals[4]),
  };
}

export async function listSchools(
  search?: string,
  status?: string,
): Promise<(SchoolRow & { students: number; documents: number; email: string | null; phone: string | null; last_activity: string | null })[]> {
  const db = await getDb();
  const where: string[] = [];
  const params: unknown[] = [];
  if (search) {
    where.push("(s.name LIKE ? OR p.email LIKE ?)");
    params.push(`%${search}%`, `%${search}%`);
  }
  if (status && ["pending", "active", "suspended"].includes(status)) {
    where.push("s.status = ?");
    params.push(status);
  }
  const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const rows = await db
    .prepare(
      `SELECT s.*, p.email, p.phone,
        (SELECT COUNT(*) FROM students st WHERE st.school_id = s.id) AS students,
        (SELECT COUNT(*) FROM generated_documents d WHERE d.school_id = s.id) AS documents,
        (SELECT MAX(a.created_at) FROM activity_logs a WHERE a.school_id = s.id) AS last_activity
       FROM schools s LEFT JOIN school_profiles p ON p.school_id = s.id
       ${clause} ORDER BY s.created_at DESC`,
    )
    .bind(...params)
    .all<SchoolRow & { students: number; documents: number; email: string | null; phone: string | null; last_activity: string | null }>();
  return rows.results ?? [];
}

export async function listAllUsers(search?: string) {
  const db = await getDb();
  const nowIso = new Date().toISOString();
  const params: unknown[] = [nowIso];
  let clause = "";
  if (search) {
    clause = "WHERE u.email LIKE ? OR u.full_name LIKE ? OR s.name LIKE ?";
    const like = `%${search}%`;
    params.push(like, like, like);
  }
  const rows = await db
    .prepare(
      `SELECT u.id, u.email, u.role, u.school_id, u.full_name, u.status, u.created_at, u.last_login_at,
              s.name AS school_name,
              (SELECT COUNT(*) FROM sessions sess WHERE sess.user_id = u.id AND sess.expires_at > ?) AS active_sessions
       FROM users u
       LEFT JOIN schools s ON s.id = u.school_id
       ${clause}
       ORDER BY u.created_at DESC`,
    )
    .bind(...params)
    .all<{
      id: string;
      email: string;
      role: string;
      school_id: string | null;
      full_name: string | null;
      status: string;
      created_at: string;
      last_login_at: string | null;
      school_name: string | null;
      active_sessions: number;
    }>();
  return rows.results ?? [];
}

export async function storageStats() {
  const db = await getDb();
  const row = await db
    .prepare("SELECT COUNT(*) AS files, COALESCE(SUM(size), 0) AS bytes FROM stored_files")
    .first<{ files: number; bytes: number }>();
  return { files: row?.files ?? 0, bytes: row?.bytes ?? 0 };
}

export async function listAllStudents(opts: { search?: string; schoolId?: string; limit?: number } = {}) {
  const db = await getDb();
  const where: string[] = [];
  const params: unknown[] = [];
  if (opts.schoolId) {
    where.push("st.school_id = ?");
    params.push(opts.schoolId);
  }
  if (opts.search) {
    where.push("(st.full_name LIKE ? OR st.admission_no LIKE ? OR st.roll_no LIKE ? OR s.name LIKE ?)");
    const like = `%${opts.search}%`;
    params.push(like, like, like, like);
  }
  const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const limit = opts.limit ?? 100;
  const rows = await db
    .prepare(
      `SELECT st.*, s.name AS school_name
       FROM students st
       JOIN schools s ON s.id = st.school_id
       ${clause}
       ORDER BY st.created_at DESC
       LIMIT ?`,
    )
    .bind(...params, limit)
    .all<StudentRow & { school_name: string }>();
  return rows.results ?? [];
}

export async function getSchoolById(id: string) {
  const db = await getDb();
  return db.prepare("SELECT * FROM schools WHERE id = ?").bind(id).first<SchoolRow>();
}
