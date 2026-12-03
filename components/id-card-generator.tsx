"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Download,
  ExternalLink,
  IdCard,
  Loader2,
  Printer,
  Sparkles,
  Users,
} from "lucide-react";
import { Alert, Badge, Button, Field, Input, LinkButton, Select } from "./ui";
import { CardSidePreview } from "./card-preview";
import { layoutIdCardBack, layoutIdCardFront, type CardOptions } from "@/lib/card-layout";
import { CARD_FIELDS, DEFAULT_CARD_FIELDS, type CardSchoolContext, type CardStudentContext } from "@/lib/fields";
import { getCardTemplate } from "@/lib/templates/id-cards";

export interface GenStudent {
  id: string;
  fullName: string;
  fatherName?: string | null;
  motherName?: string | null;
  className?: string | null;
  section?: string | null;
  rollNo?: string | null;
  admissionNo?: string | null;
  dob?: string | null;
  gender?: string | null;
  bloodGroup?: string | null;
  phone?: string | null;
  parentPhone?: string | null;
  address?: string | null;
  photoKey?: string | null;
  photoUrl?: string | null;
}

export interface GenTemplate {
  id: string;
  name: string;
  category: string;
  orientation: string;
}

const FIELD_OPTIONS = CARD_FIELDS.filter((field) => field.key !== "name");

export function IdCardGenerator({
  templates,
  students,
  school,
  initialIds = [],
  initialTemplate,
}: {
  templates: GenTemplate[];
  students: GenStudent[];
  school: CardSchoolContext;
  initialIds?: string[];
  initialTemplate?: string;
}) {
  const router = useRouter();
  const initialTplObj = getCardTemplate(initialTemplate || templates[0]?.id || "modern-blue");
  const [templateId, setTemplateId] = useState(initialTemplate || templates[0]?.id || "modern-blue");
  const [fields, setFields] = useState<string[]>(DEFAULT_CARD_FIELDS);
  const [colors, setColors] = useState<Record<string, string>>({});
  const [font, setFont] = useState<"helvetica" | "times">(initialTplObj?.font ?? "helvetica");
  const [orientation, setOrientation] = useState<"landscape" | "portrait" | "">("");

  const selectTemplate = (nextId: string) => {
    setTemplateId(nextId);
    const tpl = getCardTemplate(nextId);
    if (tpl) setFont(tpl.font);
    setOrientation("");
  };
  const [layout, setLayout] = useState<"card" | "single" | "4" | "6" | "8">("card");
  const [includeBack, setIncludeBack] = useState(true);
  const [showQr, setShowQr] = useState(false);
  const [customText, setCustomText] = useState("");
  const [signature, setSignature] = useState(school.principalName ?? "");
  const [title, setTitle] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set(initialIds));
  const [classFilter, setClassFilter] = useState("");
  const [search, setSearch] = useState("");
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ documentId: string; title: string; students: number } | null>(null);

  const template = getCardTemplate(templateId) ?? getCardTemplate("modern-blue")!;

  const classOptions = useMemo(
    () => Array.from(new Set(students.map((s) => s.className).filter(Boolean) as string[])).sort(),
    [students],
  );

  const filteredStudents = useMemo(
    () =>
      students.filter((student) => {
        if (classFilter && student.className !== classFilter) return false;
        if (!search.trim()) return true;
        const needle = search.toLowerCase();
        return (
          student.fullName.toLowerCase().includes(needle) ||
          (student.admissionNo ?? "").toLowerCase().includes(needle) ||
          (student.rollNo ?? "").toLowerCase().includes(needle)
        );
      }),
    [students, classFilter, search],
  );

  const previewStudent: CardStudentContext =
    students.find((s) => selected.has(s.id)) ?? filteredStudents[0] ?? students[0] ?? {
      fullName: "Student Name",
      fatherName: "Father's Name",
      className: "10",
      section: "A",
      rollNo: "12",
      admissionNo: "ADM-0001",
      dob: "2009-01-01",
      bloodGroup: "O+",
      phone: "+91 98765 43210",
    };

  const options: CardOptions = useMemo(
    () => ({
      fields,
      palette: colors,
      font,
      orientation: orientation || template.orientation,
      showQr,
      customText,
      signature,
    }),
    [fields, colors, font, orientation, template.orientation, showQr, customText, signature],
  );

  const front = useMemo(
    () => layoutIdCardFront(template, school, previewStudent, options),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [templateId, school.name, school.address, school.phone, school.session, school.logoUrl, JSON.stringify(options), previewStudent.fullName, previewStudent.photoUrl, previewStudent.className, previewStudent.rollNo, previewStudent.admissionNo],
  );
  const back = useMemo(
    () => layoutIdCardBack(template, school, previewStudent, options),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [templateId, school.name, school.address, school.phone, school.session, school.logoUrl, JSON.stringify(options), previewStudent.fullName, previewStudent.photoUrl],
  );

  const toggleField = (key: string) =>
    setFields((current) => (current.includes(key) ? current.filter((k) => k !== key) : [...current, key]));

  const generate = async () => {
    if (selected.size === 0) {
      setError("Select at least one student to generate cards.");
      return;
    }
    setGenerating(true);
    setError(null);
    try {
      const res = await fetch("/api/cards/id", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateId,
          studentIds: Array.from(selected),
          layout,
          includeBack,
          fields,
          colors,
          font,
          orientation: orientation || template.orientation,
          customText,
          signature,
          showQr,
          title,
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

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_400px]">
      <div className="space-y-5">
        <div className="card-base p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[14px] font-semibold text-slate-900">Design &amp; fields</h2>
            <Badge tone="blue">{template.name}</Badge>
          </div>
          <div className="mt-4">
            <p className="label-base">One-click template picker ({templates.length} designs)</p>
            <div className="thin-scroll flex max-h-36 flex-wrap gap-1.5 overflow-y-auto rounded-lg border border-slate-100 bg-slate-50/70 p-2">
              {templates.map((item) => {
                const tpl = getCardTemplate(item.id);
                const active = templateId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectTemplate(item.id)}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11.5px] font-medium transition ${
                      active
                        ? "border-royal-600 bg-royal-700 text-white shadow-sm"
                        : "border-slate-200 bg-white text-slate-700 hover:border-royal-300 hover:bg-royal-50/40"
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full border border-black/10"
                      style={{ background: tpl?.palette.header ?? "#1d4ed8" }}
                    />
                    {item.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Template">
              <Select value={templateId} onChange={(event) => selectTemplate(event.target.value)}>
                {templates.map((item) => (
                  <option key={item.id} value={item.id}>{item.name} · {item.category}</option>
                ))}
              </Select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Orientation">
                <Select value={orientation || template.orientation} onChange={(event) => setOrientation(event.target.value as "landscape" | "portrait")}>
                  <option value="landscape">Landscape</option>
                  <option value="portrait">Portrait</option>
                </Select>
              </Field>
              <Field label="Font">
                <Select value={font} onChange={(event) => setFont(event.target.value as "helvetica" | "times")}>
                  <option value="helvetica">Sans (Helvetica)</option>
                  <option value="times">Serif (Times)</option>
                </Select>
              </Field>
            </div>
          </div>

          <div className="mt-4">
            <p className="label-base">Information shown</p>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {FIELD_OPTIONS.map((field) => (
                <label key={field.key} className="flex items-center gap-2 rounded-md px-1.5 py-1 text-[12px] text-slate-600 hover:bg-slate-50">
                  <input
                    type="checkbox"
                    checked={fields.includes(field.key)}
                    onChange={() => toggleField(field.key)}
                    className="h-3.5 w-3.5 rounded border-slate-300 accent-royal-700"
                  />
                  {field.label}
                </label>
              ))}
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-4">
            {[
              { key: "header", label: "Header" },
              { key: "accent", label: "Accent" },
              { key: "bg", label: "Background" },
              { key: "text", label: "Text" },
            ].map((item) => (
              <div key={item.key}>
                <label className="label-base" htmlFor={`color-${item.key}`}>{item.label}</label>
                <div className="flex items-center gap-2">
                  <input
                    id={`color-${item.key}`}
                    type="color"
                    value={colors[item.key] ?? (template.palette as unknown as Record<string, string>)[item.key]}
                    onChange={(event) => setColors((current) => ({ ...current, [item.key]: event.target.value }))}
                    className="h-8 w-10 cursor-pointer rounded border border-slate-200 bg-white"
                  />
                  <span className="text-[11px] uppercase text-slate-400">{colors[item.key] ?? "default"}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Field label="Custom text on back" hint="Optional line printed on the card back.">
              <Input value={customText} onChange={(event) => setCustomText(event.target.value)} placeholder="Property of the school" maxLength={120} />
            </Field>
            <Field label="Signature name">
              <Input value={signature} onChange={(event) => setSignature(event.target.value)} placeholder="Principal name" />
            </Field>
          </div>

          <div className="mt-4 flex flex-wrap gap-5">
            <label className="flex items-center gap-2 text-[12.5px] text-slate-700">
              <input type="checkbox" checked={includeBack} onChange={(event) => setIncludeBack(event.target.checked)} className="h-3.5 w-3.5 rounded accent-royal-700" />
              Include back side
            </label>
            <label className="flex items-center gap-2 text-[12.5px] text-slate-700">
              <input type="checkbox" checked={showQr} onChange={(event) => setShowQr(event.target.checked)} className="h-3.5 w-3.5 rounded accent-royal-700" />
              Add QR code
            </label>
          </div>
        </div>

        <div className="card-base overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <h2 className="text-[14px] font-semibold text-slate-900">Students</h2>
              <Badge tone={selected.size ? "blue" : "slate"}>{selected.size} selected</Badge>
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="secondary" onClick={() => setSelected(new Set(filteredStudents.map((s) => s.id)))}>
                Select all {filteredStudents.length}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setSelected(new Set())}>Clear</Button>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 border-b border-slate-100 px-5 py-3">
            <Select value={classFilter} onChange={(event) => setClassFilter(event.target.value)} className="h-9 w-36 py-1 text-[12.5px]">
              <option value="">All classes</option>
              {classOptions.map((value) => (
                <option key={value} value={value}>Class {value}</option>
              ))}
            </Select>
            <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search students" className="h-9 flex-1 py-1 text-[12.5px]" />
          </div>
          <div className="thin-scroll max-h-72 overflow-y-auto">
            {students.length === 0 ? (
              <div className="p-6 text-center">
                <p className="text-[13px] text-slate-600">No students yet.</p>
                <div className="mt-3"><LinkButton href="/dashboard/students/new" size="sm">Add your first student</LinkButton></div>
              </div>
            ) : filteredStudents.length === 0 ? (
              <p className="p-6 text-center text-[13px] text-slate-500">No students match this filter.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {filteredStudents.map((student) => (
                  <li key={student.id}>
                    <label className="flex cursor-pointer items-center gap-3 px-5 py-2 hover:bg-slate-50/70">
                      <input
                        type="checkbox"
                        checked={selected.has(student.id)}
                        onChange={(event) => {
                          const next = new Set(selected);
                          if (event.target.checked) next.add(student.id);
                          else next.delete(student.id);
                          setSelected(next);
                        }}
                        className="h-3.5 w-3.5 rounded border-slate-300 accent-royal-700"
                      />
                      <span className="grid h-7 w-7 place-items-center overflow-hidden rounded-full bg-slate-100 text-[10px] font-semibold text-slate-500">
                        {student.photoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={student.photoUrl} alt="" className="h-full w-full object-cover" />
                        ) : (
                          student.fullName.slice(0, 1)
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[12.5px] font-medium text-slate-800">{student.fullName}</span>
                        <span className="block text-[11px] text-slate-500">
                          {student.admissionNo} · {student.className ?? "—"}{student.section ? `-${student.section}` : ""}
                        </span>
                      </span>
                      {student.photoUrl ? null : <Badge tone="amber">No photo</Badge>}
                    </label>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="card-base p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[14px] font-semibold text-slate-900">Live preview</h2>
            <button
              type="button"
              onClick={() => { setColors({}); setOrientation(""); setFont("helvetica"); }}
              className="text-[11.5px] text-slate-500 hover:text-slate-800"
            >
              Reset customisations
            </button>
          </div>
          <p className="mt-1 text-[11.5px] text-slate-500">
            Showing {previewStudent.fullName}. Cards render at real CR80 size.
          </p>
          <div className="mt-4 flex flex-col items-center gap-4">
            <CardSidePreview side={front} scale={1.15} />
            {includeBack ? <CardSidePreview side={back} scale={1.15} /> : null}
          </div>
        </div>

        <div className="card-base p-5">
          <h2 className="text-[14px] font-semibold text-slate-900">Export</h2>
          <div className="mt-3 space-y-3">
            <Field label="Print layout">
              <Select value={layout} onChange={(event) => setLayout(event.target.value as typeof layout)}>
                <option value="card">Exact card size (CR80 · PVC / Card Printer)</option>
                <option value="single">1 card per A4 page</option>
                <option value="4">4 cards per A4 sheet</option>
                <option value="6">6 cards per A4 sheet</option>
                <option value="8">8 cards per A4 sheet</option>
              </Select>
            </Field>
            <Field label="Document name" hint="Shown in your PDF history.">
              <Input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Class 10 ID cards" maxLength={140} />
            </Field>
            {error ? <Alert tone="error">{error}</Alert> : null}
            <Button className="w-full" onClick={generate} loading={generating} disabled={selected.size === 0}>
              <IdCard size={15} /> Generate PDF ({selected.size})
            </Button>
            <p className="text-center text-[11px] text-slate-500">
              {includeBack ? "Front and back sheets are created for duplex printing." : "Front sides only."}
            </p>
          </div>
        </div>

        {result ? (
          <div className="card-base overflow-hidden">
            <div className="flex items-center gap-2 border-b border-slate-100 bg-emerald-50/60 px-4 py-3">
              <CheckCircle2 size={16} className="text-emerald-600" />
              <div className="min-w-0">
                <p className="truncate text-[12.5px] font-semibold text-emerald-900">PDF generated</p>
                <p className="text-[11px] text-emerald-700">{result.students} student{result.students === 1 ? "" : "s"} · saved to document history</p>
              </div>
            </div>
            <iframe
              title="Generated ID card PDF preview"
              src={`/api/documents/${result.documentId}/file`}
              className="h-64 w-full border-0 bg-slate-100"
            />
            <div className="flex flex-wrap gap-2 p-3">
              <a
                href={`/api/documents/${result.documentId}/file?download=1`}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-royal-700 px-3 text-[12.5px] font-medium text-white hover:bg-royal-800"
              >
                <Download size={13} /> Download
              </a>
              <button
                type="button"
                onClick={() => window.open(`/api/documents/${result.documentId}/file`, "_blank")}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-[12.5px] font-medium text-slate-700 hover:bg-slate-50"
              >
                <Printer size={13} /> Print
              </button>
              <LinkButton href={`/dashboard/documents?open=${result.documentId}`} variant="ghost" size="sm">
                <ExternalLink size={13} /> In documents
              </LinkButton>
            </div>
          </div>
        ) : null}

        <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex items-center gap-2 text-[12.5px] font-semibold text-slate-800">
            <Sparkles size={14} className="text-royal-700" /> Printing tip
          </div>
          <p className="mt-1 text-[11.5px] leading-relaxed text-slate-600">
            Print at 100% scale (disable &ldquo;fit to page&rdquo;) so cards keep their exact 85.60 × 53.98 mm size. Use
            long-edge duplex for front and back alignment.
          </p>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-slate-400">
          <Users size={12} /> {students.length} students available · {templates.length} templates enabled
        </div>
      </div>
    </div>
  );
}
