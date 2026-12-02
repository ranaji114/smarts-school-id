/**
 * Database schema for SmartID School (SQLite / Cloudflare D1 dialect).
 * Applied idempotently at first request, and mirrored in migrations/0001_init.sql.
 *
 * Multi-tenant isolation: every tenant table carries school_id and every query
 * in the app is scoped by the session's school_id (see lib/auth.ts + lib/queries.ts).
 */
export const SCHEMA = `
CREATE TABLE IF NOT EXISTS schools (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'school',
  school_id TEXT,
  full_name TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL,
  last_login_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_users_school ON users(school_id);

CREATE TABLE IF NOT EXISTS school_profiles (
  school_id TEXT PRIMARY KEY,
  logo_key TEXT,
  address TEXT,
  phone TEXT,
  email TEXT,
  website TEXT,
  principal_name TEXT,
  affiliation_no TEXT,
  academic_session TEXT
);

CREATE TABLE IF NOT EXISTS students (
  id TEXT PRIMARY KEY,
  school_id TEXT NOT NULL,
  full_name TEXT NOT NULL,
  father_name TEXT,
  mother_name TEXT,
  admission_no TEXT NOT NULL,
  roll_no TEXT,
  class TEXT,
  section TEXT,
  dob TEXT,
  gender TEXT,
  blood_group TEXT,
  phone TEXT,
  parent_phone TEXT,
  address TEXT,
  photo_key TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_students_admission ON students(school_id, admission_no);
CREATE INDEX IF NOT EXISTS idx_students_school ON students(school_id);
CREATE INDEX IF NOT EXISTS idx_students_class ON students(school_id, class, section);

CREATE TABLE IF NOT EXISTS examinations (
  id TEXT PRIMARY KEY,
  school_id TEXT NOT NULL,
  name TEXT NOT NULL,
  session TEXT,
  class TEXT,
  start_date TEXT,
  end_date TEXT,
  centre TEXT,
  instructions TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_exams_school ON examinations(school_id);

CREATE TABLE IF NOT EXISTS examination_subjects (
  id TEXT PRIMARY KEY,
  examination_id TEXT NOT NULL,
  school_id TEXT NOT NULL,
  subject TEXT NOT NULL,
  exam_date TEXT,
  start_time TEXT,
  end_time TEXT
);
CREATE INDEX IF NOT EXISTS idx_subjects_exam ON examination_subjects(examination_id);

CREATE TABLE IF NOT EXISTS id_card_templates (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS admit_card_templates (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS custom_templates (
  id TEXT PRIMARY KEY,
  school_id TEXT NOT NULL,
  name TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'id',
  layout TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_custom_templates_school ON custom_templates(school_id, kind);

CREATE TABLE IF NOT EXISTS generated_documents (
  id TEXT PRIMARY KEY,
  school_id TEXT NOT NULL,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  student_count INTEGER NOT NULL DEFAULT 0,
  session TEXT,
  file_key TEXT NOT NULL,
  file_size INTEGER NOT NULL DEFAULT 0,
  meta TEXT,
  created_by TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_documents_school ON generated_documents(school_id, created_at);
CREATE INDEX IF NOT EXISTS idx_documents_type ON generated_documents(type);

CREATE TABLE IF NOT EXISTS document_items (
  id TEXT PRIMARY KEY,
  document_id TEXT NOT NULL,
  school_id TEXT NOT NULL,
  student_id TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_document_items_doc ON document_items(document_id);

CREATE TABLE IF NOT EXISTS activity_logs (
  id TEXT PRIMARY KEY,
  school_id TEXT,
  user_id TEXT,
  actor_email TEXT,
  action TEXT NOT NULL,
  detail TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_activity_school ON activity_logs(school_id, created_at);
CREATE INDEX IF NOT EXISTS idx_activity_created ON activity_logs(created_at);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  school_id TEXT,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);

CREATE TABLE IF NOT EXISTS password_resets (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  token_hash TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  used_at TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_resets_user ON password_resets(user_id);

CREATE TABLE IF NOT EXISTS stored_files (
  key TEXT PRIMARY KEY,
  content_type TEXT NOT NULL,
  size INTEGER NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS stored_file_chunks (
  file_key TEXT NOT NULL,
  chunk_index INTEGER NOT NULL,
  data TEXT NOT NULL,
  PRIMARY KEY (file_key, chunk_index)
);
`;
