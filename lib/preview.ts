import { layoutAdmitCard, layoutIdCardBack, layoutIdCardFront, type CardSide, type CardOptions } from "./card-layout";
import type { CardSchoolContext, CardStudentContext } from "./fields";
import { ADMIT_CARD_TEMPLATES, getCardTemplate, getAdmitTemplate, type Palette } from "./templates/id-cards";
import { DEFAULT_CARD_FIELDS } from "./fields";

export const SAMPLE_SCHOOL: CardSchoolContext = {
  name: "Greenwood International School",
  address: "42 Maple Avenue, Bengaluru 560001",
  phone: "+91 80 4123 8890",
  email: "office@greenwood.edu",
  website: "greenwood.edu",
  session: "2025-26",
  principalName: "Dr. Ananya Rao",
  affiliationNo: "CBSE/AFF/1187",
  logoKey: null,
  logoUrl: null,
};

export const SAMPLE_STUDENT: CardStudentContext = {
  fullName: "Aarav Sharma",
  fatherName: "Rajesh Sharma",
  motherName: "Sunita Sharma",
  className: "10",
  section: "A",
  rollNo: "12",
  admissionNo: "ADM-2024-0158",
  dob: "2009-04-18",
  gender: "Male",
  bloodGroup: "O+",
  phone: "+91 98765 43210",
  parentPhone: "+91 98123 45670",
  address: "24 Green Park, New Delhi 110016",
  photoKey: null,
  photoUrl: null,
};

export const sampleOptions = (overrides: Partial<CardOptions> = {}): CardOptions => ({
  fields: DEFAULT_CARD_FIELDS,
  showQr: false,
  signature: "Ananya Rao",
  ...overrides,
});

export function sampleFront(templateId: string, overrides: Partial<CardOptions> = {}): CardSide {
  const template = getCardTemplate(templateId) ?? getCardTemplate("modern-blue")!;
  return layoutIdCardFront(template, SAMPLE_SCHOOL, SAMPLE_STUDENT, sampleOptions(overrides));
}

export function sampleBack(templateId: string, overrides: Partial<CardOptions> = {}): CardSide {
  const template = getCardTemplate(templateId) ?? getCardTemplate("modern-blue")!;
  return layoutIdCardBack(template, SAMPLE_SCHOOL, SAMPLE_STUDENT, sampleOptions(overrides));
}

export function sampleAdmit(templateId = "formal-blue"): CardSide {
  const template = getAdmitTemplate(templateId) ?? ADMIT_CARD_TEMPLATES[0];
  return layoutAdmitCard(template.palette as Palette, template.font, template.variant, SAMPLE_SCHOOL, SAMPLE_STUDENT, {
    examName: "Annual Examination 2026",
    session: "2025-26",
    className: "10",
    startDate: "2026-03-02",
    endDate: "2026-03-14",
    centre: "Greenwood International School, Main Campus",
    instructions: "Carry this admit card to the examination hall. Reach the centre 30 minutes before the exam begins. Mobile phones are not permitted.",
    subjects: [
      { subject: "English", exam_date: "02 Mar 2026", start_time: "09:00", end_time: "12:00" },
      { subject: "Mathematics", exam_date: "04 Mar 2026", start_time: "09:00", end_time: "12:00" },
      { subject: "Science", exam_date: "06 Mar 2026", start_time: "09:00", end_time: "12:00" },
      { subject: "Social Science", exam_date: "09 Mar 2026", start_time: "09:00", end_time: "11:30" },
      { subject: "Hindi", exam_date: "11 Mar 2026", start_time: "09:00", end_time: "11:00" },
      { subject: "Computer Science", exam_date: "13 Mar 2026", start_time: "09:00", end_time: "11:00" },
    ],
  });
}
