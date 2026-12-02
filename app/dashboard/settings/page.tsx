import { LogOut, ShieldCheck } from "lucide-react";
import { requireSchool } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { PageHeader, Badge, formatDateTime, statusTone } from "@/components/ui";
import { PasswordForm } from "@/components/password-form";
import { schoolStats } from "@/lib/queries";
import { LogoutButton } from "@/components/logout-button";

export const dynamic = "force-dynamic";
export const metadata = { title: "Account settings" };

export default async function SettingsPage() {
  const session = await requireSchool();
  const db = await getDb();
  const stats = await schoolStats(session.user.school_id);
  const user = await db
    .prepare("SELECT created_at, last_login_at FROM users WHERE id = ?")
    .bind(session.user.id)
    .first<{ created_at: string; last_login_at: string | null }>();

  return (
    <div className="space-y-5">
      <PageHeader eyebrow="Account" title="Account settings" description="Manage your sign-in credentials and review your account information." />

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="card-base p-5">
          <h2 className="text-[14px] font-semibold text-slate-900">Account information</h2>
          <dl className="mt-4 space-y-3 text-[13px]">
            {[
              ["School", session.school.name],
              ["Sign-in email", session.user.email],
              ["Account role", "School administrator"],
              ["Account status", session.school.status],
              ["Member since", formatDateTime(user?.created_at ?? session.user.created_at)],
              ["Last sign-in", formatDateTime(user?.last_login_at)],
            ].map(([label, value]) => (
              <div key={label} className="flex items-start justify-between gap-4 border-b border-slate-100 pb-2 last:border-0">
                <dt className="text-slate-500">{label}</dt>
                <dd className="max-w-[60%] text-right font-medium capitalize text-slate-800">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-3 flex items-center gap-2">
            <Badge tone={statusTone(session.school.status)}>{session.school.status === "active" ? "Verified" : session.school.status}</Badge>
            <LogoutButton className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-red-600 hover:text-red-700">
              <LogOut size={13} /> Sign out of this device
            </LogoutButton>
          </div>
        </div>

        <div className="card-base p-5">
          <h2 className="text-[14px] font-semibold text-slate-900">Change password</h2>
          <p className="mt-1 text-[12.5px] text-slate-500">Use at least 8 characters. Other sessions stay signed in.</p>
          <div className="mt-4">
            <PasswordForm />
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="card-base p-5">
          <h2 className="text-[14px] font-semibold text-slate-900">Your data</h2>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {[
              ["Students", stats.students],
              ["ID card PDFs", stats.idCards],
              ["Admit card PDFs", stats.admitCards],
              ["Documents stored", stats.documents],
            ].map(([label, value]) => (
              <div key={label as string} className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
                <p className="text-[11.5px] text-slate-500">{label}</p>
                <p className="mt-1 text-lg font-semibold text-slate-900">{value}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[12px] leading-relaxed text-slate-500">
            Student records and documents belong to your school. Deleting a student removes their photograph from
            storage; documents already generated are retained in your history until you delete them.
          </p>
        </div>

        <div className="card-base p-5">
          <div className="flex items-center gap-2">
            <ShieldCheck size={17} className="text-royal-700" />
            <h2 className="text-[14px] font-semibold text-slate-900">Security &amp; privacy</h2>
          </div>
          <ul className="mt-3 space-y-2 text-[12.5px] text-slate-600">
            <li className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-royal-600" /> Passwords are hashed with PBKDF2-SHA256 (100,000 iterations) — never stored in plain text.</li>
            <li className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-royal-600" /> Sessions are HTTP-only cookies stored server-side and expire after seven days.</li>
            <li className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-royal-600" /> Every record lookup is scoped to your school on the server.</li>
            <li className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-royal-600" /> Photographs and PDFs are served only through short-lived signed links.</li>
            <li className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-royal-600" /> Platform administrators can review documents for support; other schools cannot.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
