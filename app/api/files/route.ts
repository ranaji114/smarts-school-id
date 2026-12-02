import { getObject, verifyFileSignature } from "@/lib/storage";
import { fail } from "@/lib/api";

export const dynamic = "force-dynamic";

/** Serves a private R2 object only with a valid, unexpired signature. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const key = url.searchParams.get("key") ?? "";
  const exp = Number(url.searchParams.get("exp") ?? 0);
  const sig = url.searchParams.get("sig") ?? "";
  if (!key || !sig) return fail("Missing file reference.", 400);
  const valid = await verifyFileSignature(key, exp, sig);
  if (!valid) return fail("This file link has expired. Reload the page to get a fresh link.", 403);

  const object = await getObject(key);
  if (!object) return fail("File not found.", 404);
  const headers = new Headers();
  headers.set("Content-Type", object.httpMetadata?.contentType || "application/octet-stream");
  headers.set("Cache-Control", "private, max-age=300");
  headers.set("X-Content-Type-Options", "nosniff");
  return new Response(object.body as unknown as ReadableStream, { headers });
}
