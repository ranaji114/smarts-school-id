"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { IdCard, Pencil, Search, Trash2, Upload, UserPlus, Users } from "lucide-react";
import { Badge, Button, EmptyState, Input, LinkButton, Select } from "./ui";
import type { StudentRow } from "@/lib/types";

export function StudentsManager({
  students,
  classes,
  filters,
  total,
  page,
  pageSize,
}: {
  students: (StudentRow & { photoUrl?: string | null })[];
  classes: { class: string; section: string }[];
  filters: { search: string; className: string; section: string };
  total: number;
  page: number;
  pageSize: number;
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState(filters.search);
  const [busy, setBusy] = useState<string | null>(null);

  const allSelected = students.length > 0 && selected.size === students.length;
  const sectionOptions = useMemo(
    () => Array.from(new Set(classes.filter((c) => !filters.className || c.class === filters.className).map((c) => c.section).filter(Boolean))),
    [classes, filters.className],
  );

  const applyFilters = (next: Partial<typeof filters> & { page?: number }) => {
    const params = new URLSearchParams();
    const merged = { ...filters, ...next };
    if (merged.search) params.set("q", merged.search);
    if (merged.className) params.set("class", merged.className);
    if (merged.section) params.set("section", merged.section);
    if (next.page && next.page > 1) params.set("page", String(next.page));
    router.push(`/dashboard/students${params.toString() ? `?${params.toString()}` : ""}`);
  };

  const remove = async (student: StudentRow) => {
    if (!window.confirm(`Delete ${student.full_name}? This also removes the saved photograph. Documents already generated are kept.`)) return;
    setBusy(student.id);
    const res = await fetch(`/api/students/${student.id}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    setBusy(null);
    if (!res.ok) {
      window.alert(data.error || "Could not delete this student.");
      return;
    }
    router.refresh();
  };

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="space-y-4">
      <div className="card-base flex flex-wrap items-end gap-3 p-4">
        <form
          className="flex flex-1 flex-wrap items-end gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            applyFilters({ search, page: 1 });
          }}
        >
          <div className="min-w-[200px] flex-1">
            <label className="label-base" htmlFor="student-search">Search</label>
            <div className="relative">
              <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input
                id="student-search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Name, admission or roll number"
                className="pl-9"
              />
            </div>
          </div>
          <div className="w-32">
            <label className="label-base" htmlFor="class-filter">Class</label>
            <Select
              id="class-filter"
              value={filters.className}
              onChange={(event) => applyFilters({ className: event.target.value, section: "", page: 1 })}
            >
              <option value="">All</option>
              {Array.from(new Set(classes.map((c) => c.class))).filter(Boolean).map((value) => (
                <option key={value} value={value}>{value}</option>
              ))}
            </Select>
          </div>
          <div className="w-32">
            <label className="label-base" htmlFor="section-filter">Section</label>
            <Select
              id="section-filter"
              value={filters.section}
              onChange={(event) => applyFilters({ section: event.target.value, page: 1 })}
            >
              <option value="">All</option>
              {sectionOptions.map((value) => (
                <option key={value} value={value}>{value}</option>
              ))}
            </Select>
          </div>
          <Button type="submit" variant="secondary">Apply</Button>
        </form>
        <div className="flex gap-2">
          <LinkButton href="/dashboard/students/import" variant="secondary">
            <Upload size={15} /> Import
          </LinkButton>
          <LinkButton href="/dashboard/students/new">
            <UserPlus size={15} /> Add student
          </LinkButton>
        </div>
      </div>

      {selected.size > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-royal-200 bg-royal-50 px-4 py-2.5">
          <p className="text-[13px] font-medium text-royal-900">{selected.size} student{selected.size === 1 ? "" : "s"} selected</p>
          <div className="flex gap-2">
            <Button size="sm" variant="secondary" onClick={() => setSelected(new Set())}>Clear</Button>
            <Link
              href={`/dashboard/id-cards?ids=${Array.from(selected).join(",")}`}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-royal-700 px-3 text-[13px] font-medium text-white hover:bg-royal-800"
            >
              <IdCard size={14} /> Generate ID cards
            </Link>
          </div>
        </div>
      ) : null}

      <div className="card-base overflow-hidden">
        {students.length === 0 ? (
          <EmptyState
            icon={<Users size={20} />}
            title="No students found"
            description={filters.search || filters.className ? "Try a different search or clear the filters." : "Add your first student or import a class from a spreadsheet."}
            action={<LinkButton href="/dashboard/students/new"><UserPlus size={15} /> Add student</LinkButton>}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-[11.5px] uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="w-10 px-4 py-2.5">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={(event) =>
                        setSelected(event.target.checked ? new Set(students.map((s) => s.id)) : new Set())
                      }
                      aria-label="Select all students"
                      className="h-3.5 w-3.5 rounded border-slate-300 accent-royal-700"
                    />
                  </th>
                  <th className="px-3 py-2.5 font-medium">Student</th>
                  <th className="px-3 py-2.5 font-medium">Admission</th>
                  <th className="px-3 py-2.5 font-medium">Class</th>
                  <th className="px-3 py-2.5 font-medium">Roll</th>
                  <th className="px-3 py-2.5 font-medium">Contact</th>
                  <th className="px-4 py-2.5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((student) => (
                  <tr key={student.id} className="text-[13px] hover:bg-slate-50/60">
                    <td className="px-4 py-2.5">
                      <input
                        type="checkbox"
                        checked={selected.has(student.id)}
                        onChange={(event) => {
                          const next = new Set(selected);
                          if (event.target.checked) next.add(student.id);
                          else next.delete(student.id);
                          setSelected(next);
                        }}
                        aria-label={`Select ${student.full_name}`}
                        className="h-3.5 w-3.5 rounded border-slate-300 accent-royal-700"
                      />
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-2.5">
                        <div className="grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-full bg-slate-100 text-[11px] font-semibold text-slate-500">
                          {student.photoUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={student.photoUrl} alt="" className="h-full w-full object-cover" />
                          ) : (
                            student.full_name.slice(0, 1).toUpperCase()
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">{student.full_name}</p>
                          <p className="text-[11.5px] text-slate-500">{student.father_name || "—"}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">{student.admission_no}</td>
                    <td className="px-3 py-2.5 text-slate-600">
                      {student.class ? `${student.class}${student.section ? ` - ${student.section}` : ""}` : "—"}
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">{student.roll_no || "—"}</td>
                    <td className="px-3 py-2.5 text-slate-600">{student.parent_phone || student.phone || "—"}</td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center justify-end gap-1">
                        <Badge tone={student.photo_key ? "green" : "slate"}>{student.photo_key ? "Photo" : "No photo"}</Badge>
                        <Link
                          href={`/dashboard/students/${student.id}`}
                          className="grid h-7 w-7 place-items-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                          aria-label={`Edit ${student.full_name}`}
                        >
                          <Pencil size={14} />
                        </Link>
                        <button
                          onClick={() => remove(student)}
                          disabled={busy === student.id}
                          className="grid h-7 w-7 place-items-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                          aria-label={`Delete ${student.full_name}`}
                        >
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

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-4 py-3 text-[12.5px] text-slate-500">
          <p>
            Showing {students.length === 0 ? 0 : (page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)} of {total} students
          </p>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => applyFilters({ page: page - 1 })}>Previous</Button>
            <span className="px-1">Page {page} of {totalPages}</span>
            <Button size="sm" variant="secondary" disabled={page >= totalPages} onClick={() => applyFilters({ page: page + 1 })}>Next</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
