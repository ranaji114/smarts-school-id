# SmartID School

**Every Student. One Smart Identity.**

A multi-tenant SaaS application for schools to manage student records, design student
identity cards and examination admit cards, and export print-ready PDFs — with a separate
super-administrator panel for platform oversight.

Built with Next.js (App Router) + TypeScript + Tailwind CSS, a relational database
(Cloudflare D1 / SQLite), private object storage (Cloudflare R2), server-side password
authentication and vector PDF generation.

---

## 1. What works

### School account
- Registration, sign-in, sign-out, forgot-password and single-use reset links
- School profile: name, logo (upload + crop), address, contacts, website, principal,
  affiliation number, academic session
- Student management: create, edit, delete, search by name/admission/roll,
  filter by class and section, photograph upload with crop/zoom/reposition
- Bulk import from **Excel (.xlsx)** or **CSV**: upload → automatic column mapping →
  validation preview → duplicate detection (existing records and within the file) →
  import only clean rows, with a downloadable sample CSV
- **20 ID card designs** (landscape/portrait, front + back) and **6 admit card designs**
- ID card generator: field-level visibility, colour overrides, font choice, orientation,
  optional QR code, custom back text, signature name, live preview at true card size
- Custom designer: blank canvas or starter layout, drag/resize elements, text, data fields,
  shapes, logo, student photo, uploaded images, QR code, save/update/duplicate/delete
  templates, live bound-data preview, generate PDF from a saved design
- Examinations: create/edit/delete with a subject schedule (date, start/end time)
- Admit cards: individual, selected-student or class-wise generation
- PDF export: exact CR80 card pages, 4/6/8 cards per A4 sheet, duplex-ready back sheets,
  A5 admit cards — preview, download and print
- Document history: every PDF stored privately, re-download, print, delete with confirmation
- Account settings: change password, data summary, security notes

### Super administrator (`/admin`)
- Separate protected panel and login (`/admin/login`)
- Platform statistics: schools, students, ID cards, admit cards, documents
- School management: search, approve, suspend, reactivate, view profile,
  view school users, issue one-time password reset links
- Central document management: every PDF across schools, attributed to its school,
  preview/download/print, search and type filters
- Template management: enable/disable any built-in design
- Platform activity log

### Public site
Landing page, features, template gallery (all 26 designs rendered live from the layout
engine), about, contact, school registration, sign-in, forgot password.

No invented testimonials, statistics or partnerships are used anywhere.

---

## 2. Data isolation and security

- Every tenant table carries `school_id`. All queries are scoped to the signed-in user's
  school on the **server**; client-supplied record ids are never trusted.
- Cross-school access returns `403`/`404` — verified by the smoke test.
- Administrator routes and APIs check the server session role (`super_admin`); a school
  session is redirected to `/dashboard` and gets `403` from admin APIs.
- Passwords: PBKDF2-SHA256, 100,000 iterations, per-user random salt.
- Sessions: random 256-bit tokens, stored hashed server-side, HTTP-only `SameSite=Lax`
  cookie, 7-day expiry. Suspending a school blocks dashboard and generation access.
- Files (logos, photographs, PDFs) live in private object storage. Images are served only
  through HMAC-signed, expiring URLs; PDFs require an authorised session.
- Uploads validate MIME type and a 3 MB size limit; photographs are re-encoded to JPEG
  client-side before upload.
- Input validation on every mutating route; SQL uses bound parameters.
- Activity logging for registration, sign-in, imports, generation, deletion and admin actions.

---

## 3. PDF accuracy

PDFs are produced with `pdf-lib` from the same millimetre layout objects used for the
on-screen preview, so the preview and the export cannot drift apart:

| Output | Page size |
| --- | --- |
| ID card, exact size | 85.60 × 53.98 mm (portrait: 53.98 × 85.60 mm) |
| ID cards per sheet | A4 210 × 297 mm, cards drawn at true size and centred |
| Admit card | A5 148 × 210 mm |

Multi-card sheets place cards 1:1 (never scaled); back sheets are mirrored per row for
long-edge duplex printing. Fonts are PDF standard fonts (Helvetica / Times) so text always
renders without embedding issues.

`scripts/verify-pdf.mjs` asserts these dimensions against generated documents.

---

## 4. Local development

Requirements: Node.js 20+.

```bash
npm install
cp .env.example .dev.vars      # then edit values
npm run dev                    # http://localhost:3004
```

The dev server runs Next.js with the Cloudflare dev runtime, so the D1 database and R2
bucket are local (persisted under `.wrangler/state`). The schema is applied automatically
on the first database request, and built-in templates are seeded.

Create the first administrator by setting `ADMIN_EMAIL` + `ADMIN_PASSWORD` in `.dev.vars`
(created automatically on first boot), or by opening `/admin/login` and using
`ADMIN_SETUP_TOKEN`.

Useful commands:

```bash
npm run typecheck          # TypeScript, no emit
npm run build              # production build
node scripts/smoke.mjs     # end-to-end API/page test (server must be running)
node scripts/verify-pdf.mjs # physical PDF geometry assertions
```

---

## 5. Environment variables

See `.env.example`. Summary:

| Variable | Required | Purpose |
| --- | --- | --- |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | first boot | Creates the platform administrator |
| `ADMIN_SETUP_TOKEN` | alternative | Enables the first-run setup form at `/admin/login` |
| `FILE_SIGNING_SECRET` | production | HMAC key for short-lived file URLs |
| `APP_ORIGIN` | production | Absolute origin used in password reset links |
| `RESEND_API_KEY`, `MAIL_FROM` | optional | Emails password reset links |
| `DB`, `FILES` | automatic | D1 and R2 bindings from `wrangler.jsonc` |

Without `RESEND_API_KEY`, reset requests are recorded and an administrator issues a
one-time link from **Admin → Schools → Reset link** (valid 60 minutes).

---

## 6. Database

Schema: `lib/schema.ts` (source of truth) and `migrations/0001_init.sql` (reference).
It is applied idempotently at first request.

Tables: `schools`, `users`, `school_profiles`, `students`, `examinations`,
`examination_subjects`, `id_card_templates`, `admit_card_templates`, `custom_templates`,
`generated_documents`, `document_items`, `activity_logs`, `sessions`, `password_resets`.

Indexes cover per-school lookups, unique `(school_id, admission_no)` for students, and
document history ordering.

---

## 7. Deployment (Cloudflare Workers, D1 + R2)

This app targets the Cloudflare Workers runtime through OpenNext. Vercel + Supabase was the
suggested stack in the brief; Cloudflare was used here because the environment provides
managed D1/R2 bindings, and the brief's requirements (relational DB, private storage,
server-side auth, strict tenant isolation) are met. The data layer is plain SQL, so porting
to PostgreSQL/Supabase only requires swapping the query adapter and auth session storage.

```bash
npx wrangler d1 create smartid-school-db      # copy database_id into wrangler.jsonc
npx wrangler r2 bucket create smartid-school-files
npx wrangler secret put FILE_SIGNING_SECRET
npx wrangler secret put ADMIN_EMAIL
npx wrangler secret put ADMIN_PASSWORD
npx wrangler secret put APP_ORIGIN
npx opennextjs-cloudflare build && npx opennextjs-cloudflare deploy
```

Bindings required: `DB` (D1) and `FILES` (R2). Set `APP_ORIGIN` to the deployed origin.

---

## 8. Project structure

```
app/
  (public pages)          landing, features, templates, about, contact
  login|register|forgot   auth screens
  reset/[token]           password reset
  dashboard/              school workspace (guarded layout)
  admin/login             administrator sign-in / first-run setup
  admin/(panel)/          guarded administrator panel
  api/                    auth, students, uploads, exams, cards, documents,
                          custom-templates, files, admin
components/               UI kit, shells, card preview, generator, designer,
                          import wizard, cropping, tables
lib/
  card-layout.ts          millimetre layout engine (preview + PDF)
  pdf.ts                  pdf-lib renderer and print sheet logic
  templates/              20 ID card + 6 admit card definitions
  documents.ts            generate → store → record document
  auth.ts, auth-crypto.ts session and password handling
  queries.ts, schema.ts   data access and schema
scripts/                  smoke test + PDF geometry checks
```

---

## 9. Verification performed

- `npx tsc --noEmit` — clean
- `npx next build` — clean, all routes compiled
- `node scripts/smoke.mjs` — 52 checks: registration, students, duplicate rejection,
  uploads, profile, ID card PDF, custom design PDF, exam + class-wise admit cards,
  every dashboard/admin page renders with a real session, admin template control,
  school blocked from admin routes/APIs, school B blocked from school A's document and
  student, administrator PDF access, reset-token validation, sample CSV, public pages
- `node scripts/verify-pdf.mjs` — exact CR80 card page, A4 sheet, A5 admit card sizes,
  front/back page pairing

Not verified in this environment: real browser interaction testing (click-through of the
designer and cropper), real print output on a physical printer, and email delivery (no
provider key configured).

---

## 10. Known limitations

- Email delivery of password reset links requires `RESEND_API_KEY`; otherwise resets are
  handled by an administrator-issued link.
- Photographs are stored per student; bulk photo imports from a ZIP are not implemented.
- Pricing on the landing page is presented as "on request" — billing is not implemented.
- Custom templates are built at CR80 size; custom page sizes for other card formats are
  not supported yet.
