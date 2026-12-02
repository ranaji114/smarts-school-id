/**
 * Verifies physical PDF geometry: CR80 card size, A4 print sheets, duplex backs.
 * Usage: node scripts/verify-pdf.mjs  (dev server on :3004)
 */
import { PDFDocument } from "pdf-lib";

const BASE = process.env.BASE_URL || "http://127.0.0.1:3004";
const PT_PER_MM = 72 / 25.4;
let cookies = "";

async function req(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (options.body) headers["Content-Type"] = "application/json";
  if (cookies) headers["Cookie"] = cookies;
  const res = await fetch(BASE + path, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const setCookies = typeof res.headers.getSetCookie === "function" ? res.headers.getSetCookie() : [];
  for (const cookie of setCookies) {
    const pair = cookie.split(";")[0];
    const name = pair.split("=")[0];
    cookies = cookies.split("; ").filter((c) => c && !c.startsWith(name + "=")).concat(pair).join("; ");
  }
  return res;
}

let failures = 0;
const check = (label, ok, extra = "") => {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${extra ? `  ${extra}` : ""}`);
};

const stamp = Date.now();
await req("/api/auth/register", {
  method: "POST",
  body: { schoolName: "PDF Geometry School", fullName: "Tester", email: `pdf+${stamp}@test.edu`, password: "PdfTestPass123" },
});
const student = await (
  await req("/api/students", {
    method: "POST",
    body: { fullName: "Geometry Student", admissionNo: `GEO-${stamp}`, className: "9", section: "B", rollNo: "7", dob: "2010-02-02", bloodGroup: "B+" },
  })
).json();

async function generate(body) {
  const res = await req("/api/cards/id", { method: "POST", body });
  const json = await res.json();
  if (!json.documentId) throw new Error(json.error || "generation failed");
  const file = await req(`/api/documents/${json.documentId}/file`);
  return { bytes: new Uint8Array(await file.arrayBuffer()), id: json.documentId };
}

// 1. Exact card page
let result = await generate({ templateId: "modern-blue", studentIds: [student.id], layout: "card", includeBack: true });
let pdf = await PDFDocument.load(result.bytes);
let page = pdf.getPages()[0];
check(
  "card layout produces a CR80-sized page (85.60 × 53.98 mm)",
  Math.abs(page.getWidth() - 85.6 * PT_PER_MM) < 0.5 && Math.abs(page.getHeight() - 53.98 * PT_PER_MM) < 0.5,
  `${(page.getWidth() / PT_PER_MM).toFixed(2)} × ${(page.getHeight() / PT_PER_MM).toFixed(2)} mm`,
);
check("front and back pages are included", pdf.getPageCount() === 2, `pages=${pdf.getPageCount()}`);

// 2. Four per A4 sheet
result = await generate({ templateId: "green-education", studentIds: [student.id], layout: "4", includeBack: true });
pdf = await PDFDocument.load(result.bytes);
page = pdf.getPages()[0];
check(
  "4-per-sheet layout uses A4 (210 × 297 mm)",
  Math.abs(page.getWidth() - 210 * PT_PER_MM) < 0.5 && Math.abs(page.getHeight() - 297 * PT_PER_MM) < 0.5,
  `${(page.getWidth() / PT_PER_MM).toFixed(1)} × ${(page.getHeight() / PT_PER_MM).toFixed(1)} mm`,
);
check("bulk layout adds a duplicate sheet only once per student", pdf.getPageCount() === 2, `pages=${pdf.getPageCount()}`);

// 3. Admit card A5 geometry
const exam = await (
  await req("/api/exams", {
    method: "POST",
    body: { name: "Geometry Exam", className: "9", subjects: [{ subject: "Mathematics", exam_date: "2026-01-10", start_time: "09:00", end_time: "12:00" }] },
  })
).json();
const admitRes = await req("/api/cards/admit", { method: "POST", body: { examId: exam.id, templateId: "formal-blue", classWise: true } });
const admitJson = await admitRes.json();
const admitFile = await req(`/api/documents/${admitJson.documentId}/file`);
const admitPdf = await PDFDocument.load(new Uint8Array(await admitFile.arrayBuffer()));
const admitPage = admitPdf.getPages()[0];
check(
  "admit card page is A5 portrait (148 × 210 mm)",
  Math.abs(admitPage.getWidth() - 148 * PT_PER_MM) < 0.5 && Math.abs(admitPage.getHeight() - 210 * PT_PER_MM) < 0.5,
  `${(admitPage.getWidth() / PT_PER_MM).toFixed(1)} × ${(admitPage.getHeight() / PT_PER_MM).toFixed(1)} mm`,
);

console.log(failures === 0 ? "\nPDF GEOMETRY OK" : `\n${failures} GEOMETRY CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
