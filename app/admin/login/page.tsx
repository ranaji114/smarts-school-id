import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { getDb } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { LoginForm, AdminSetupForm } from "@/components/auth-forms";

export const dynamic = "force-dynamic";
export const metadata = { title: "Administrator sign in" };

export default async function AdminLoginPage() {
  const session = await getSession();
  if (session?.user.role === "super_admin") redirect("/admin");

  const db = await getDb();
  const existing = await db
    .prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'super_admin'")
    .first<{ c: number }>();
  const hasAdmin = (existing?.c ?? 0) > 0;

  return (
    <div className="grid min-h-screen place-items-center bg-slate-950 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-royal-600 text-white">
            <ShieldCheck size={19} strokeWidth={2.2} />
          </span>
          <span className="text-[15px] font-semibold text-white">
            SmartID <span className="text-royal-300">Admin</span>
          </span>
        </div>
        <div className="rounded-xl border border-white/10 bg-white p-7 shadow-2xl">
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            {hasAdmin ? "Administrator sign in" : "Create the platform administrator"}
          </h1>
          <p className="mt-1.5 text-[13px] text-slate-500">
            {hasAdmin
              ? "This area is restricted to platform administrators. School accounts cannot access it."
              : "No administrator exists yet. Use the setup token from your environment to create the first account."}
          </p>
          <div className="mt-6">
            {hasAdmin ? <LoginForm admin /> : <AdminSetupForm />}
          </div>
          <p className="mt-6 text-center text-[12px] text-slate-400">
            <Link href="/" className="hover:text-slate-600">Back to public site</Link>
            <span className="mx-2">·</span>
            <Link href="/login" className="hover:text-slate-600">School sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
