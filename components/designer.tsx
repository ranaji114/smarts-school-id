"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Copy,
  Download,
  ImagePlus,
  Layers,
  Loader2,
  Plus,
  QrCode,
  Save,
  Square,
  Trash2,
  Type,
  Undo2,
  UserRound,
} from "lucide-react";
import { Alert, Badge, Button, Field, Input, Select } from "./ui";
import { CardSidePreview } from "./card-preview";
import { layoutCustom, type CustomElement, type CustomLayoutJson } from "@/lib/card-layout";
import type { CardSchoolContext } from "@/lib/fields";
import type { GenStudent } from "./id-card-generator";
import { CARD_FIELDS } from "@/lib/fields";

const PPMM = 6;

function starterLayout(orientation: "landscape" | "portrait"): CustomLayoutJson {
  const landscape = orientation === "landscape";
  const W = landscape ? 85.6 : 53.98;
  const H = landscape ? 53.98 : 85.6;
  return {
    orientation,
    background: "#ffffff",
    elements: [
      { id: crypto.randomUUID(), type: "rect", x: 0, y: 0, w: W, h: landscape ? 13 : 18, fill: "#1d4ed8" },
      { id: crypto.randomUUID(), type: "logo", x: 3, y: 3, w: 8, h: 8 },
      {
        id: crypto.randomUUID(),
        type: "field",
        field: "name",
        x: landscape ? 4 : 4,
        y: landscape ? 17 : 22,
        w: landscape ? 52 : 45,
        h: 6,
        size: 3.4,
        color: "#0f172a",
        bold: true,
        align: "left",
      },
      {
        id: crypto.randomUUID(),
        type: "field",
        field: "class",
        x: 4,
        y: landscape ? 23 : 28,
        w: landscape ? 52 : 45,
        h: 4,
        size: 2.2,
        color: "#64748b",
        align: "left",
      },
      { id: crypto.randomUUID(), type: "photo", x: landscape ? 64 : 15, y: landscape ? 17 : 34, w: landscape ? 18 : 24, h: landscape ? 22 : 28 },
      {
        id: crypto.randomUUID(),
        type: "field",
        field: "roll",
        x: 4,
        y: landscape ? 30 : 66,
        w: landscape ? 30 : 45,
        h: 4,
        size: 2.2,
        color: "#334155",
        align: "left",
      },
      {
        id: crypto.randomUUID(),
        type: "field",
        field: "admission",
        x: 4,
        y: landscape ? 35 : 71,
        w: landscape ? 30 : 45,
        h: 4,
        size: 2.2,
        color: "#334155",
        align: "left",
      },
    ],
  };
}

const blankLayout = (orientation: "landscape" | "portrait"): CustomLayoutJson => ({
  orientation,
  background: "#ffffff",
  elements: [],
});

interface SavedTemplate {
  id: string;
  name: string;
  layout: string;
  updated_at: string;
}

export function Designer({
  school,
  students,
  savedTemplates,
  seedFromBuiltin,
  initialTemplateId,
}: {
  school: CardSchoolContext;
  students: GenStudent[];
  savedTemplates: SavedTemplate[];
  seedFromBuiltin?: string;
  initialTemplateId?: string;
}) {
  const router = useRouter();
  const initial = useMemo(() => {
    if (initialTemplateId) {
      const found = savedTemplates.find((template) => template.id === initialTemplateId);
      if (found) {
        try {
          return { layout: JSON.parse(found.layout) as CustomLayoutJson, name: found.name, id: found.id };
        } catch {
          /* fall through */
        }
      }
    }
    if (seedFromBuiltin) {
      return { layout: starterLayout(seedFromBuiltin.includes("vertical") || seedFromBuiltin.includes("portrait") ? "portrait" : "landscape"), name: "", id: null as string | null };
    }
    return { layout: starterLayout("landscape"), name: "", id: null as string | null };
  }, [initialTemplateId, seedFromBuiltin, savedTemplates]);

  const [layout, setLayout] = useState<CustomLayoutJson>(initial.layout);
  const [name, setName] = useState(initial.name);
  const [templateId, setTemplateId] = useState<string | null>(initial.id);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ tone: "success" | "error" | "info"; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState<{ documentId: string; title: string } | null>(null);
  const [printLayout, setPrintLayout] = useState<"card" | "single" | "4" | "6" | "8">("card");
  const [selectedStudents, setSelectedStudents] = useState<Set<string>>(new Set());
  const [uploading, setUploading] = useState(false);
  const imageRef = useRef<HTMLInputElement>(null);

  const W = layout.orientation === "portrait" ? 53.98 : 85.6;
  const H = layout.orientation === "portrait" ? 85.6 : 53.98;
  const selected = layout.elements.find((element) => element.id === selectedId) ?? null;
  const previewStudent = students.find((s) => selectedStudents.has(s.id)) ?? students[0];

  const updateElement = (id: string, patch: Partial<CustomElement>) =>
    setLayout((current) => ({
      ...current,
      elements: current.elements.map((element) => (element.id === id ? { ...element, ...patch } : element)),
    }));

  const addElement = (element: Omit<CustomElement, "id">) => {
    const created = { ...element, id: crypto.randomUUID() } as CustomElement;
    setLayout((current) => ({ ...current, elements: [...current.elements, created] }));
    setSelectedId(created.id);
  };

  const removeElement = (id: string) => {
    setLayout((current) => ({ ...current, elements: current.elements.filter((element) => element.id !== id) }));
    setSelectedId(null);
  };

  const preview = useMemo(
    () =>
      layoutCustom(
        layout,
        school,
        previewStudent
          ? {
              fullName: previewStudent.fullName,
              fatherName: previewStudent.fatherName,
              motherName: previewStudent.motherName,
              className: previewStudent.className,
              section: previewStudent.section,
              rollNo: previewStudent.rollNo,
              admissionNo: previewStudent.admissionNo,
              dob: previewStudent.dob,
              gender: previewStudent.gender,
              bloodGroup: previewStudent.bloodGroup,
              phone: previewStudent.phone,
              parentPhone: previewStudent.parentPhone,
              address: previewStudent.address,
              photoKey: previewStudent.photoKey,
              photoUrl: previewStudent.photoUrl,
            }
          : { fullName: "Student Name", className: "10", section: "A", rollNo: "12", admissionNo: "ADM-0001" },
      ),
    [layout, school, previewStudent],
  );

  const save = async () => {
    if (name.trim().length < 2) {
      setMessage({ tone: "error", text: "Give this design a name before saving." });
      return;
    }
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch(templateId ? `/api/custom-templates/${templateId}` : "/api/custom-templates", {
        method: templateId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, layout, kind: "id" }),
      });
      const data = await res.json();
      if (!res.ok || data.ok === false) throw new Error(data.error || "Could not save the template.");
      if (data.id) setTemplateId(data.id);
      setMessage({ tone: "success", text: templateId ? "Template updated." : "Template saved. It now appears in your saved designs." });
      router.refresh();
    } catch (err) {
      setMessage({ tone: "error", text: err instanceof Error ? err.message : "Save failed." });
    } finally {
      setSaving(false);
    }
  };

  const duplicate = () => {
    setName(`${name || "Untitled"} copy`);
    setTemplateId(null);
    setMessage({ tone: "info", text: "Editing a copy. Save to keep it as a separate template." });
  };

  const deleteTemplate = async () => {
    if (!templateId) return;
    if (!window.confirm("Delete this saved template? Documents already generated are kept.")) return;
    await fetch(`/api/custom-templates/${templateId}`, { method: "DELETE" });
    setTemplateId(null);
    setName("");
    setLayout(starterLayout(layout.orientation));
    setMessage({ tone: "success", text: "Template deleted." });
    router.refresh();
  };

  const uploadImage = async (file: File) => {
    setUploading(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("Could not read image."));
        reader.readAsDataURL(file);
      });
      const res = await fetch("/api/uploads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "asset", dataUrl }),
      });
      const data = await res.json();
      if (!res.ok || data.ok === false) throw new Error(data.error || "Upload failed.");
      addElement({ type: "image", x: 6, y: 6, w: 18, h: 18, imageUrl: data.url, imageKey: data.key });
    } catch (err) {
      setMessage({ tone: "error", text: err instanceof Error ? err.message : "Upload failed." });
    } finally {
      setUploading(false);
    }
  };

  const generate = async () => {
    if (!templateId) {
      setMessage({ tone: "error", text: "Save the design first, then generate cards." });
      return;
    }
    if (selectedStudents.size === 0) {
      setMessage({ tone: "error", text: "Select at least one student." });
      return;
    }
    setGenerating(true);
    setMessage(null);
    try {
      const res = await fetch("/api/cards/custom", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customTemplateId: templateId, studentIds: Array.from(selectedStudents), layout: printLayout }),
      });
      const data = await res.json();
      if (!res.ok || data.ok === false) throw new Error(data.error || "Generation failed.");
      setGenerated({ documentId: data.documentId, title: data.title });
      router.refresh();
    } catch (err) {
      setMessage({ tone: "error", text: err instanceof Error ? err.message : "Generation failed." });
    } finally {
      setGenerating(false);
    }
  };

  const startDrag = (event: React.PointerEvent, element: CustomElement, mode: "move" | "resize") => {
    event.stopPropagation();
    event.preventDefault();
    (event.target as HTMLElement).setPointerCapture(event.pointerId);
    setSelectedId(element.id);
    const startX = event.clientX;
    const startY = event.clientY;
    const origin = { x: element.x, y: element.y, w: element.w, h: element.h };

    const onMove = (moveEvent: PointerEvent) => {
      const dx = (moveEvent.clientX - startX) / PPMM;
      const dy = (moveEvent.clientY - startY) / PPMM;
      if (mode === "move") {
        updateElement(element.id, {
          x: Math.min(Math.max(0, origin.x + dx), W - origin.w),
          y: Math.min(Math.max(0, origin.y + dy), H - origin.h),
        });
      } else {
        updateElement(element.id, {
          w: Math.max(4, Math.min(origin.w + dx, W - origin.x)),
          h: Math.max(3, Math.min(origin.h + dy, H - origin.y)),
        });
      }
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const renderElement = (element: CustomElement) => {
    const common: React.CSSProperties = {
      position: "absolute",
      left: element.x * PPMM,
      top: element.y * PPMM,
      width: element.w * PPMM,
      height: element.h * PPMM,
    };
    const isSelected = element.id === selectedId;
    const outline = isSelected ? "2px solid #2558eb" : "1px dashed rgba(37,88,235,0.35)";
    if (element.type === "rect") {
      return (
        <div key={element.id} onPointerDown={(event) => startDrag(event, element, "move")} style={{ ...common, background: element.fill ?? "#e2e8f0", outline, borderRadius: element.radius ? element.radius * PPMM : 0 }} />
      );
    }
    if (element.type === "text" || element.type === "field") {
      const value =
        element.type === "text"
          ? element.text || "Custom text"
          : CARD_FIELDS.find((f) => f.key === element.field)?.label ?? "Field";
      return (
        <div
          key={element.id}
          onPointerDown={(event) => startDrag(event, element, "move")}
          style={{
            ...common,
            outline,
            color: element.color ?? "#0f172a",
            fontSize: Math.max(6, (element.size ?? 3) * PPMM * 0.95),
            fontWeight: element.bold ? 700 : 400,
            textAlign: element.align ?? "left",
            overflow: "hidden",
            whiteSpace: "nowrap",
            lineHeight: 1.1,
            fontFamily: element.font === "times" ? '"Times New Roman", serif' : "Helvetica, Arial, sans-serif",
            cursor: "move",
            display: "flex",
            alignItems: "center",
            justifyContent:
              element.align === "center" ? "center" : element.align === "right" ? "flex-end" : "flex-start",
          }}
        >
          {value}
        </div>
      );
    }
    return (
      <div key={element.id} onPointerDown={(event) => startDrag(event, element, "move")} style={{ ...common, outline, overflow: "hidden", background: "#eef3fb", cursor: "move" }}>
        {element.type === "logo" && school.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={school.logoUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
        ) : element.type === "photo" && previewStudent?.photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={previewStudent.photoUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : element.type === "image" && element.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={element.imageUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <div className="grid h-full w-full place-items-center text-[10px] text-slate-400">
            {element.type === "logo" ? "Logo" : element.type === "qr" ? "QR" : element.type === "photo" ? "Photo" : "Image"}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="grid gap-5 xl:grid-cols-[240px_minmax(0,1fr)_280px]">
      <div className="space-y-4">
        <div className="card-base p-4">
          <p className="text-[12px] font-semibold uppercase tracking-wide text-slate-500">Add element</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button size="sm" variant="secondary" onClick={() => addElement({ type: "text", x: 8, y: 8, w: 30, h: 5, text: "Custom text", size: 3, color: "#0f172a" })}>
              <Type size={13} /> Text
            </Button>
            <Button size="sm" variant="secondary" onClick={() => addElement({ type: "field", field: "father", x: 8, y: 20, w: 40, h: 4, size: 2.3, color: "#0f172a" })}>
              <Layers size={13} /> Field
            </Button>
            <Button size="sm" variant="secondary" onClick={() => addElement({ type: "rect", x: 20, y: 20, w: 30, h: 2, fill: "#2558eb" })}>
              <Square size={13} /> Shape
            </Button>
            <Button size="sm" variant="secondary" onClick={() => addElement({ type: "photo", x: 64, y: 18, w: 18, h: 22 })}>
              <UserRound size={13} /> Photo
            </Button>
            <Button size="sm" variant="secondary" onClick={() => addElement({ type: "logo", x: 4, y: 4, w: 10, h: 10 })}>
              <Plus size={13} /> Logo
            </Button>
            <Button size="sm" variant="secondary" onClick={() => addElement({ type: "qr", x: 68, y: 34, w: 12, h: 12, color: "#0f172a" })}>
              <QrCode size={13} /> QR code
            </Button>
            <Button size="sm" variant="secondary" className="col-span-2" onClick={() => imageRef.current?.click()} loading={uploading}>
              <ImagePlus size={13} /> Upload image
            </Button>
          </div>
          <input
            ref={imageRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void uploadImage(file);
              event.target.value = "";
            }}
          />
        </div>

        <div className="card-base p-4">
          <p className="text-[12px] font-semibold uppercase tracking-wide text-slate-500">Saved designs</p>
          <div className="thin-scroll mt-2 max-h-64 space-y-1 overflow-y-auto">
            {savedTemplates.length === 0 ? (
              <p className="text-[12px] text-slate-400">No saved templates yet.</p>
            ) : (
              savedTemplates.map((template) => (
                <button
                  key={template.id}
                  onClick={() => {
                    try {
                      setLayout(JSON.parse(template.layout) as CustomLayoutJson);
                      setName(template.name);
                      setTemplateId(template.id);
                      setSelectedId(null);
                      setMessage(null);
                    } catch {
                      setMessage({ tone: "error", text: "That saved template could not be opened." });
                    }
                  }}
                  className={`block w-full truncate rounded-md px-2 py-1.5 text-left text-[12px] ${templateId === template.id ? "bg-royal-50 font-medium text-royal-800" : "text-slate-600 hover:bg-slate-50"}`}
                >
                  {template.name}
                </button>
              ))
            )}
          </div>
        </div>

        <div className="card-base p-4">
          <p className="text-[12px] font-semibold uppercase tracking-wide text-slate-500">Canvas</p>
          <div className="mt-3 space-y-3">
            <Field label="Orientation">
              <Select
                value={layout.orientation}
                onChange={(event) => {
                  const orientation = event.target.value as "landscape" | "portrait";
                  setLayout((current) => ({ ...current, orientation, elements: current.elements.filter((el) => el.x + el.w <= (orientation === "portrait" ? 53.98 : 85.6) && el.y + el.h <= 85.6) }));
                }}
              >
                <option value="landscape">Landscape (85.6 × 53.98)</option>
                <option value="portrait">Portrait (53.98 × 85.6)</option>
              </Select>
            </Field>
            <Field label="Background">
              <input
                type="color"
                value={layout.background}
                onChange={(event) => setLayout((current) => ({ ...current, background: event.target.value }))}
                className="h-8 w-full cursor-pointer rounded border border-slate-200"
              />
            </Field>
            <Button
              size="sm"
              variant="secondary"
              className="w-full"
              onClick={() => {
                if (!window.confirm("Start a blank card? Unsaved changes are lost.")) return;
                setLayout(blankLayout(layout.orientation));
                setSelectedId(null);
                setTemplateId(null);
              }}
            >
              <Undo2 size={13} /> Start blank
            </Button>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="card-base p-4">
          <div className="flex flex-wrap items-center gap-2">
            <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Template name" className="h-9 max-w-xs py-1 text-[13px]" />
            <Button size="sm" onClick={save} loading={saving}><Save size={13} /> {templateId ? "Update" : "Save"}</Button>
            {templateId ? (
              <>
                <Button size="sm" variant="secondary" onClick={duplicate}><Copy size={13} /> Duplicate</Button>
                <Button size="sm" variant="ghost" onClick={deleteTemplate}><Trash2 size={13} /> Delete</Button>
              </>
            ) : null}
            {templateId ? <Badge tone="green">Saved</Badge> : <Badge tone="amber">Unsaved</Badge>}
          </div>
          {message ? <div className="mt-3"><Alert tone={message.tone === "error" ? "error" : message.tone === "info" ? "info" : "success"}>{message.text}</Alert></div> : null}
        </div>

        <div className="card-base overflow-auto p-5">
          <div
            className="relative mx-auto"
            style={{
              width: W * PPMM,
              height: H * PPMM,
              background: layout.background,
              boxShadow: "0 12px 30px -18px rgba(15,23,42,0.4), 0 0 0 1px #e2e8f0",
            }}
            onPointerDown={() => setSelectedId(null)}
          >
            {layout.elements.map(renderElement)}
            {layout.elements.length === 0 ? (
              <div className="pointer-events-none absolute inset-0 grid place-items-center text-[12px] text-slate-400">
                Add elements to design your card
              </div>
            ) : null}
            {selected ? (
              <div
                onPointerDown={(event) => startDrag(event, selected, "resize")}
                className="absolute z-10 h-2.5 w-2.5 cursor-nwse-resize rounded-sm border border-white bg-royal-600"
                style={{ left: (selected.x + selected.w) * PPMM - 5, top: (selected.y + selected.h) * PPMM - 5 }}
              />
            ) : null}
          </div>
          <p className="mt-3 text-center text-[11.5px] text-slate-500">
            Drag to move · drag the corner handle to resize · {layout.elements.length} element{layout.elements.length === 1 ? "" : "s"}
          </p>
        </div>

        <div className="card-base p-5">
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex-1">
              <label className="label-base" htmlFor="print-layout">Print layout</label>
              <Select id="print-layout" value={printLayout} onChange={(event) => setPrintLayout(event.target.value as typeof printLayout)}>
                <option value="card">Exact card size (CR80 · PVC / Card Printer)</option>
                <option value="single">1 per page (A4)</option>
                <option value="4">4 per A4 sheet</option>
                <option value="6">6 per A4 sheet</option>
                <option value="8">8 per A4 sheet</option>
              </Select>
            </div>
            <Button onClick={generate} loading={generating} disabled={!templateId || selectedStudents.size === 0}>
              Generate {selectedStudents.size ? `(${selectedStudents.size})` : ""}
            </Button>
            <Button
              variant="secondary"
              onClick={() => setSelectedStudents(new Set(students.map((student) => student.id)))}
            >
              Select all students
            </Button>
          </div>
          <div className="thin-scroll mt-3 max-h-40 overflow-y-auto rounded-lg border border-slate-200">
            {students.length === 0 ? (
              <p className="p-3 text-[12px] text-slate-500">Add students to generate cards from this design.</p>
            ) : (
              students.map((student) => (
                <label key={student.id} className="flex cursor-pointer items-center gap-2 border-b border-slate-100 px-3 py-1.5 text-[12px] last:border-0 hover:bg-slate-50">
                  <input
                    type="checkbox"
                    checked={selectedStudents.has(student.id)}
                    onChange={(event) => {
                      const next = new Set(selectedStudents);
                      if (event.target.checked) next.add(student.id);
                      else next.delete(student.id);
                      setSelectedStudents(next);
                    }}
                    className="h-3.5 w-3.5 rounded accent-royal-700"
                  />
                  <span className="truncate text-slate-700">{student.fullName}</span>
                  <span className="ml-auto text-[11px] text-slate-400">{student.admissionNo}</span>
                </label>
              ))
            )}
          </div>
          {generated ? (
            <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-[12px] text-emerald-800">
              <span className="font-medium">PDF generated.</span>
              <a href={`/api/documents/${generated.documentId}/file?download=1`} className="inline-flex items-center gap-1 font-medium underline">
                <Download size={12} /> Download
              </a>
              <a href={`/api/documents/${generated.documentId}/file`} target="_blank" rel="noreferrer" className="underline">
                Print / preview
              </a>
            </div>
          ) : null}
        </div>
      </div>

      <div className="space-y-4">
        <div className="card-base p-4">
          <div className="flex items-center justify-between">
            <p className="text-[12px] font-semibold uppercase tracking-wide text-slate-500">Live preview</p>
            <Badge tone="blue">Bound data</Badge>
          </div>
          <div className="mt-3 flex justify-center">
            <CardSidePreview side={preview} scale={1.05 < 300 / (W * 3.78) ? 1.05 : 300 / (W * 3.78)} />
          </div>
          <p className="mt-2 text-center text-[11px] text-slate-500">
            {previewStudent ? `${previewStudent.fullName} · ${previewStudent.admissionNo}` : "Sample student"}
          </p>
        </div>

        <div className="card-base p-4">
          <p className="text-[12px] font-semibold uppercase tracking-wide text-slate-500">Element</p>
          {!selected ? (
            <p className="mt-3 text-[12px] text-slate-400">Select an element on the canvas to edit it.</p>
          ) : (
            <div className="mt-3 space-y-3">
              {(selected.type === "text" || selected.type === "field") && (
                <>
                  {selected.type === "text" ? (
                    <Field label="Text">
                      <Input value={selected.text ?? ""} onChange={(event) => updateElement(selected.id, { text: event.target.value })} className="h-8 py-1 text-[12px]" />
                    </Field>
                  ) : (
                    <Field label="Data field">
                      <Select value={selected.field ?? "name"} onChange={(event) => updateElement(selected.id, { field: event.target.value })} className="h-8 py-1 text-[12px]">
                        {CARD_FIELDS.map((field) => (
                          <option key={field.key} value={field.key}>{field.label}</option>
                        ))}
                      </Select>
                    </Field>
                  )}
                  <div className="grid grid-cols-2 gap-2">
                    <Field label="Size (mm)">
                      <Input type="number" step={0.1} min={1} max={20} value={selected.size ?? 3} onChange={(event) => updateElement(selected.id, { size: Number(event.target.value) })} className="h-8 py-1 text-[12px]" />
                    </Field>
                    <Field label="Colour">
                      <input type="color" value={selected.color ?? "#0f172a"} onChange={(event) => updateElement(selected.id, { color: event.target.value })} className="h-8 w-full cursor-pointer rounded border border-slate-200" />
                    </Field>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateElement(selected.id, { bold: !selected.bold })}
                      className={`h-7 w-7 rounded border text-[12px] font-bold ${selected.bold ? "border-royal-300 bg-royal-50 text-royal-700" : "border-slate-200 text-slate-600"}`}
                    >
                      B
                    </button>
                    {(["left", "center", "right"] as const).map((align) => {
                      const Icon = align === "left" ? AlignLeft : align === "center" ? AlignCenter : AlignRight;
                      return (
                        <button
                          key={align}
                          onClick={() => updateElement(selected.id, { align })}
                          className={`grid h-7 w-7 place-items-center rounded border ${selected.align === align ? "border-royal-300 bg-royal-50 text-royal-700" : "border-slate-200 text-slate-600"}`}
                          aria-label={`Align ${align}`}
                        >
                          <Icon size={13} />
                        </button>
                      );
                    })}
                    <Select value={selected.font ?? "helvetica"} onChange={(event) => updateElement(selected.id, { font: event.target.value as "helvetica" | "times" })} className="h-7 w-20 py-0 text-[11px]">
                      <option value="helvetica">Sans</option>
                      <option value="times">Serif</option>
                    </Select>
                  </div>
                </>
              )}
              {selected.type === "rect" && (
                <Field label="Fill colour">
                  <input type="color" value={selected.fill ?? "#e2e8f0"} onChange={(event) => updateElement(selected.id, { fill: event.target.value })} className="h-8 w-full cursor-pointer rounded border border-slate-200" />
                </Field>
              )}
              <div className="grid grid-cols-2 gap-2">
                {(["x", "y", "w", "h"] as const).map((key) => (
                  <Field key={key} label={key.toUpperCase()}>
                    <Input
                      type="number"
                      step={0.5}
                      min={0}
                      value={Number(selected[key].toFixed(1))}
                      onChange={(event) => updateElement(selected.id, { [key]: Number(event.target.value) } as Partial<CustomElement>)}
                      className="h-8 py-1 text-[12px]"
                    />
                  </Field>
                ))}
              </div>
              <Button size="sm" variant="secondary" className="w-full" onClick={() => removeElement(selected.id)}>
                <Trash2 size={13} /> Remove element
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
