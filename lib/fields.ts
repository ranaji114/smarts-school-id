export interface FieldValues {
  [key: string]: string;
}

export interface CardSchoolContext {
  name: string;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
  session?: string | null;
  principalName?: string | null;
  affiliationNo?: string | null;
  logoKey?: string | null;
  logoUrl?: string | null;
}

export interface CardStudentContext {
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

export interface FieldDef {
  key: string;
  label: string;
  get: (school: CardSchoolContext, student: CardStudentContext) => string;
}

const dash = (v?: string | null) => (v && String(v).trim() ? String(v).trim() : "—");

export const CARD_FIELDS: FieldDef[] = [
  { key: "name", label: "Student Name", get: (_s, st) => dash(st.fullName) },
  { key: "father", label: "Father's Name", get: (_s, st) => dash(st.fatherName) },
  { key: "mother", label: "Mother's Name", get: (_s, st) => dash(st.motherName) },
  {
    key: "class",
    label: "Class & Section",
    get: (_s, st) => [st.className, st.section].filter((v) => v && String(v).trim()).join(" - ") || "—",
  },
  { key: "roll", label: "Roll Number", get: (_s, st) => dash(st.rollNo) },
  { key: "admission", label: "Admission Number", get: (_s, st) => dash(st.admissionNo) },
  { key: "dob", label: "Date of Birth", get: (_s, st) => (st.dob ? formatDate(st.dob) : "—") },
  { key: "gender", label: "Gender", get: (_s, st) => dash(st.gender) },
  { key: "blood", label: "Blood Group", get: (_s, st) => dash(st.bloodGroup) },
  { key: "phone", label: "Student Contact", get: (_s, st) => dash(st.phone) },
  { key: "parent_phone", label: "Parent Contact", get: (_s, st) => dash(st.parentPhone) },
  { key: "address", label: "Residential Address", get: (_s, st) => dash(st.address) },
  { key: "session", label: "Academic Session", get: (s) => dash(s.session) },
  { key: "school_contact", label: "School Contact", get: (s) => dash(s.phone) },
  { key: "school_address", label: "School Address", get: (s) => dash(s.address) },
  { key: "affiliation", label: "Affiliation Number", get: (s) => dash(s.affiliationNo) },
  { key: "principal", label: "Principal Name", get: (s) => dash(s.principalName) },
];

export const FIELD_KEYS = CARD_FIELDS.map((f) => f.key);

export const DEFAULT_CARD_FIELDS = ["father", "class", "roll", "admission", "dob", "blood"];

export const FIELD_LABELS: Record<string, string> = Object.fromEntries(
  CARD_FIELDS.map((f) => [f.key, f.label]),
);

export function buildFieldValues(school: CardSchoolContext, student: CardStudentContext): FieldValues {
  const out: FieldValues = {};
  for (const f of CARD_FIELDS) out[f.key] = f.get(school, student);
  return out;
}

export function labelFor(key: string): string {
  return FIELD_LABELS[key] ?? key;
}

export function formatDate(value?: string | null): string {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}
