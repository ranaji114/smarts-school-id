import { requireSchool } from "@/lib/auth";
import { signedFileUrl } from "@/lib/storage";
import { PageHeader, Badge } from "@/components/ui";
import { ProfileForm } from "@/components/profile-form";
import { formatDateTime, statusTone } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "School profile" };

export default async function ProfilePage() {
  const session = await requireSchool();
  const logoUrl = await signedFileUrl(session.profile?.logo_key ?? null, 3600);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="School profile"
        title="School profile"
        description="These details appear on every ID card and admit card your school generates."
        action={
          <div className="flex items-center gap-2 text-[12px] text-slate-500">
            <Badge tone={statusTone(session.school.status)}>{session.school.status}</Badge>
            <span>Registered {formatDateTime(session.school.created_at)}</span>
          </div>
        }
      />
      <ProfileForm schoolName={session.school.name} profile={session.profile} logoUrl={logoUrl} />
    </div>
  );
}
