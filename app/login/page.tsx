import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthLayout } from "@/components/auth-layout";
import { LoginForm } from "@/components/auth-forms";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "School sign in" };

export default async function LoginPage() {
  const session = await getSession();
  if (session) redirect(session.user.role === "super_admin" ? "/admin" : "/dashboard");

  return (
    <AuthLayout
      title="Sign in to your school"
      subtitle="Access student records, card templates and your generated documents."
      footer={
        <p className="text-[12.5px] text-slate-500">
          New to SmartID School?{" "}
          <Link href="/register" className="font-medium text-royal-700 hover:text-royal-800">Create a school account</Link>
        </p>
      }
    >
      <LoginForm />
    </AuthLayout>
  );
}
