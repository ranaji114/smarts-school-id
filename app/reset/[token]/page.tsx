import { AuthLayout } from "@/components/auth-layout";
import { ResetPasswordForm } from "@/components/auth-forms";

export const dynamic = "force-dynamic";
export const metadata = { title: "Set a new password" };

export default async function ResetPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <AuthLayout
      title="Choose a new password"
      subtitle="Reset links are single-use and expire 60 minutes after they are created."
    >
      <ResetPasswordForm token={token} />
    </AuthLayout>
  );
}
