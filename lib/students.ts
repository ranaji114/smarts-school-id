import type { StudentRow } from "./types";

export interface StudentInput {
  fullName: string;
  fatherName: string;
  motherName: string;
  admissionNo: string;
  rollNo: string;
  className: string;
  section: string;
  dob: string;
  gender: string;
  bloodGroup: string;
  phone: string;
  parentPhone: string;
  address: string;
  photoKey: string | null;
}

export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export function mapStudentBody(body: Record<string, unknown>): StudentInput {
  const s = (key: string, max = 200) => {
    const v = body[key];
    return v === null || v === undefined ? "" : String(v).trim().slice(0, max);
  };
  return {
    fullName: s("fullName", 140),
    fatherName: s("fatherName", 140),
    motherName: s("motherName", 140),
    admissionNo: s("admissionNo", 60),
    rollNo: s("rollNo", 40),
    className: s("className", 40),
    section: s("section", 20),
    dob: s("dob", 20),
    gender: s("gender", 20),
    bloodGroup: s("bloodGroup", 8),
    phone: s("phone", 30),
    parentPhone: s("parentPhone", 30),
    address: s("address", 400),
    photoKey: s("photoKey", 400) || null,
  };
}

export function validateStudent(input: StudentInput): string[] {
  const errors: string[] = [];
  if (input.fullName.length < 2) errors.push("Student full name is required.");
  if (!input.admissionNo) errors.push("Admission number is required.");
  if (input.dob && !/^\d{4}-\d{2}-\d{2}$/.test(input.dob)) errors.push("Date of birth must use the YYYY-MM-DD format.");
  if (input.dob && new Date(input.dob).getTime() > Date.now()) errors.push("Date of birth cannot be in the future.");
  if (input.gender && !["Male", "Female", "Other"].includes(input.gender)) errors.push("Select a valid gender.");
  if (input.bloodGroup && !BLOOD_GROUPS.includes(input.bloodGroup)) errors.push("Select a valid blood group.");
  if (input.phone && !/^[0-9+\-\s()]{6,20}$/.test(input.phone)) errors.push("Student contact number looks invalid.");
  if (input.parentPhone && !/^[0-9+\-\s()]{6,20}$/.test(input.parentPhone)) errors.push("Parent contact number looks invalid.");
  return errors;
}

/** Maps a spreadsheet/CSV header to a student field key. */
export const IMPORT_COLUMNS: { key: keyof StudentInput | "ignore"; label: string; aliases: string[] }[] = [
  { key: "fullName", label: "Student Full Name", aliases: ["name", "student name", "full name", "student"] },
  { key: "fatherName", label: "Father's Name", aliases: ["father", "father name", "fathers name"] },
  { key: "motherName", label: "Mother's Name", aliases: ["mother", "mother name", "mothers name"] },
  { key: "admissionNo", label: "Admission Number", aliases: ["admission no", "admission number", "admission", "adm no"] },
  { key: "rollNo", label: "Roll Number", aliases: ["roll no", "roll number", "roll"] },
  { key: "className", label: "Class", aliases: ["class", "grade", "standard"] },
  { key: "section", label: "Section", aliases: ["section", "sec"] },
  { key: "dob", label: "Date of Birth", aliases: ["dob", "date of birth", "birth date"] },
  { key: "gender", label: "Gender", aliases: ["gender", "sex"] },
  { key: "bloodGroup", label: "Blood Group", aliases: ["blood group", "blood", "bg"] },
  { key: "phone", label: "Student Contact", aliases: ["phone", "mobile", "student phone", "contact"] },
  { key: "parentPhone", label: "Parent Contact", aliases: ["parent phone", "parent contact", "guardian phone", "guardian contact"] },
  { key: "address", label: "Residential Address", aliases: ["address", "residential address", "residence"] },
];

export const SAMPLE_HEADERS = IMPORT_COLUMNS.map((c) => c.label);

export function toStudentRow(row: Record<string, unknown>): StudentRow {
  return row as unknown as StudentRow;
}
