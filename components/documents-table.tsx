"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, FileText, IdCard, Printer, Search, Trash2, X } from "lucide-react";
import { Badge, Button, EmptyState, Input, Select, formatBytes, formatDateTime } from "./ui";

export interface DocumentItem {
  id: string;
  title: string;
  type: string;
  school_name?: string;
  student_count: number;
  session: string | null;
  file_size: number;
  created_at: string;
}

export function DocumentsTable({
  documents,
  initialOpen,
  admin = false,
  filters,
  showSchool = false,
}: {
  documents: DocumentItem[];
  initialOpen?: string;
  admin?: boolean;
  filters?: { search: string; type: string };
  showSchool?: boolean;
}) {
  const router = useRouter();
  const [openId, setOpenId] = useState<string | null>(initialOpen ?? null);
  const [search, setSearch] = useState(filters?.search ?? "");
  const [type, setType] = useState(filters?.type ?? "");
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    if (initialOpen) setOpenId(initialOpen);
  }, [initialOpen]);

  const applyFilters = (next?: { search?: string; type?: string }) => {
    if (!filters) return;
    const params = new URLSearchParams();
    const merged = { search, type, ...next };
    if (merged.search) params.set("q", merged.search);
    if (merged.type) params.set("type", merged.type);
    router.push(`${admin ? "/admin/documents" : "/dashboard/documents"}${params.toString() ? `?${params.toString()}` : ""}`);
  };

  const remove = async (doc: DocumentItem) => {
    if (!window.confirm(`Delete "${doc.title}"? The PDF is removed from storage and disappears from history. This cannot be undone.`)) return;
    setBusy(doc.id);
    const res = await fetch(`/api/documents/${doc.id}`, { method: "DELETE" });
    setBusy(null);
    if (!res.ok) {
      window.alert("The document could not be deleted.");
      return;
    }
    router.refresh();
  };

  return (
    <div className="space-y-4">
      {filters ? (
        <form
          className="card-base flex flex-wrap items-end gap-3 p-4"
          onSubmit={(event) => {
            event.preventDefault();
            applyFilters();
          }}
        >
          <div className="min-w-[200px] flex-1">
            <label className="label-base" htmlFor="doc-search">Search</label>
            <div className="relative">
              <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input id="doc-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={showSchool ? "Document or school name" : "Document name"} className="pl-9" />
            </div>
          </div>
          <div className="w-44">
            <label className="label-base" htmlFor="doc-type">Document type</label>
            <Select id="doc-type" value={type} onChange={(event) => { setType(event.target.value); applyFilters({ type: event.target.value }); }}>
              <option value="">All documents</option>
              <option value="id_card">ID cards</option>
              <option value="admit_card">Admit cards</option>
            </Select>
          </div>
          <Button type="submit" variant="secondary">Apply</Button>
        </form>
      ) : null}

      <div className="card-base overflow-hidden">
        {documents.length === 0 ? (
          <EmptyState
            icon={<FileText size={20} />}
            title="No documents found"
            description={filters?.search || filters?.type ? "Try different filters." : "Generated PDFs appear here with their full history."}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-[13px]">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-[11.5px] uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Document</th>
                  {showSchool ? <th className="px-3 py-2.5 font-medium">School</th> : null}
                  <th className="px-3 py-2.5 font-medium">Type</th>
                  <th className="px-3 py-2.5 font-medium">Students</th>
                  <th className="px-3 py-2.5 font-medium">Session</th>
                  <th className="px-3 py-2.5 font-medium">Created</th>
                  <th className="px-4 py-2.5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {documents.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50/60">
                    <td className="max-w-[260px] px-4 py-2.5">
                      <p className="truncate font-medium text-slate-900">{doc.title}</p>
                      <p className="text-[11px] text-slate-500">{formatBytes(doc.file_size)}</p>
                    </td>
                    {showSchool ? <td className="px-3 py-2.5 text-slate-600">{doc.school_name}</td> : null}
                    <td className="px-3 py-2.5">
                      <Badge tone={doc.type === "id_card" ? "blue" : "amber"}>
                        {doc.type === "id_card" ? <IdCard size={11} /> : <FileText size={11} />}
                        {doc.type === "id_card" ? "ID cards" : "Admit cards"}
                      </Badge>
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">{doc.student_count}</td>
                    <td className="px-3 py-2.5 text-slate-600">{doc.session || "—"}</td>
                    <td className="px-3 py-2.5 text-slate-500">{formatDateTime(doc.created_at)}</td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => setOpenId(doc.id)} className="rounded-md px-2 py-1 text-[12px] font-medium text-royal-700 hover:bg-royal-50">
                          Preview
                        </button>
                        <a href={`/api/documents/${doc.id}/file?download=1`} className="grid h-7 w-7 place-items-center rounded-md text-slate-500 hover:bg-slate-100" aria-label="Download">
                          <Download size={14} />
                        </a>
                        <button onClick={() => window.open(`/api/documents/${doc.id}/file`, "_blank")} className="grid h-7 w-7 place-items-center rounded-md text-slate-500 hover:bg-slate-100" aria-label="Print">
                          <Printer size={14} />
                        </button>
                        <button onClick={() => remove(doc)} disabled={busy === doc.id} className="grid h-7 w-7 place-items-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label="Delete">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {openId ? (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 p-4">
          <div className="flex h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <p className="text-[13px] font-semibold text-slate-900">
                {documents.find((doc) => doc.id === openId)?.title ?? "Document preview"}
              </p>
              <div className="flex items-center gap-2">
                <a href={`/api/documents/${openId}/file?download=1`} className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-royal-700 px-3 text-[12px] font-medium text-white hover:bg-royal-800">
                  <Download size={13} /> Download
                </a>
                <button onClick={() => setOpenId(null)} className="grid h-8 w-8 place-items-center rounded-md text-slate-500 hover:bg-slate-100" aria-label="Close preview">
                  <X size={16} />
                </button>
              </div>
            </div>
            <iframe title="PDF preview" src={`/api/documents/${openId}/file`} className="flex-1 border-0 bg-slate-100" />
          </div>
        </div>
      ) : null}
    </div>
  );
}
