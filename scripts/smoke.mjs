/**
 * End-to-end smoke test for SmartID School.
 * Usage: node scripts/smoke.mjs   (with the dev server running on port 3004)
 * Exercises registration, students, uploads, PDF generation, admin access
 * and cross-school isolation against the real HTTP API.
 */
const BASE = process.env.BASE_URL || "http://127.0.0.1:3004";
let failures = 0;
const log = (label, ok, extra = "") => {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${extra ? `  ${extra}` : ""}`);
};

function makeClient() {
  let cookies = "";
  return {
    get cookies() { return cookies; },
    async req(path, { method = "GET", body, redirect = "follow" } = {}) {
      const headers = {};
      if (body !== undefined) headers["Content-Type"] = "application/json";
      if (cookies) headers["Cookie"] = cookies;
      const res = await fetch(BASE + path, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        redirect,
      });
      const setCookies = typeof res.headers.getSetCookie === "function" ? res.headers.getSetCookie() : [];
      for (const c of setCookies) {
        const pair = c.split(";")[0];
        const [name] = pair.split("=");
        if (pair.includes("=") && !pair.endsWith("=")) {
          cookies = cookies
            .split("; ")
            .filter((existing) => existing && !existing.startsWith(`${name}=`))
            .concat(pair)
            .join("; ");
        }
      }
      const text = await res.text();
      let json = null;
      try { json = JSON.parse(text); } catch {}
      return { status: res.status, json, text, headers: res.headers };
    },
  };
}

const jpeg = "/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==";

const schoolA = makeClient();
const schoolB = makeClient();
const admin = makeClient();

const stamp = Date.now();
const emailA = `registrar+${stamp}@alpha.edu`;
const emailB = `registrar+${stamp}@beta.edu`;

let r = await schoolA.req("/api/auth/register", { method: "POST", body: { schoolName: "Alpha Public School", fullName: "Registrar A", email: emailA, password: "AlphaPass1234", phone: "+91 9000000001", address: "1 Alpha Road" } });
log("school A registers", r.status === 200 && r.json?.ok, `status=${r.status} ${r.json?.error ?? ""}`);
log("school A session cookie issued", schoolA.cookies.includes("smartid_session"));

r = await schoolB.req("/api/auth/register", { method: "POST", body: { schoolName: "Beta High School", fullName: "Registrar B", email: emailB, password: "BetaPass1234" } });
log("school B registers", r.status === 200 && r.json?.ok, `status=${r.status}`);

const students = [];
for (const [name, adm, cls] of [["Aarav Sharma", "ADM-1001", "10"], ["Meera Iyer", "ADM-1002", "10"]]) {
  const res = await schoolA.req("/api/students", { method: "POST", body: { fullName: name, admissionNo: adm, fatherName: `Parent ${name.split(" ")[1]}`, className: cls, section: "A", rollNo: adm.slice(-1), dob: "2009-04-18", gender: name.includes("Meera") ? "Female" : "Male", bloodGroup: "O+", phone: "9876543210", parentPhone: "9812345670", address: "24 Green Park" } });
  log(`add student ${adm}`, res.status === 200 && res.json?.ok, res.json?.error ?? "");
  if (res.json?.id) students.push(res.json.id);
}

r = await schoolA.req("/api/students", { method: "POST", body: { fullName: "Duplicate", admissionNo: "ADM-1001" } });
log("duplicate admission number rejected", r.status === 409, `status=${r.status}`);

r = await schoolA.req("/api/uploads", { method: "POST", body: { kind: "photo", dataUrl: `data:image/jpeg;base64,${jpeg}` } });
log("student photo uploaded", r.status === 200 && Boolean(r.json?.key), r.json?.error ?? "");
const photoKey = r.json?.key;
if (photoKey) {
  r = await schoolA.req(`/api/students/${students[0]}`, { method: "PATCH", body: { fullName: "Aarav Sharma", admissionNo: "ADM-1001", className: "10", section: "A", dob: "2009-04-18", bloodGroup: "O+", photoKey } });
  log("photo attached to student", r.status === 200 && r.json?.ok, r.json?.error ?? "");
}

r = await schoolA.req("/api/uploads", { method: "POST", body: { kind: "logo", dataUrl: `data:image/jpeg;base64,${jpeg}` } });
const logoKey = r.json?.key;
r = await schoolA.req("/api/school/logo", { method: "POST", body: { logoKey } });
log("school logo saved", r.status === 200 && r.json?.ok, r.json?.error ?? "");
r = await schoolA.req("/api/school/profile", { method: "PUT", body: { name: "Alpha Public School", address: "12 Alpha Avenue, Pune 411001", phone: "+91 20 4000 1000", email: emailA, website: "alpha.edu", principalName: "Dr. R. Menon", affiliationNo: "CBSE/AFF/2201", academicSession: "2025-26" } });
log("school profile saved", r.status === 200 && r.json?.ok, r.json?.error ?? "");

r = await schoolA.req("/api/cards/id", { method: "POST", body: { templateId: "modern-blue", studentIds: students, layout: "4", includeBack: true, fields: ["father", "class", "roll", "admission", "dob", "blood"], showQr: true, title: "Class 10 ID cards" } });
log("ID card PDF generated", r.status === 200 && Boolean(r.json?.documentId), r.json?.error ?? "");
const idDoc = r.json?.documentId;
if (idDoc) {
  const file = await schoolA.req(`/api/documents/${idDoc}/file`);
  const head = Buffer.from(file.text.slice(0, 4), "utf8").toString();
  log("ID card PDF downloads", file.status === 200 && head === "%PDF", `status=${file.status} chars=${file.text.length} ct=${file.headers.get("content-type")}`);
}

r = await schoolA.req("/api/custom-templates", { method: "POST", body: { name: "House card", kind: "id", layout: { orientation: "landscape", background: "#ffffff", elements: [{ id: "a", type: "rect", x: 0, y: 0, w: 85.6, h: 12, fill: "#0b2545" }, { id: "b", type: "field", field: "name", x: 4, y: 16, w: 55, h: 6, size: 3.2, color: "#0f172a", bold: true }, { id: "c", type: "photo", x: 64, y: 16, w: 18, h: 22 }, { id: "d", type: "logo", x: 3, y: 2, w: 8, h: 8 }] } } });
log("custom template saved", r.status === 200 && Boolean(r.json?.id), r.json?.error ?? "");
const customId = r.json?.id;
if (customId) {
  r = await schoolA.req("/api/cards/custom", { method: "POST", body: { customTemplateId: customId, studentIds: students, layout: "8" } });
  log("custom designer PDF generated", r.status === 200 && Boolean(r.json?.documentId), r.json?.error ?? "");
}

r = await schoolA.req("/api/exams", { method: "POST", body: { name: "Annual Examination 2026", session: "2025-26", className: "10", startDate: "2026-03-02", endDate: "2026-03-14", centre: "Main campus hall", instructions: "Reach 30 minutes early.", subjects: [{ subject: "English", exam_date: "2026-03-02", start_time: "09:00", end_time: "12:00" }, { subject: "Mathematics", exam_date: "2026-03-04", start_time: "09:00", end_time: "12:00" }] } });
log("examination created", r.status === 200 && Boolean(r.json?.id), r.json?.error ?? "");
const examId = r.json?.id;
if (examId) {
  r = await schoolA.req("/api/cards/admit", { method: "POST", body: { examId, templateId: "formal-blue", classWise: true } });
  log("admit cards generated (class-wise)", r.status === 200 && Boolean(r.json?.documentId), r.json?.error ?? "");
  const admitDoc = r.json?.documentId;
  if (admitDoc) {
    const file = await schoolA.req(`/api/documents/${admitDoc}/file`);
    log("admit card PDF downloads", file.status === 200 && Buffer.from(file.text.slice(0, 4), "utf8").toString() === "%PDF");
  }
}

for (const path of ["/dashboard", "/dashboard/documents", "/dashboard/id-cards", "/dashboard/designer", "/dashboard/students", "/dashboard/students/import", "/dashboard/admit-cards", "/dashboard/exams", "/dashboard/templates", "/dashboard/profile", "/dashboard/settings"]) {
  const res = await schoolA.req(path);
  const authenticated = res.status === 200 && res.text.includes("Custom designer") && !res.text.includes("Sign in to your school");
  log(`school page ${path}`, authenticated, `status=${res.status}`);
}

r = await admin.req("/api/auth/login", { method: "POST", body: { email: "admin@smartidschool.app", password: "AdminSmartID2026!", adminOnly: true } });
log("administrator signs in", r.status === 200 && r.json?.redirect === "/admin", r.json?.error ?? "");
for (const path of ["/admin", "/admin/schools", "/admin/documents", "/admin/templates", "/admin/activity", "/admin/settings"]) {
  const res = await admin.req(path);
  log(`admin page ${path}`, res.status === 200, `status=${res.status}`);
}

r = await admin.req("/api/admin/templates", { method: "PATCH", body: { kind: "id", id: "rose-modern", active: false } });
log("admin can disable a template", r.status === 200);
await admin.req("/api/admin/templates", { method: "PATCH", body: { kind: "id", id: "rose-modern", active: true } });

r = await schoolA.req("/admin", { redirect: "manual" });
log("school blocked from admin routes", [302, 303, 307, 308].includes(r.status), `status=${r.status}`);
r = await schoolA.req("/api/admin/templates", { method: "PATCH", body: { kind: "id", id: "rose-modern", active: true } });
log("school blocked from admin API", r.status === 403, `status=${r.status}`);

if (idDoc) {
  r = await schoolB.req(`/api/documents/${idDoc}/file`);
  log("school B cannot read school A document", r.status === 403, `status=${r.status}`);
  r = await admin.req(`/api/documents/${idDoc}/file`);
  log("administrator can access generated PDF", r.status === 200, `status=${r.status}`);
}
if (students[0]) {
  r = await schoolB.req(`/api/students/${students[0]}`, { method: "PATCH", body: { fullName: "Hacked", admissionNo: "X-1" } });
  log("school B cannot modify school A student", r.status === 404, `status=${r.status}`);
}

r = await makeClient().req("/api/auth/password/forgot", { method: "POST", body: { email: emailA } });
log("password reset requested", r.status === 200 && r.json?.ok, r.json?.error ?? "");
r = await makeClient().req("/api/auth/password/reset", { method: "POST", body: { token: "invalid-token", password: "NewPassword123" } });
log("invalid reset token rejected", r.status === 400, `status=${r.status}`);

r = await schoolA.req("/api/students/sample");
log("sample CSV downloads", r.status === 200 && r.text.includes("Admission Number"), `status=${r.status}`);

for (const path of ["/", "/features", "/templates", "/about", "/contact", "/login", "/register", "/forgot", "/admin/login"]) {
  const res = await fetch(BASE + path);
  log(`public page ${path}`, res.status === 200, `status=${res.status}`);
}

console.log(failures === 0 ? "\nALL CHECKS PASSED" : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
