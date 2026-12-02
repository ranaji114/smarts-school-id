import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthLayout } from "@/components/auth-layout";
import { RegisterForm } from "@/components/auth-forms";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Create a school account" };

export default async function RegisterPage() {
  const session = await getSession();
  if (session) redirect(session.user.role === "super_admin" ? "/admin" : "/dashboard");

  return (
    <AuthLayout
      title="Create your school account"
      subtitle="Register your school to start managing students and generating ID cards. You can complete your school profile after signing in."
      footer={
        <p className="text-[12.5px] text-slate-500">
          Already registered?{" "}
          <Link href="/login" className="font-medium text-royal-700 hover:text-royal-800">Sign in instead</Link>
        </p>
      }
    >
      <RegisterForm />
    </AuthLayout>
  );
}
