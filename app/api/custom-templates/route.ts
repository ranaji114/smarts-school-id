import { getDb, newId, now } from "@/lib/db";
import { apiSchool } from "@/lib/auth";
import { fail, ok, readBody, str } from "@/lib/api";
import { logActivity } from "@/lib/activity";

export const dynamic = "force-dynamic";

const MAX_ELEMENTS = 80;

function validateLayout(raw: unknown): { layout: string } | { error: string } {
  if (!raw || typeof raw !== "object") return { error: "Design data is missing." };
  const obj = raw as { orientation?: unknown; background?: unknown; elements?: unknown };
  if (!Array.isArray(obj.elements)) return { error: "Design must contain an element list." };
  if (obj.elements.length > MAX_ELEMENTS) return { error: `A card can contain at most ${MAX_ELEMENTS} elements.` };
  const orientation = obj.orientation === "portrait" ? "portrait" : "landscape";
  const background = typeof obj.background === "string" ? obj.background : "#ffffff";
  return {
    layout: JSON.stringify({ orientation, background, elements: obj.elements }),
  };
}

export async function POST(request: Request) {
  const auth = await apiSchool();
  if ("error" in auth) return fail(auth.error, auth.status);
  const { session } = auth;
  const body = await readBody(request);
  const name = str(body.name, 100);
  if (name.length < 2) return fail("Give your template a name.");
  const result = validateLayout(body.layout);
  if ("error" in result) return fail(result.error);

  const db = await getDb();
  const id = newId();
  const createdAt = now();
  await db
    .prepare(
      "INSERT INTO custom_templates (id, school_id, name, kind, layout, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
    )
    .bind(id, session.user.school_id, name, body.kind === "admit" ? "admit" : "id", result.layout, createdAt, createdAt)
    .run();
  await logActivity({
    schoolId: session.user.school_id,
    userId: session.user.id,
    actorEmail: session.user.email,
    action: "template.saved",
    detail: name,
  });
  return ok({ id, message: "Template saved." });
}
