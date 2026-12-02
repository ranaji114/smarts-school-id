import { getDb, getEnv } from "./db";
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

const CHUNK_BYTES = 350_000;

function bytesToBase64(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export interface StoredObject {
  body: ReadableStream<Uint8Array> | Uint8Array;
  httpMetadata?: { contentType?: string };
  arrayBuffer(): Promise<ArrayBuffer>;
}

export async function putObject(
  key: string,
  data: ArrayBuffer | Uint8Array,
  contentType: string,
): Promise<void> {
  const env = await getEnv();
  if (env.FILES) {
    await env.FILES.put(key, data as ArrayBuffer, {
      httpMetadata: { contentType, cacheControl: "private, max-age=3600" },
    });
    return;
  }
  const db = await getDb();
  const bytes = data instanceof Uint8Array ? data : new Uint8Array(data);
  await db.prepare("DELETE FROM stored_file_chunks WHERE file_key = ?").bind(key).run();
  await db
    .prepare("INSERT OR REPLACE INTO stored_files (key, content_type, size, created_at) VALUES (?, ?, ?, ?)")
    .bind(key, contentType, bytes.byteLength, new Date().toISOString())
    .run();
  const stmts = [];
  for (let offset = 0, idx = 0; offset < bytes.byteLength; offset += CHUNK_BYTES, idx++) {
    const slice = bytes.subarray(offset, offset + CHUNK_BYTES);
    stmts.push(
      db
        .prepare("INSERT INTO stored_file_chunks (file_key, chunk_index, data) VALUES (?, ?, ?)")
        .bind(key, idx, bytesToBase64(slice)),
    );
  }
  if (stmts.length > 0) await db.batch(stmts);
}

export async function getObject(key: string): Promise<StoredObject | null> {
  const env = await getEnv();
  if (env.FILES) {
    return (await env.FILES.get(key)) as unknown as StoredObject | null;
  }
  const db = await getDb();
  const meta = await db
    .prepare("SELECT content_type, size FROM stored_files WHERE key = ?")
    .bind(key)
    .first<{ content_type: string; size: number }>();
  if (!meta) return null;
  const rows = await db
    .prepare("SELECT data FROM stored_file_chunks WHERE file_key = ? ORDER BY chunk_index ASC")
    .bind(key)
    .all<{ data: string }>();
  const parts = (rows.results ?? []).map((r) => base64ToBytes(r.data));
  const total = parts.reduce((acc, p) => acc + p.byteLength, 0);
  const bytes = new Uint8Array(total);
  let pos = 0;
  for (const p of parts) {
    bytes.set(p, pos);
    pos += p.byteLength;
  }
  return {
    body: bytes,
    httpMetadata: { contentType: meta.content_type },
    async arrayBuffer() {
      return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
    },
  };
}

export async function deleteObject(key: string) {
  const env = await getEnv();
  if (env.FILES) {
    await env.FILES.delete(key);
    return;
  }
  const db = await getDb();
  await db.batch([
    db.prepare("DELETE FROM stored_file_chunks WHERE file_key = ?").bind(key),
    db.prepare("DELETE FROM stored_files WHERE key = ?").bind(key),
  ]);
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
