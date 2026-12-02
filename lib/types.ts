export type Role = "school" | "super_admin";

export interface SchoolRow {
  id: string;
  name: string;
  status: "pending" | "active" | "suspended";
  created_at: string;
}

export interface UserRow {
  id: string;
  email: string;
  role: Role;
  school_id: string | null;
  full_name: string | null;
  status: string;
  created_at: string;
  last_login_at: string | null;
}

export interface SchoolProfileRow {
  school_id: string;
  logo_key: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  principal_name: string | null;
  affiliation_no: string | null;
  academic_session: string | null;
}

export interface StudentRow {
  id: string;
  school_id: string;
  full_name: string;
  father_name: string | null;
  mother_name: string | null;
  admission_no: string;
  roll_no: string | null;
  class: string | null;
  section: string | null;
  dob: string | null;
  gender: string | null;
  blood_group: string | null;
  phone: string | null;
  parent_phone: string | null;
  address: string | null;
  photo_key: string | null;
  created_at: string;
  updated_at: string;
}

export interface ExaminationRow {
  id: string;
  school_id: string;
  name: string;
  session: string | null;
  class: string | null;
  start_date: string | null;
  end_date: string | null;
  centre: string | null;
  instructions: string | null;
  created_at: string;
}

export interface ExaminationSubjectRow {
  id: string;
  examination_id: string;
  school_id: string;
  subject: string;
  exam_date: string | null;
  start_time: string | null;
  end_time: string | null;
}

export interface DocumentRow {
  id: string;
  school_id: string;
  type: "id_card" | "admit_card";
  title: string;
  student_count: number;
  session: string | null;
  file_key: string;
  file_size: number;
  meta: string | null;
  created_at: string;
  created_by: string | null;
}

export interface CustomTemplateRow {
  id: string;
  school_id: string;
  name: string;
  kind: "id" | "admit";
  layout: string;
  created_at: string;
  updated_at: string;
}
