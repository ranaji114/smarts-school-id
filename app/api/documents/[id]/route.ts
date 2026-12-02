import { getDb } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { getDocument } from "@/lib/queries";
import { deleteObject } from "@/lib/storage";
import { logActivity } from "@/lib/activity";
import { fail, ok } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return fail("Please sign in.", 401);
  const { id } = await params;
  const doc = await getDocument(id);
  if (!doc) return fail("Document not found.", 404);
  const isAdmin = session.user.role === "super_admin";
  if (!isAdmin && session.user.school_id !== doc.school_id) return fail("You do not have access to this document.", 403);

  const db = await getDb();
  await db.batch([
    db.prepare("DELETE FROM document_items WHERE document_id = ?").bind(id),
    db.prepare("DELETE FROM generated_documents WHERE id = ?").bind(id),
  ]);
  try {
    await deleteObject(doc.file_key);
  } catch {
    /* object may already be gone */
  }
  await logActivity({
    schoolId: doc.school_id,
    userId: session.user.id,
    actorEmail: session.user.email,
    action: "document.deleted",
    detail: doc.title,
  });
  return ok({ message: "Document deleted." });
}
