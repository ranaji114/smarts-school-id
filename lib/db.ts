import { getCloudflareContext } from "@opennextjs/cloudflare";
import { SCHEMA } from "./schema";
import { ID_CARD_TEMPLATES, ADMIT_CARD_TEMPLATES } from "./templates/id-cards";
import { hashPassword } from "./auth-crypto";

export interface Env {
  DB: D1Database;
  FILES?: R2Bucket;
  FILE_SIGNING_SECRET?: string;
  ADMIN_EMAIL?: string;
  ADMIN_PASSWORD?: string;
  ADMIN_SETUP_TOKEN?: string;
  RESEND_API_KEY?: string;
  MAIL_FROM?: string;
  APP_ORIGIN?: string;
}

/** Access the Cloudflare bindings (D1 + R2) for the current request. */
export async function getEnv(): Promise<Env> {
  const ctx = await getCloudflareContext({ async: true });
  const env = ctx.env as unknown as Env;
  if (!env?.DB) {
    throw new Error(
      "D1 binding `DB` is not available. Configure it in wrangler.jsonc and run the app through `next dev` / OpenNext.",
    );
  }
  return env;
}

let bootstrapped = false;

/**
 * Returns the D1 database, applying the schema and seeding built-in templates
 * and the platform administrator on first use (idempotent).
 */
export async function getDb(): Promise<D1Database> {
  const env = await getEnv();
  const db = env.DB;
  if (!bootstrapped) {
    // D1 `exec` runs statements line-by-line, so apply the schema as a batch of
    // prepared statements instead of a single script.
    const statements = SCHEMA.split(";\n")
      .map((statement) => statement.trim())
      .filter(Boolean)
      .map((statement) => db.prepare(statement));
    try {
      await db.batch(statements);
    } catch (error) {
      // Concurrent first requests can race; verify the core table exists before rethrowing.
      const check = await db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='schools'").first();
      if (!check) throw error;
    }
    await bootstrapTemplates(db);
    await bootstrapAdmin(db, env);
    bootstrapped = true;
  }
  return db;
}

async function bootstrapTemplates(db: D1Database) {
  const now = new Date().toISOString();
  const idStmt = db.prepare(
    "INSERT OR IGNORE INTO id_card_templates (id, name, category, active, created_at) VALUES (?, ?, ?, 1, ?)",
  );
  const admitStmt = db.prepare(
    "INSERT OR IGNORE INTO admit_card_templates (id, name, category, active, created_at) VALUES (?, ?, ?, 1, ?)",
  );
  const stmts = [
    ...ID_CARD_TEMPLATES.map((t) => idStmt.bind(t.id, t.name, t.category, now)),
    ...ADMIT_CARD_TEMPLATES.map((t) => admitStmt.bind(t.id, t.name, t.category, now)),
  ];
  try {
    await db.batch(stmts);
  } catch {
    // Templates already seeded (concurrent bootstrap) - non fatal.
  }
}

/**
 * Creates the platform super administrator from ADMIN_EMAIL / ADMIN_PASSWORD
 * on first boot. Never hardcodes credentials.
 */
async function bootstrapAdmin(db: D1Database, env: Env) {
  try {
    const existing = await db
      .prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'super_admin'")
      .first<{ c: number }>();
    if (existing && existing.c > 0) return;
    const email = (env.ADMIN_EMAIL || "").trim().toLowerCase();
    const password = env.ADMIN_PASSWORD || "";
    if (!email || password.length < 8) return;
    const hash = await hashPassword(password);
    await db
      .prepare(
        "INSERT INTO users (id, email, password_hash, role, school_id, full_name, status, created_at) VALUES (?, ?, ?, 'super_admin', NULL, ?, 'active', ?)",
      )
      .bind(newId(), email, hash, "Platform Administrator", new Date().toISOString())
      .run();
  } catch {
    // Bootstrap admin is best-effort; admin setup page remains available.
  }
}

export function newId(): string {
  return crypto.randomUUID();
}

export function now(): string {
  return new Date().toISOString();
}
