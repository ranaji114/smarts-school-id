import { getDocument } from "@/lib/queries";
import { getSession } from "@/lib/auth";
import { getObject } from "@/lib/storage";
import { fail } from "@/lib/api";

export const dynamic = "force-dynamic";

/** Streams a stored PDF to its owning school, or to the platform administrator. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return fail("Please sign in to access this document.", 401);
  const { id } = await params;
  const doc = await getDocument(id);
  if (!doc) return fail("Document not found.", 404);

  const isAdmin = session.user.role === "super_admin";
  if (!isAdmin && session.user.school_id !== doc.school_id) {
    return fail("You do not have access to this document.", 403);
  }

  const object = await getObject(doc.file_key);
  if (!object) return fail("The stored PDF could not be found.", 404);

  const download = new URL(request.url).searchParams.get("download") === "1";
  const safeName = doc.title.replace(/[^a-zA-Z0-9-_ ]/g, "").trim().replace(/\s+/g, "-") || "document";
  const headers = new Headers();
  headers.set("Content-Type", "application/pdf");
  headers.set("Cache-Control", "private, no-store");
  headers.set("Content-Disposition", `${download ? "attachment" : "inline"}; filename="${safeName}.pdf"`);
  headers.set("X-Content-Type-Options", "nosniff");
  return new Response(object.body as unknown as ReadableStream, { headers });
}
