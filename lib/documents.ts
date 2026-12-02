import { getDb, getEnv, newId, now } from "./db";
import { logActivity } from "./activity";
import { buildAdmitCardsPdf, buildIdCardsPdf, type CardBundle, type PdfImageSource, type PrintLayout } from "./pdf";
import {
  layoutAdmitCard,
  layoutCustom,
  layoutIdCardBack,
  layoutIdCardFront,
  type AdmitContext,
  type CardOptions,
  type CardSide,
  type CustomElement,
  type CustomLayoutJson,
} from "./card-layout";
import type { AdmitTemplate, CardTemplate, TemplateFont } from "./templates/id-cards";
import type { CustomTemplateRow, ExaminationRow, SchoolProfileRow, SchoolRow, StudentRow } from "./types";

function detectType(bytes: Uint8Array, contentType?: string | null): "png" | "jpg" | null {
  if (bytes.length > 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "png";
  if (bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8) return "jpg";
  if (contentType === "image/png") return "png";
  if (contentType === "image/jpeg" || contentType === "image/jpg") return "jpg";
  return null;
}

/** Loads private R2 images for embedding into a PDF (de-duplicated). */
export async function loadImageSources(keys: (string | null | undefined)[]): Promise<Record<string, PdfImageSource>> {
  const env = await getEnv();
  const unique = Array.from(new Set(keys.filter((k): k is string => Boolean(k))));
  const out: Record<string, PdfImageSource> = {};
  for (const key of unique) {
    try {
      const obj = await env.FILES.get(key);
      if (!obj) continue;
      const bytes = new Uint8Array(await obj.arrayBuffer());
      const type = detectType(bytes, obj.httpMetadata?.contentType);
      if (type) out[key] = { bytes, type };
    } catch {
      /* skip unreadable assets */
    }
  }
  return out;
}

interface SchoolAssets {
  id: string;
  name: string;
  profile: SchoolProfileRow | null;
}

function schoolContext(school: SchoolAssets) {
  const p = school.profile;
  return {
    name: school.name,
    address: p?.address ?? null,
    phone: p?.phone ?? null,
    email: p?.email ?? null,
    website: p?.website ?? null,
    session: p?.academic_session ?? null,
    principalName: p?.principal_name ?? null,
    affiliationNo: p?.affiliation_no ?? null,
    logoKey: p?.logo_key ?? null,
    logoUrl: null,
  };
}

function studentContext(student: StudentRow) {
  return {
    fullName: student.full_name,
    fatherName: student.father_name,
    motherName: student.mother_name,
    className: student.class,
    section: student.section,
    rollNo: student.roll_no,
    admissionNo: student.admission_no,
    dob: student.dob,
    gender: student.gender,
    bloodGroup: student.blood_group,
    phone: student.phone,
    parentPhone: student.parent_phone,
    address: student.address,
    photoKey: student.photo_key,
    photoUrl: null,
  };
}

function collectImageKeys(sides: CardSide[]): string[] {
  const keys: string[] = [];
  for (const side of sides) {
    for (const item of side.items) {
      if (item.kind === "image" && item.key) keys.push(item.key);
    }
  }
  return keys;
}

async function storeDocument(opts: {
  schoolId: string;
  userId: string;
  type: "id_card" | "admit_card";
  title: string;
  session: string | null;
  bytes: Uint8Array;
  studentIds: string[];
  meta: Record<string, unknown>;
}) {
  const db = await getDb();
  const env = await getEnv();
  const documentId = newId();
  const fileKey = `documents/${opts.schoolId}/${documentId}.pdf`;
  await env.FILES.put(fileKey, opts.bytes as unknown as ArrayBuffer, {
    httpMetadata: { contentType: "application/pdf", cacheControl: "private, max-age=0" },
  });
  const createdAt = now();
  await db
    .prepare(
      `INSERT INTO generated_documents (id, school_id, type, title, student_count, session, file_key, file_size, meta, created_by, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      documentId,
      opts.schoolId,
      opts.type,
      opts.title,
      opts.studentIds.length,
      opts.session,
      fileKey,
      opts.bytes.length,
      JSON.stringify(opts.meta),
      opts.userId,
      createdAt,
    )
    .run();
  if (opts.studentIds.length) {
    const stmt = db.prepare(
      "INSERT INTO document_items (id, document_id, school_id, student_id, created_at) VALUES (?, ?, ?, ?, ?)",
    );
    const items = opts.studentIds.slice(0, 200).map((sid) => stmt.bind(newId(), documentId, opts.schoolId, sid, createdAt));
    try {
      await db.batch(items);
    } catch {
      /* item index is supplementary to the document record */
    }
  }
  await logActivity({
    schoolId: opts.schoolId,
    userId: opts.userId,
    action: opts.type === "id_card" ? "id_card.generated" : "admit_card.generated",
    detail: `${opts.title} (${opts.studentIds.length} student${opts.studentIds.length === 1 ? "" : "s"})`,
  });
  return { documentId, fileKey };
}

/* ------------------------------- ID cards -------------------------------- */

export async function generateIdCardDocument(params: {
  school: SchoolAssets;
  userId: string;
  students: StudentRow[];
  template: CardTemplate;
  options: CardOptions;
  layout: PrintLayout;
  includeBack: boolean;
  title?: string;
}): Promise<{ documentId: string; fileKey: string; title: string }> {
  const { school, students, template, options } = params;
  const sctx = schoolContext(school);
  const bundles: CardBundle[] = students.map((student) => {
    const st = studentContext(student);
    return {
      front: layoutIdCardFront(template, sctx, st, options),
      back: layoutIdCardBack(template, sctx, st, options),
    };
  });
  const sides = bundles.flatMap((b) => [b.front, ...(b.back ? [b.back] : [])]);
  const images = await loadImageSources(collectImageKeys(sides));
  const title = params.title?.trim() || `${template.name} ID Cards - ${students.length} students`;
  const bytes = await buildIdCardsPdf(bundles, params.layout, images, { title }, params.includeBack);
  const stored = await storeDocument({
    schoolId: school.id,
    userId: params.userId,
    type: "id_card",
    title,
    session: sctx.session,
    bytes,
    studentIds: students.map((s) => s.id),
    meta: {
      templateId: template.id,
      templateName: template.name,
      layout: params.layout,
      includeBack: params.includeBack,
      fields: options.fields,
      orientation: options.orientation ?? template.orientation,
    },
  });
  return { ...stored, title };
}

/* ------------------------------ Admit cards ------------------------------- */

export async function generateAdmitCardDocument(params: {
  school: SchoolAssets;
  userId: string;
  students: StudentRow[];
  exam: ExaminationRow;
  subjects: { subject: string; exam_date: string | null; start_time: string | null; end_time: string | null }[];
  template: AdmitTemplate;
  centerName?: string | null;
  title?: string;
}): Promise<{ documentId: string; fileKey: string; title: string }> {
  const { school, students, exam, subjects, template } = params;
  const sctx = schoolContext(school);
  const examCtx: AdmitContext = {
    examName: exam.name,
    session: exam.session ?? sctx.session,
    className: exam.class,
    startDate: exam.start_date,
    endDate: exam.end_date,
    centre: params.centerName ?? exam.centre,
    instructions: exam.instructions,
    subjects,
  };
  const sides: CardSide[] = students.map((student) =>
    layoutAdmitCard(template.palette, template.font as TemplateFont, template.variant, sctx, studentContext(student), examCtx),
  );
  const images = await loadImageSources(collectImageKeys(sides));
  const title = params.title?.trim() || `${exam.name} - Admit Cards (${students.length} students)`;
  const bytes = await buildAdmitCardsPdf(sides, images, { title });
  const stored = await storeDocument({
    schoolId: school.id,
    userId: params.userId,
    type: "admit_card",
    title,
    session: examCtx.session ?? null,
    bytes,
    studentIds: students.map((s) => s.id),
    meta: {
      templateId: template.id,
      templateName: template.name,
      examId: exam.id,
      examName: exam.name,
      subjects: subjects.length,
    },
  });
  return { ...stored, title };
}

/* ---------------------------- Custom templates ---------------------------- */

export async function generateCustomDocument(params: {
  school: SchoolAssets;
  userId: string;
  students: StudentRow[];
  template: CustomTemplateRow;
  layout: PrintLayout;
  includeBack: boolean;
}): Promise<{ documentId: string; fileKey: string; title: string }> {
  const { school, students, template } = params;
  let parsed: CustomLayoutJson;
  try {
    parsed = JSON.parse(template.layout) as CustomLayoutJson;
  } catch {
    throw new Error("This custom template layout is invalid.");
  }
  const sctx = schoolContext(school);
  const bundles: CardBundle[] = students.map((student) => ({
    front: layoutCustom(parsed, sctx, studentContext(student)),
  }));
  const sides = bundles.map((b) => b.front);
  const customImageKeys = (parsed.elements || [])
    .filter((e: CustomElement) => e.type === "image")
    .map((e) => e.imageKey ?? null);
  const images = await loadImageSources([...collectImageKeys(sides), ...customImageKeys]);
  const title = `${template.name} - ${students.length} students`;
  const bytes = await buildIdCardsPdf(bundles, params.layout, images, { title }, false);
  const stored = await storeDocument({
    schoolId: school.id,
    userId: params.userId,
    type: "id_card",
    title,
    session: sctx.session,
    bytes,
    studentIds: students.map((s) => s.id),
    meta: {
      templateId: template.id,
      templateName: template.name,
      custom: true,
      layout: params.layout,
    },
  });
  return { ...stored, title };
}

export type { SchoolAssets };
