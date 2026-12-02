import type { SchoolProfileRow, SchoolRow, StudentRow, UserRow } from "./types";
import { getDb } from "./db";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { randomToken, sha256Hex } from "./auth-crypto";

export const SESSION_COOKIE = "smartid_session";
const SESSION_DAYS = 7;

export interface SessionUser {
  user: UserRow;
  school: SchoolRow | null;
  profile: SchoolProfileRow | null;
}

export async function createSession(userId: string, schoolId: string | null) {
  const db = await getDb();
  const token = randomToken(32);
  const hashed = await sha256Hex(token);
  const expires = new Date(Date.now() + SESSION_DAYS * 864e5).toISOString();
  await db
    .prepare("INSERT INTO sessions (id, user_id, school_id, created_at, expires_at) VALUES (?, ?, ?, ?, ?)")
    .bind(hashed, userId, schoolId, new Date().toISOString(), expires)
    .run();
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 86400,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    const db = await getDb();
    const hashed = await sha256Hex(token);
    await db.prepare("DELETE FROM sessions WHERE id = ?").bind(hashed).run();
  }
  jar.delete(SESSION_COOKIE);
}

export const getSession = cache(async (): Promise<SessionUser | null> => {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const db = await getDb();
  const hashed = await sha256Hex(token);
  const row = await db
    .prepare(
      `SELECT u.*, s.id AS s_id, s.name AS s_name, s.status AS s_status, s.created_at AS s_created_at
       FROM sessions sess
       JOIN users u ON u.id = sess.user_id
       LEFT JOIN schools s ON s.id = u.school_id
       WHERE sess.id = ? AND sess.expires_at > ? AND u.status = 'active'`,
    )
    .bind(hashed, new Date().toISOString())
    .first<Record<string, unknown>>();
  if (!row) return null;
  const user: UserRow = {
    id: row.id as string,
    email: row.email as string,
    role: row.role as UserRow["role"],
    school_id: (row.school_id as string) ?? null,
    full_name: (row.full_name as string) ?? null,
    status: row.status as string,
    created_at: row.created_at as string,
    last_login_at: (row.last_login_at as string) ?? null,
  };
  let school: SchoolRow | null = null;
  let profile: SchoolProfileRow | null = null;
  if (user.school_id) {
    school = {
      id: row.s_id as string,
      name: row.s_name as string,
      status: row.s_status as SchoolRow["status"],
      created_at: row.s_created_at as string,
    };
    profile = await db
      .prepare("SELECT * FROM school_profiles WHERE school_id = ?")
      .bind(user.school_id)
      .first<SchoolProfileRow>();
  }
  return { user, school, profile };
});

export interface SchoolSession extends SessionUser {
  user: UserRow & { school_id: string };
  school: SchoolRow;
}

/** Server-side guard: a signed-in, non-suspended school account. */
export async function requireSchool(): Promise<SchoolSession> {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.user.role !== "school" || !session.user.school_id || !session.school) {
    redirect("/admin");
  }
  if (session.school.status === "suspended") redirect("/suspended");
  return session as SchoolSession;
}

export type SchoolAuthResult =
  | { error: string; status: 401 | 403 }
  | { session: SchoolSession };

/** API variant that returns a structured 401/403 instead of redirecting. */
export async function apiSchool(): Promise<SchoolAuthResult> {
  const session = await getSession();
  if (!session) return { error: "Not authenticated", status: 401 as const };
  if (session.user.role !== "school" || !session.user.school_id || !session.school) {
    return { error: "School account required", status: 403 as const };
  }
  if (session.school.status === "suspended") {
    return { error: "This account is suspended. Contact the platform administrator.", status: 403 as const };
  }
  return { session: session as SchoolSession };
}

export async function requireAdmin(): Promise<SessionUser> {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  if (session.user.role !== "super_admin") redirect("/dashboard");
  return session;
}

export type AdminAuthResult = { error: string; status: 401 | 403 } | { session: SessionUser };

export async function apiAdmin(): Promise<AdminAuthResult> {
  const session = await getSession();
  if (!session) return { error: "Not authenticated", status: 401 as const };
  if (session.user.role !== "super_admin") return { error: "Administrator access required", status: 403 as const };
  return { session };
}

export async function schoolStudentCount(schoolId: string): Promise<number> {
  const db = await getDb();
  const row = await db
    .prepare("SELECT COUNT(*) AS c FROM students WHERE school_id = ?")
    .bind(schoolId)
    .first<{ c: number }>();
  return row?.c ?? 0;
}

export type { StudentRow };
