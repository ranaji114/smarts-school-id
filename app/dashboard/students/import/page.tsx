import { requireSchool } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { ImportWizard } from "@/components/import-wizard";

export const dynamic = "force-dynamic";
export const metadata = { title: "Bulk import students" };

export default async function ImportPage() {
  await requireSchool();
  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Student management"
        title="Bulk import students"
        description="Upload an Excel or CSV file, map your columns, review validation results and import only clean records."
      />
      <ImportWizard />
    </div>
  );
}
