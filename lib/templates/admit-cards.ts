import type { AdmitTemplate, CardTemplate, TemplateFont } from "./id-cards";

export interface AdmitCardSubject {
  subject: string;
  exam_date?: string | null;
  start_time?: string | null;
  end_time?: string | null;
}

export const ADMIT_TEMPLATE_IDS = [
  "formal-blue",
  "exam-classic",
  "minimal-exam",
  "navy-exam",
  "green-exam",
  "crimson-exam",
] as const;

export type { AdmitTemplate, CardTemplate, TemplateFont };
