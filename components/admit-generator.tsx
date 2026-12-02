"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Download, FileText, Printer } from "lucide-react";
import { Alert, Badge, Button, Field, Input, LinkButton, Select } from "./ui";
import { CardSidePreview } from "./card-preview";
import { layoutAdmitCard } from "@/lib/card-layout";
import type { CardSchoolContext, CardStudentContext } from "@/lib/fields";
import { ADMIT_CARD_TEMPLATES, getAdmitTemplate } from "@/lib/templates/id-cards";
import type { GenStudent } from "./id-card-generator";

export interface AdmitExam {
  id: string;
  name: string;
  session: string | null;
  class: string | null;
  start_date: string | null;
  end_date: string | null;
  centre: string | null;
  instructions: string | null;
  subjects: { subject: string; exam_date: string | null; start_time: string | null; end_time: string | null }[];
}

export function AdmitGenerator({
  exams,
  students,
  school,
  initialExam,
  initialTemplate,
}: {
  exams: AdmitExam[];
  students: GenStudent[];
  school: CardSchoolContext;
  initialExam?: string;
  initialTemplate?: string;
}) {
  const router = useRouter();
  const [examId, setExamId] = useState(initialExam || exams[0]?.id || "");
  const [templateId, setTemplateId] = useState(initialTemplate || ADMIT_CARD_TEMPLATES[0].id);
  const [mode, setMode] = useState<"selected" | "class">("class");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [classFilter, setClassFilter] = useState("");
  const [centre, setCentre] = useState("");
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ documentId: string; title: string; students: number } | null>(null);

  const exam = exams.find((item) => item.id === examId) ?? exams[0];
  const template = getAdmitTemplate(templateId) ?? ADMIT_CARD_TEMPLATES[0];
  const classOptions = useMemo(
    () => Array.from(new Set(students.map((s) => s.className).filter(Boolean) as string[])).sort(),
    [students],
  );
  const examClassStudents = useMemo(
    () =>
      exam?.class
        ? students.filter((student) => student.className === exam.class && (!classFilter || student.section === classFilter))
        : students.filter((student) => !classFilter || student.className === classFilter),
    [students, exam?.class, classFilter],
  );

  const previewStudent: CardStudentContext = students.find((s) => selected.has(s.id)) ?? examClassStudents[0] ?? {
    fullName: "Student Name",
    fatherName: "Father's Name",
    className: exam?.class ?? "10",
    section: "A",
    rollNo: "12",
    admissionNo: "ADM-0001",
    dob: "2009-01-01",
  };

  const preview = useMemo(() => {
    if (!exam) return null;
    return layoutAdmitCard(template.palette, template.font, template.variant, school, previewStudent, {
      examName: exam.name,
      session: exam.session,
      className: exam.class,
      startDate: exam.start_date,
      endDate: exam.end_date,
      centre: centre || exam.centre,
      instructions: exam.instructions,
      subjects: exam.subjects,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examId, templateId, exam?.name, exam?.session, exam?.centre, exam?.instructions, JSON.stringify(exam?.subjects), school.name, school.logoUrl, centre, previewStudent.fullName, previewStudent.photoUrl, previewStudent.rollNo]);

  const generate = async () => {
    setGenerating(true);
    setError(null);
    try {
      const res = await fetch("/api/cards/admit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          examId,
          templateId,
          classWise: mode === "class",
          studentIds: mode === "selected" ? Array.from(selected) : [],
          centre,
        }),
      });
      const data = await res.json();
      if (!res.ok || data.ok === false) throw new Error(data.error || "Generation failed.");
      setResult({ documentId: data.documentId, title: data.title, students: data.students });
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed.");
    } finally {
      setGenerating(false);
    }
  };

  if (exams.length === 0) {
    return (
      <div className="card-base p-8 text-center">
        <FileText size={22} className="mx-auto text-slate-300" />
        <h2 className="mt-3 text-[15px] font-semibold text-slate-900">Create an examination first</h2>
        <p className="mx-auto mt-1 max-w-md text-[13px] text-slate-500">
          Admit cards need an examination name, subject schedule and centre details.
        </p>
        <div className="mt-4"><LinkButton href="/dashboard/exams">Create examination</LinkButton></div>
      </div>
    );
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-5">
        <div className="card-base p-5">
          <h2 className="text-[14px] font-semibold text-slate-900">Examination &amp; design</h2>
          <div className="mt-4">
            <p className="label-base">One-click admit card template ({ADMIT_CARD_TEMPLATES.length} designs)</p>
            <div className="flex flex-wrap gap-1.5 rounded-lg border border-slate-100 bg-slate-50/70 p-2">
              {ADMIT_CARD_TEMPLATES.map((item) => {
                const active = templateId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTemplateId(item.id)}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11.5px] font-medium transition ${
                      active
                        ? "border-royal-600 bg-royal-700 text-white shadow-sm"
                        : "border-slate-200 bg-white text-slate-700 hover:border-royal-300 hover:bg-royal-50/40"
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full border border-black/10"
                      style={{ background: item.palette.header }}
                    />
                    {item.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Examination">
              <Select value={examId} onChange={(event) => setExamId(event.target.value)}>
                {exams.map((item) => (
                  <option key={item.id} value={item.id}>{item.name}</option>
                ))}
              </Select>
            </Field>
            <Field label="Admit card design">
              <Select value={templateId} onChange={(event) => setTemplateId(event.target.value)}>
                {ADMIT_CARD_TEMPLATES.map((item) => (
                  <option key={item.id} value={item.id}>{item.name}</option>
                ))}
              </Select>
            </Field>
            <Field label="Examination centre" hint="Defaults to the centre saved on the examination.">
              <Input value={centre} onChange={(event) => setCentre(event.target.value)} placeholder={exam?.centre ?? "Main campus"} />
            </Field>
            <div>
              <p className="label-base">Students</p>
              <div className="flex gap-4 pt-1.5">
                <label className="flex items-center gap-2 text-[12.5px] text-slate-700">
                  <input type="radio" checked={mode === "class"} onChange={() => setMode("class")} className="accent-royal-700" />
                  Whole class
                </label>
                <label className="flex items-center gap-2 text-[12.5px] text-slate-700">
                  <input type="radio" checked={mode === "selected"} onChange={() => setMode("selected")} className="accent-royal-700" />
                  Selected students
                </label>
              </div>
            </div>
          </div>

          {exam ? (
            <div className="mt-4 rounded-lg border border-slate-100 bg-slate-50/70 p-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="blue">{exam.subjects.length} subjects</Badge>
                {exam.class ? <Badge tone="slate">Class {exam.class}</Badge> : null}
                {exam.session ? <Badge tone="slate">Session {exam.session}</Badge> : null}
                <span className="text-[11.5px] text-slate-500">
                  {exam.start_date ? `${exam.start_date}${exam.end_date ? ` → ${exam.end_date}` : ""}` : "Dates not set"}
                </span>
              </div>
              {exam.subjects.length === 0 ? (
                <p className="mt-2 text-[12px] text-amber-700">No subjects scheduled. Add subjects in Examinations for a complete schedule table.</p>
              ) : null}
            </div>
          ) : null}
        </div>

        {mode === "selected" ? (
          <div className="card-base overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3">
              <h2 className="text-[14px] font-semibold text-slate-900">Select students</h2>
              <div className="flex items-center gap-2">
                <Select value={classFilter} onChange={(event) => setClassFilter(event.target.value)} className="h-8 w-32 py-1 text-[12px]">
                  <option value="">All classes</option>
                  {classOptions.map((value) => (
                    <option key={value} value={value}>Class {value}</option>
                  ))}
                </Select>
                <Button size="sm" variant="secondary" onClick={() => setSelected(new Set(examClassStudents.map((s) => s.id)))}>
                  Select all
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setSelected(new Set())}>Clear</Button>
              </div>
            </div>
            <div className="thin-scroll max-h-72 overflow-y-auto">
              {examClassStudents.length === 0 ? (
                <p className="p-4 text-[12.5px] text-slate-500">No students match this filter.</p>
              ) : (
                examClassStudents.map((student) => (
                  <label key={student.id} className="flex cursor-pointer items-center gap-2.5 border-b border-slate-100 px-5 py-2 text-[12.5px] last:border-0 hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={selected.has(student.id)}
                      onChange={(event) => {
                        const next = new Set(selected);
                        if (event.target.checked) next.add(student.id);
                        else next.delete(student.id);
                        setSelected(next);
                      }}
                      className="h-3.5 w-3.5 rounded accent-royal-700"
                    />
                    <span className="font-medium text-slate-800">{student.fullName}</span>
                    <span className="text-slate-500">{student.admissionNo}</span>
                    <span className="ml-auto text-slate-400">{student.className}{student.section ? `-${student.section}` : ""}</span>
                  </label>
                ))
              )}
            </div>
          </div>
        ) : null}
      </div>

      <div className="space-y-4">
        <div className="card-base p-5">
          <h2 className="text-[14px] font-semibold text-slate-900">Live preview</h2>
          <p className="mt-1 text-[11.5px] text-slate-500">A5 portrait · 148 × 210 mm</p>
          <div className="mt-3 flex justify-center">
            {preview ? <CardSidePreview side={preview} scale={0.78} /> : null}
          </div>
        </div>

        <div className="card-base p-5">
          <h2 className="text-[14px] font-semibold text-slate-900">Generate</h2>
          <p className="mt-1 text-[12px] text-slate-500">
            {mode === "class"
              ? `${examClassStudents.length} student${examClassStudents.length === 1 ? "" : "s"} in class ${exam?.class ?? "all"}`
              : `${selected.size} selected student${selected.size === 1 ? "" : "s"}`}
          </p>
          {error ? <div className="mt-3"><Alert tone="error">{error}</Alert></div> : null}
          <Button className="mt-3 w-full" onClick={generate} loading={generating} disabled={mode === "class" ? examClassStudents.length === 0 : selected.size === 0}>
            <FileText size={15} /> Generate admit cards
          </Button>
          <p className="mt-2 text-center text-[11px] text-slate-500">One A5 page per student, saved to document history.</p>
        </div>

        {result ? (
          <div className="card-base overflow-hidden">
            <div className="flex items-center gap-2 border-b border-slate-100 bg-emerald-50/60 px-4 py-3">
              <CheckCircle2 size={16} className="text-emerald-600" />
              <div className="min-w-0">
                <p className="truncate text-[12.5px] font-semibold text-emerald-900">Admit cards generated</p>
                <p className="text-[11px] text-emerald-700">{result.students} student{result.students === 1 ? "" : "s"}</p>
              </div>
            </div>
            <iframe title="Admit card preview" src={`/api/documents/${result.documentId}/file`} className="h-64 w-full border-0 bg-slate-100" />
            <div className="flex flex-wrap gap-2 p-3">
              <a href={`/api/documents/${result.documentId}/file?download=1`} className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-royal-700 px-3 text-[12.5px] font-medium text-white hover:bg-royal-800">
                <Download size={13} /> Download
              </a>
              <button onClick={() => window.open(`/api/documents/${result.documentId}/file`, "_blank")} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-[12.5px] font-medium text-slate-700 hover:bg-slate-50">
                <Printer size={13} /> Print
              </button>
              <LinkButton href={`/dashboard/documents?open=${result.documentId}`} variant="ghost" size="sm">Documents</LinkButton>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
