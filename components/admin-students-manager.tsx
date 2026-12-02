"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { Alert, Button, Field, Input, Select } from "./ui";

export interface AdminStudentItem {
  id: string;
  school_id: string;
  school_name: string;
  full_name: string;
  father_name: string | null;
  admission_no: string;
  roll_no: string | null;
  class: string | null;
  section: string | null;
  dob: string | null;
  blood_group: string | null;
  phone: string | null;
}

export function AdminStudentsManager({
  students,
  schools,
}: {
  students: AdminStudentItem[];
  schools: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"closed" | "add" | "edit">("closed");
  const [editId, setEditId] = useState<string | null>(null);
  const [schoolId, setSchoolId] = useState(schools[0]?.id ?? "");
  const [fullName, setFullName] = useState("");
  const [fatherName, setFatherName] = useState("");
  const [admissionNo, setAdmissionNo] = useState("");
  const [rollNo, setRollNo] = useState("");
  const [className, setClassName] = useState("");
  const [section, setSection] = useState("");
  const [dob, setDob] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openAdd = () => {
    setMode("add");
    setEditId(null);
    setSchoolId(schools[0]?.id ?? "");
    setFullName("");
    setFatherName("");
    setAdmissionNo("");
    setRollNo("");
    setClassName("");
    setSection("");
    setDob("");
    setBloodGroup("");
    setPhone("");
    setError(null);
  };

  const openEdit = (st: AdminStudentItem) => {
    setMode("edit");
    setEditId(st.id);
    setSchoolId(st.school_id);
    setFullName(st.full_name);
    setFatherName(st.father_name ?? "");
    setAdmissionNo(st.admission_no);
    setRollNo(st.roll_no ?? "");
    setClassName(st.class ?? "");
    setSection(st.section ?? "");
    setDob(st.dob ?? "");
    setBloodGroup(st.blood_group ?? "");
    setPhone(st.phone ?? "");
    setError(null);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const url = mode === "add" ? "/api/admin/students" : `/api/admin/students/${editId}`;
    const method = mode === "add" ? "POST" : "PATCH";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ schoolId, fullName, fatherName, admissionNo, rollNo, className, section, dob, bloodGroup, phone }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(data.error || "Could not save student.");
      return;
    }
    setMode("closed");
    router.refresh();
  };

  const remove = async (id: string, name: string) => {
    if (!window.confirm(`Delete student "${name}" permanently?`)) return;
    setBusy(true);
    const res = await fetch(`/api/admin/students/${id}`, { method: "DELETE" });
    setBusy(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      window.alert(data.error || "Could not delete student.");
      return;
    }
    router.refresh();
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button size="sm" onClick={openAdd} disabled={schools.length === 0}>
          <Plus size={14} /> Add student
        </Button>
      </div>

      {mode !== "closed" ? (
        <div className="card-base p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-[14px] font-semibold text-slate-900">
              {mode === "add" ? "Add student to school" : "Edit student"}
            </h3>
            <button type="button" onClick={() => setMode("closed")} className="text-slate-400 hover:text-slate-600">
              <X size={16} />
            </button>
          </div>
          {error ? <div className="mt-3"><Alert tone="error">{error}</Alert></div> : null}
          <form onSubmit={submit} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {mode === "add" ? (
              <Field label="School" required>
                <Select value={schoolId} onChange={(e) => setSchoolId(e.target.value)}>
                  {schools.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </Select>
              </Field>
            ) : null}
            <Field label="Full name" required>
              <Input value={fullName} onChange={(e) => setFullName(e.target.value)} required />
            </Field>
            <Field label="Admission no" required>
              <Input value={admissionNo} onChange={(e) => setAdmissionNo(e.target.value)} required />
            </Field>
            <Field label="Father's name">
              <Input value={fatherName} onChange={(e) => setFatherName(e.target.value)} />
            </Field>
            <Field label="Class">
              <Input value={className} onChange={(e) => setClassName(e.target.value)} placeholder="10" />
            </Field>
            <Field label="Section">
              <Input value={section} onChange={(e) => setSection(e.target.value)} placeholder="A" />
            </Field>
            <Field label="Roll no">
              <Input value={rollNo} onChange={(e) => setRollNo(e.target.value)} />
            </Field>
            <Field label="DOB (YYYY-MM-DD)">
              <Input value={dob} onChange={(e) => setDob(e.target.value)} placeholder="2010-05-15" />
            </Field>
            <Field label="Blood group">
              <Input value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)} placeholder="O+" />
            </Field>
            <Field label="Phone">
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
            </Field>
            <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-4">
              <Button type="submit" loading={busy}>{mode === "add" ? "Add student" : "Save changes"}</Button>
              <Button type="button" variant="secondary" onClick={() => setMode("closed")}>Cancel</Button>
            </div>
          </form>
        </div>
      ) : null}

      <div className="card-base overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-[13px]">
            <thead className="border-b border-slate-100 bg-slate-50/70 text-[11.5px] uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-2.5 font-medium">Student</th>
                <th className="px-3 py-2.5 font-medium">School</th>
                <th className="px-3 py-2.5 font-medium">Admission / Roll</th>
                <th className="px-3 py-2.5 font-medium">Class</th>
                <th className="px-3 py-2.5 font-medium">Phone</th>
                <th className="px-4 py-2.5 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.map((st) => (
                <tr key={st.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-2.5">
                    <p className="font-medium text-slate-900">{st.full_name}</p>
                    <p className="text-[11.5px] text-slate-500">{st.father_name || "—"}</p>
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">{st.school_name}</td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {st.admission_no} {st.roll_no ? `· Roll ${st.roll_no}` : ""}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {[st.class, st.section].filter(Boolean).join(" - ") || "—"}
                  </td>
                  <td className="px-3 py-2.5 text-slate-500">{st.phone || "—"}</td>
                  <td className="px-4 py-2.5 text-right">
                    <div className="flex justify-end gap-1.5">
                      <Button size="sm" variant="secondary" onClick={() => openEdit(st)} loading={busy}>
                        <Pencil size={12} /> Edit
                      </Button>
                      <Button size="sm" variant="danger" onClick={() => remove(st.id, st.full_name)} loading={busy}>
                        <Trash2 size={12} /> Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {students.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    No students found.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
