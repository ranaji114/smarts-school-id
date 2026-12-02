import { getDb, now } from "@/lib/db";
import { apiSchool } from "@/lib/auth";
import { fail, ok, readBody, str } from "@/lib/api";
import { logActivity } from "@/lib/activity";

export const dynamic = "force-dynamic";

export async function PUT(request: Request) {
  const auth = await apiSchool();
  if ("error" in auth) return fail(auth.error, auth.status);
  const { session } = auth;
  const body = await readBody(request);

  const name = str(body.name, 140);
  const address = str(body.address, 400);
  const phone = str(body.phone, 40);
  const email = str(body.email, 180).toLowerCase();
  const website = str(body.website, 200);
  const principalName = str(body.principalName, 120);
  const affiliationNo = str(body.affiliationNo, 80);
  const academicSession = str(body.academicSession, 40);

  if (name.length < 2) return fail("School name is required.");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return fail("Enter a valid school email address.");

  const db = await getDb();
  const schoolId = session.user.school_id;
  await db.batch([
    db.prepare("UPDATE schools SET name = ? WHERE id = ?").bind(name, schoolId),
    db
      .prepare(
        `INSERT INTO school_profiles (school_id, address, phone, email, website, principal_name, affiliation_no, academic_session)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(school_id) DO UPDATE SET
           address = excluded.address, phone = excluded.phone, email = excluded.email,
           website = excluded.website, principal_name = excluded.principal_name,
           affiliation_no = excluded.affiliation_no, academic_session = excluded.academic_session`,
      )
      .bind(schoolId, address, phone, email, website, principalName, affiliationNo, academicSession),
  ]);
  await logActivity({
    schoolId,
    userId: session.user.id,
    actorEmail: session.user.email,
    action: "school.profile_updated",
    detail: name,
  });
  return ok({ message: "School profile saved.", updatedAt: now() });
}
