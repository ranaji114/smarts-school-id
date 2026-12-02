import { getDb, getEnv, newId, now } from "@/lib/db";
import { fail, isEmail, ok, readBody, str } from "@/lib/api";
import { randomToken, sha256Hex } from "@/lib/auth-crypto";
import { logActivity } from "@/lib/activity";

export const dynamic = "force-dynamic";

/**
 * Creates a single-use password reset token (valid 60 minutes).
 * If RESEND_API_KEY is configured the link is emailed; otherwise the request is
 * recorded and an administrator can issue a fresh link from the admin panel.
 */
export async function POST(request: Request) {
  const body = await readBody(request);
  const email = str(body.email, 180).toLowerCase();
  if (!isEmail(email)) return fail("Enter the email address used for your school account.");

  const db = await getDb();
  const env = await getEnv();
  const user = await db
    .prepare("SELECT id, school_id, role FROM users WHERE email = ?")
    .bind(email)
    .first<{ id: string; school_id: string | null; role: string }>();

  const generic = "If an account exists for that email, a password reset link has been created.";
  if (!user) return ok({ message: generic, emailSent: false });

  const token = randomToken(32);
  const tokenHash = await sha256Hex(token);
  await db
    .prepare("INSERT INTO password_resets (id, user_id, token_hash, expires_at, created_at) VALUES (?, ?, ?, ?, ?)")
    .bind(newId(), user.id, tokenHash, new Date(Date.now() + 60 * 60 * 1000).toISOString(), now())
    .run();

  const origin = env.APP_ORIGIN || new URL(request.url).origin;
  const link = `${origin}/reset/${token}`;
  let emailSent = false;

  if (env.RESEND_API_KEY) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: env.MAIL_FROM || "SmartID School <onboarding@resend.dev>",
          to: [email],
          subject: "Reset your SmartID School password",
          html: `<p>Use the link below to reset your SmartID School password. It expires in 60 minutes.</p><p><a href="${link}">${link}</a></p>`,
        }),
      });
      emailSent = res.ok;
    } catch {
      emailSent = false;
    }
  }

  await logActivity({
    schoolId: user.school_id,
    actorEmail: email,
    action: "auth.password_reset_requested",
    detail: emailSent ? "Reset link emailed" : "Email delivery not configured - administrator follow-up required",
  });

  return ok({ message: generic, emailSent });
}
