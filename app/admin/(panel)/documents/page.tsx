import { requireAdmin } from "@/lib/auth";
import { listDocuments } from "@/lib/queries";
import { PageHeader } from "@/components/ui";
import { DocumentsTable } from "@/components/documents-table";

export const dynamic = "force-dynamic";
export const metadata = { title: "Document management" };

export default async function AdminDocumentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string; open?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const { documents, total } = await listDocuments(null, { search: params.q, type: params.type, limit: 100 });

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Document management"
        title="Generated documents"
        description={`${total} PDF${total === 1 ? "" : "s"} across all schools. Documents stay attributed to the school that generated them.`}
      />
      <DocumentsTable
        documents={documents.map((doc) => ({
          id: doc.id,
          title: doc.title,
          type: doc.type,
          school_name: doc.school_name,
          student_count: doc.student_count,
          session: doc.session,
          file_size: doc.file_size,
          created_at: doc.created_at,
        }))}
        initialOpen={params.open}
        filters={{ search: params.q ?? "", type: params.type ?? "" }}
        admin
        showSchool
      />
    </div>
  );
}
