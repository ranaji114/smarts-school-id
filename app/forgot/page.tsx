import Link from "next/link";
import { AuthLayout } from "@/components/auth-layout";
import { ForgotPasswordForm } from "@/components/auth-forms";

export const dynamic = "force-dynamic";
export const metadata = { title: "Reset your password" };

export default function ForgotPage() {
  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter the email address linked to your school account and we will create a single-use reset link."
      footer={
        <p className="text-[12.5px] text-slate-500">
          <Link href="/login" className="font-medium text-royal-700 hover:text-royal-800">Back to sign in</Link>
        </p>
      }
    >
      <ForgotPasswordForm />
    </AuthLayout>
  );
}
