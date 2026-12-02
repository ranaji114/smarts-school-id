import { requireAdmin } from "@/lib/auth";
import { getEnv } from "@/lib/db";
import { storageStats } from "@/lib/queries";
import { PageHeader, Alert, Badge, formatDateTime } from "@/components/ui";
import { LogoutButton } from "@/components/logout-button";
import { PasswordForm } from "@/components/password-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin settings" };

export default async function AdminSettingsPage() {
  const session = await requireAdmin();
  const [env, storage] = await Promise.all([getEnv(), storageStats()]);
  const storageMb = (storage.bytes / (1024 * 1024)).toFixed(2);

  const checks = [
    {
      label: "Password reset email delivery",
      ok: Boolean(env.RESEND_API_KEY),
      detail: env.RESEND_API_KEY
        ? "Password reset links are emailed automatically."
        : "Not configured. Reset requests are logged and an administrator can issue a link from the school page.",
    },
    {
      label: "Public application origin",
      ok: Boolean(env.APP_ORIGIN),
      detail: env.APP_ORIGIN
        ? `Reset links use ${env.APP_ORIGIN}.`
        : "APP_ORIGIN is not set; reset links use the request origin.",
    },
    {
      label: "File signing secret",
      ok: Boolean(env.FILE_SIGNING_SECRET || process.env.FILE_SIGNING_SECRET),
      detail: env.FILE_SIGNING_SECRET || process.env.FILE_SIGNING_SECRET
        ? "Signed file links use your configured secret."
        : "Using the built-in development secret. Set FILE_SIGNING_SECRET before production use.",
    },
    {
      label: "Administrator bootstrap",
      ok: Boolean(env.ADMIN_EMAIL && env.ADMIN_PASSWORD),
      detail: env.ADMIN_EMAIL
        ? "An administrator is created automatically on first boot when none exists."
        : "Set ADMIN_EMAIL and ADMIN_PASSWORD (or ADMIN_SETUP_TOKEN) for first-run setup.",
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Administration"
        title="Admin settings"
        description="Platform configuration status and your administrator account."
      />

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="card-base p-5">
          <h2 className="text-[14px] font-semibold text-slate-900">Administrator account</h2>
          <dl className="mt-3 space-y-2 text-[12.5px]">
            <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
              <dt className="text-slate-500">Email</dt>
              <dd className="font-medium text-slate-800">{session.user.email}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
              <dt className="text-slate-500">Role</dt>
              <dd className="font-medium text-slate-800">Super administrator</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
              <dt className="text-slate-500">Last sign-in</dt>
              <dd className="font-medium text-slate-800">{formatDateTime(session.user.last_login_at)}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
              <dt className="text-slate-500">Account created</dt>
              <dd className="font-medium text-slate-800">{formatDateTime(session.user.created_at)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">D1 file storage</dt>
              <dd className="font-medium text-slate-800">{storage.files} files ({storageMb} MB)</dd>
            </div>
          </dl>
          <div className="mt-4">
            <LogoutButton redirectTo="/admin/login" className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-[12.5px] font-medium text-slate-700 hover:bg-slate-50">
              Sign out
            </LogoutButton>
          </div>
        </div>

        <div className="card-base p-5">
          <h2 className="text-[14px] font-semibold text-slate-900">Environment</h2>
          <p className="mt-1 text-[12px] text-slate-500">Secrets are read from the server environment and never exposed to the browser.</p>
          <ul className="mt-3 space-y-2.5">
            {checks.map((check) => (
              <li key={check.label} className="flex items-start gap-2.5">
                <Badge tone={check.ok ? "green" : "amber"}>{check.ok ? "Configured" : "Optional"}</Badge>
                <div>
                  <p className="text-[12.5px] font-medium text-slate-800">{check.label}</p>
                  <p className="text-[11.5px] leading-relaxed text-slate-500">{check.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="card-base p-5">
        <h2 className="text-[14px] font-semibold text-slate-900">Change administrator password</h2>
        <p className="mt-1 text-[12px] text-slate-500">Update your password directly in the database.</p>
        <div className="mt-4 max-w-xl">
          <PasswordForm />
        </div>
      </div>

      <Alert tone="info" title="Data protection">
        Administrator access to generated documents exists for support and moderation. Documents remain attributed to
        their school and are never merged across schools. Access is recorded in the activity log when documents are
        deleted or accounts change status.
      </Alert>
    </div>
  );
}
