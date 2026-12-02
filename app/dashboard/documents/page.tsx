import { requireSchool } from "@/lib/auth";
import { listDocuments } from "@/lib/queries";
import { PageHeader, LinkButton } from "@/components/ui";
import { DocumentsTable } from "@/components/documents-table";

export const dynamic = "force-dynamic";
export const metadata = { title: "PDF documents" };

export default async function DocumentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string; open?: string }>;
}) {
  const session = await requireSchool();
  const params = await searchParams;
  const { documents, total } = await listDocuments(session.user.school_id, {
    search: params.q,
    type: params.type,
    limit: 100,
  });

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="PDF documents"
        title="Document history"
        description={`${total} generated PDF${total === 1 ? "" : "s"} stored privately for your school. Preview, re-download or print any document.`}
        action={<LinkButton href="/dashboard/id-cards">Generate ID cards</LinkButton>}
      />
      <DocumentsTable
        documents={documents.map((doc) => ({
          id: doc.id,
          title: doc.title,
          type: doc.type,
          student_count: doc.student_count,
          session: doc.session,
          file_size: doc.file_size,
          created_at: doc.created_at,
        }))}
        initialOpen={params.open}
        filters={{ search: params.q ?? "", type: params.type ?? "" }}
      />
    </div>
  );
}
