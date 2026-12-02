"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CalendarDays, FileCheck2, Pencil, Plus, Trash2, X } from "lucide-react";
import { Alert, Button, EmptyState, Field, Input, LinkButton, Select, Textarea, formatDateTime } from "./ui";
import type { ExaminationRow } from "@/lib/types";

interface SubjectRow {
  subject: string;
  exam_date: string;
  start_time: string;
  end_time: string;
}

export interface ExamWithSubjects extends ExaminationRow {
  subjects: { id: string; subject: string; exam_date: string | null; start_time: string | null; end_time: string | null }[];
}

const emptyForm = (session: string) => ({
  name: "",
  session,
  className: "",
  startDate: "",
  endDate: "",
  centre: "",
  instructions:
    "Carry this admit card to the examination hall. Reach the centre at least 30 minutes before the examination begins.",
});

export function ExamsManager({ exams, session }: { exams: ExamWithSubjects[]; session: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm(session));
  const [subjects, setSubjects] = useState<SubjectRow[]>([{ subject: "", exam_date: "", start_time: "09:00", end_time: "12:00" }]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const startCreate = () => {
    setEditingId(null);
    setForm(emptyForm(session));
    setSubjects([{ subject: "", exam_date: "", start_time: "09:00", end_time: "12:00" }]);
    setError(null);
    setOpen(true);
  };

  const startEdit = (exam: ExamWithSubjects) => {
    setEditingId(exam.id);
    setForm({
      name: exam.name,
      session: exam.session ?? session,
      className: exam.class ?? "",
      startDate: exam.start_date ?? "",
      endDate: exam.end_date ?? "",
      centre: exam.centre ?? "",
      instructions: exam.instructions ?? "",
    });
    setSubjects(
      exam.subjects.length
        ? exam.subjects.map((s) => ({
            subject: s.subject,
            exam_date: s.exam_date ?? "",
            start_time: s.start_time ?? "",
            end_time: s.end_time ?? "",
          }))
        : [{ subject: "", exam_date: "", start_time: "", end_time: "" }],
    );
    setError(null);
    setOpen(true);
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(editingId ? `/api/exams/${editingId}` : "/api/exams", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, subjects }),
      });
      const data = await res.json();
      if (!res.ok || data.ok === false) throw new Error(data.error || "Could not save the examination.");
      setOpen(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the examination.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (exam: ExamWithSubjects) => {
    if (!window.confirm(`Delete "${exam.name}"? Its subject schedule is removed. Admit card PDFs already generated are kept.`)) return;
    setBusyId(exam.id);
    await fetch(`/api/exams/${exam.id}`, { method: "DELETE" });
    setBusyId(null);
    router.refresh();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13px] text-slate-500">{exams.length} examination{exams.length === 1 ? "" : "s"} configured</p>
        <Button onClick={startCreate}><Plus size={15} /> New examination</Button>
      </div>

      {open ? (
        <form onSubmit={save} className="card-base p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[14px] font-semibold text-slate-900">{editingId ? "Edit examination" : "Create examination"}</h2>
            <button type="button" onClick={() => setOpen(false)} className="text-slate-400 hover:text-slate-700" aria-label="Close">
              <X size={17} />
            </button>
          </div>
          {error ? <div className="mt-3"><Alert tone="error">{error}</Alert></div> : null}
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Examination name" required>
              <Input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Annual Examination 2026" />
            </Field>
            <Field label="Academic session">
              <Input value={form.session} onChange={(event) => setForm({ ...form, session: event.target.value })} placeholder="2025-26" />
            </Field>
            <Field label="Class">
              <Input value={form.className} onChange={(event) => setForm({ ...form, className: event.target.value })} placeholder="10" />
            </Field>
            <Field label="Examination centre">
              <Input value={form.centre} onChange={(event) => setForm({ ...form, centre: event.target.value })} placeholder="Main campus examination hall" />
            </Field>
            <Field label="Start date">
              <Input type="date" value={form.startDate} onChange={(event) => setForm({ ...form, startDate: event.target.value })} />
            </Field>
            <Field label="End date">
              <Input type="date" value={form.endDate} onChange={(event) => setForm({ ...form, endDate: event.target.value })} />
            </Field>
            <Field label="General instructions" className="sm:col-span-2">
              <Textarea rows={2} value={form.instructions} onChange={(event) => setForm({ ...form, instructions: event.target.value })} />
            </Field>
          </div>

          <div className="mt-5">
            <div className="flex items-center justify-between">
              <p className="text-[13px] font-semibold text-slate-900">Subject schedule</p>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => setSubjects([...subjects, { subject: "", exam_date: "", start_time: "", end_time: "" }])}
              >
                <Plus size={13} /> Add subject
              </Button>
            </div>
            <div className="mt-3 space-y-2">
              {subjects.map((subject, index) => (
                <div key={index} className="grid grid-cols-2 gap-2 sm:grid-cols-[1.4fr_1fr_0.8fr_0.8fr_auto]">
                  <Input
                    value={subject.subject}
                    onChange={(event) => setSubjects(subjects.map((s, i) => (i === index ? { ...s, subject: event.target.value } : s)))}
                    placeholder="Subject"
                    className="h-9 py-1 text-[12.5px]"
                  />
                  <Input
                    type="date"
                    value={subject.exam_date}
                    onChange={(event) => setSubjects(subjects.map((s, i) => (i === index ? { ...s, exam_date: event.target.value } : s)))}
                    className="h-9 py-1 text-[12.5px]"
                  />
                  <Input
                    type="time"
                    value={subject.start_time}
                    onChange={(event) => setSubjects(subjects.map((s, i) => (i === index ? { ...s, start_time: event.target.value } : s)))}
                    className="h-9 py-1 text-[12.5px]"
                  />
                  <Input
                    type="time"
                    value={subject.end_time}
                    onChange={(event) => setSubjects(subjects.map((s, i) => (i === index ? { ...s, end_time: event.target.value } : s)))}
                    className="h-9 py-1 text-[12.5px]"
                  />
                  <button
                    type="button"
                    onClick={() => setSubjects(subjects.filter((_, i) => i !== index))}
                    className="grid h-9 w-9 place-items-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600"
                    aria-label="Remove subject"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>{editingId ? "Save changes" : "Create examination"}</Button>
          </div>
        </form>
      ) : null}

      <div className="card-base overflow-hidden">
        {exams.length === 0 ? (
          <EmptyState
            icon={<FileCheck2 size={20} />}
            title="No examinations yet"
            description="Create an examination with its subject schedule to generate admit cards."
            action={<Button size="sm" onClick={startCreate}><Plus size={13} /> New examination</Button>}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-[13px]">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-[11.5px] uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Examination</th>
                  <th className="px-3 py-2.5 font-medium">Class</th>
                  <th className="px-3 py-2.5 font-medium">Session</th>
                  <th className="px-3 py-2.5 font-medium">Subjects</th>
                  <th className="px-3 py-2.5 font-medium">Created</th>
                  <th className="px-4 py-2.5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {exams.map((exam) => (
                  <tr key={exam.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-2.5">
                      <p className="font-medium text-slate-900">{exam.name}</p>
                      <p className="text-[11.5px] text-slate-500">
                        {exam.start_date ? `${exam.start_date}${exam.end_date ? ` → ${exam.end_date}` : ""}` : "Schedule not set"}
                      </p>
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">{exam.class || "—"}</td>
                    <td className="px-3 py-2.5 text-slate-600">{exam.session || "—"}</td>
                    <td className="px-3 py-2.5 text-slate-600">{exam.subjects.length}</td>
                    <td className="px-3 py-2.5 text-slate-500">{formatDateTime(exam.created_at)}</td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center justify-end gap-1">
                        <LinkButton href={`/dashboard/admit-cards?exam=${exam.id}`} variant="subtle" size="sm">
                          <CalendarDays size={13} /> Admit cards
                        </LinkButton>
                        <button onClick={() => startEdit(exam)} className="grid h-7 w-7 place-items-center rounded-md text-slate-500 hover:bg-slate-100" aria-label="Edit">
                          <Pencil size={14} />
                        </button>
                        <button onClick={() => remove(exam)} disabled={busyId === exam.id} className="grid h-7 w-7 place-items-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label="Delete">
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
    </div>
  );
}
