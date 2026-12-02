import { requireSchool } from "@/lib/auth";
import { SchoolShell } from "@/components/school-shell";
import { Alert } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSchool();
  const pending = session.school.status === "pending";
  const missingProfile = !session.profile?.address || !session.profile?.academic_session;

  return (
    <SchoolShell
      schoolName={session.school.name}
      userName={session.user.full_name || "School administrator"}
      email={session.user.email}
      status={session.school.status}
    >
      {pending ? (
        <Alert tone="warning" title="Your school account is awaiting approval">
          You can add students and design cards now. The platform administrator will review your registration; your
          account remains fully usable in the meantime.
        </Alert>
      ) : null}
      {missingProfile ? (
        <Alert tone="info" title="Complete your school profile">
          Add your address and academic session in <a href="/dashboard/profile" className="font-medium underline">School profile</a> so
          they appear on generated cards.
        </Alert>
      ) : null}
      {children}
    </SchoolShell>
  );
}
