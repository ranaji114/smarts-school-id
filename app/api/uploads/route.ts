import { apiSchool } from "@/lib/auth";
import { fail, ok, readBody, str } from "@/lib/api";
import { decodeDataUrl, fileExtension, MAX_IMAGE_BYTES, putObject, signedFileUrl } from "@/lib/storage";
import { newId } from "@/lib/db";

export const dynamic = "force-dynamic";

const ALLOWED = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);

export async function POST(request: Request) {
  const auth = await apiSchool();
  if ("error" in auth) return fail(auth.error, auth.status);
  const { session } = auth;
  const body = await readBody(request);
  const kind = str(body.kind, 20);
  const dataUrl = str(body.dataUrl, 8_000_000);

  if (kind !== "logo" && kind !== "photo" && kind !== "asset") return fail("Unknown upload type.");
  const decoded = decodeDataUrl(dataUrl);
  if (!decoded) return fail("The selected file could not be read.");
  if (!ALLOWED.has(decoded.mime)) return fail("Please upload a JPG, PNG or WEBP image.");
  const ext = fileExtension(decoded.mime);
  if (!ext) return fail("Unsupported image format.");
  if (decoded.bytes.length > MAX_IMAGE_BYTES) return fail("Image is too large. Maximum size is 3 MB.");

  const schoolId = session.user.school_id;
  const folder = kind === "logo" ? "logos" : kind === "photo" ? "photos" : "assets";
  const key = `schools/${schoolId}/${folder}/${newId()}.${ext}`;
  await putObject(key, decoded.bytes, decoded.mime === "image/webp" ? "image/webp" : decoded.mime);
  const url = await signedFileUrl(key, 3600);
  return ok({ key, url, size: decoded.bytes.length });
}
