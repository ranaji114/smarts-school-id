import { SAMPLE_HEADERS } from "@/lib/students";
import { apiSchool } from "@/lib/auth";
import { fail } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await apiSchool();
  if ("error" in auth) return fail(auth.error, auth.status);

  const sample = [
    ["Aarav Sharma", "Rajesh Sharma", "Sunita Sharma", "ADM-1001", "12", "10", "A", "2009-04-18", "Male", "O+", "9876543210", "9812345670", "24 Green Park, New Delhi"],
    ["Meera Iyer", "Suresh Iyer", "Lakshmi Iyer", "ADM-1002", "14", "10", "A", "2009-09-02", "Female", "A+", "9876501234", "9812398765", "8 Lake View Road, Chennai"],
  ];
  const escape = (value: string) => (/[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value);
  const csv = [SAMPLE_HEADERS.join(","), ...sample.map((row) => row.map(escape).join(","))].join("\r\n");

  return new Response("\uFEFF" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="smartid-students-sample.csv"',
    },
  });
}
