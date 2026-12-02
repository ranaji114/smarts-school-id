import { getDb, newId, now } from "./db";

export type ActivityInput = {
  schoolId?: string | null;
  userId?: string | null;
  actorEmail?: string | null;
  action: string;
  detail?: string | null;
};

/** Append-only platform activity trail. Never throws into request paths. */
export async function logActivity(input: ActivityInput): Promise<void> {
  try {
    const db = await getDb();
    await db
      .prepare(
        "INSERT INTO activity_logs (id, school_id, user_id, actor_email, action, detail, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
      )
      .bind(
        newId(),
        input.schoolId ?? null,
        input.userId ?? null,
        input.actorEmail ?? null,
        input.action,
        input.detail ?? null,
        now(),
      )
      .run();
  } catch {
    /* logging must never break a workflow */
  }
}
