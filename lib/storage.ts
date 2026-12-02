import { getEnv } from "./db";
import { hmacHex } from "./auth-crypto";

const DEV_FALLBACK_SECRET = "smartid-dev-signing-secret-change-me";

async function secret(): Promise<string> {
  try {
    const env = await getEnv();
    if (env.FILE_SIGNING_SECRET) return env.FILE_SIGNING_SECRET;
  } catch {
    /* fall through to process env */
  }
  return process.env.FILE_SIGNING_SECRET || DEV_FALLBACK_SECRET;
}

/**
 * Creates a short-lived signed URL for a private R2 object.
 * Access is always granted only after an ownership check by the caller.
 */
export async function signedFileUrl(key: string | null | undefined, ttlSeconds = 600): Promise<string | null> {
  if (!key) return null;
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const sig = await hmacHex(await secret(), `${key}:${exp}`);
  return `/api/files?key=${encodeURIComponent(key)}&exp=${exp}&sig=${sig}`;
}

export async function verifyFileSignature(key: string, exp: number, sig: string): Promise<boolean> {
  if (!key || !Number.isFinite(exp) || !sig) return false;
  if (exp < Math.floor(Date.now() / 1000)) return false;
  const expected = await hmacHex(await secret(), `${key}:${exp}`);
  return expected === sig;
}

export async function putObject(
  key: string,
  data: ArrayBuffer | Uint8Array,
  contentType: string,
): Promise<void> {
  const env = await getEnv();
  await env.FILES.put(key, data as ArrayBuffer, {
    httpMetadata: { contentType, cacheControl: "private, max-age=3600" },
  });
}

export async function getObject(key: string) {
  const env = await getEnv();
  return env.FILES.get(key);
}

export async function deleteObject(key: string) {
  const env = await getEnv();
  await env.FILES.delete(key);
}

export function decodeDataUrl(dataUrl: string): { bytes: Uint8Array; mime: string } | null {
  const match = /^data:([a-zA-Z0-9.+/-]+);base64,(.+)$/.exec(dataUrl || "");
  if (!match) return null;
  const mime = match[1].toLowerCase();
  const bin = atob(match[2]);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return { bytes, mime };
}

export function fileExtension(mime: string): string | null {
  switch (mime) {
    case "image/jpeg":
    case "image/jpg":
      return "jpg";
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    default:
      return null;
  }
}

export const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
