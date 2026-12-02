"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Camera, Trash2, UserRound } from "lucide-react";
import { Alert, Button, Field, Input, Select, Textarea } from "./ui";
import { PhotoCropper } from "./photo-cropper";
import { BLOOD_GROUPS } from "@/lib/students";
import type { StudentRow } from "@/lib/types";

const EMPTY = {
  fullName: "",
  fatherName: "",
  motherName: "",
  admissionNo: "",
  rollNo: "",
  className: "",
  section: "",
  dob: "",
  gender: "",
  bloodGroup: "",
  phone: "",
  parentPhone: "",
  address: "",
  photoKey: "",
  photoUrl: "",
};

export function StudentForm({ student }: { student?: StudentRow & { photoUrl?: string | null } }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState(
    student
      ? {
          fullName: student.full_name ?? "",
          fatherName: student.father_name ?? "",
          motherName: student.mother_name ?? "",
          admissionNo: student.admission_no ?? "",
          rollNo: student.roll_no ?? "",
          className: student.class ?? "",
          section: student.section ?? "",
          dob: student.dob ?? "",
          gender: student.gender ?? "",
          bloodGroup: student.blood_group ?? "",
          phone: student.phone ?? "",
          parentPhone: student.parent_phone ?? "",
          address: student.address ?? "",
          photoKey: student.photo_key ?? "",
          photoUrl: student.photoUrl ?? "",
        }
      : { ...EMPTY },
  );
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));

  const savePhoto = async (dataUrl: string) => {
    setCropFile(null);
    setUploading(true);
    setError(null);
    try {
      const res = await fetch("/api/uploads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "photo", dataUrl }),
      });
      const data = await res.json();
      if (!res.ok || data.ok === false) throw new Error(data.error || "Upload failed.");
      setForm((current) => ({ ...current, photoKey: data.key, photoUrl: data.url }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Photo upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = {
        ...form,
        photoKey: form.photoKey || null,
      };
      const res = await fetch(student ? `/api/students/${student.id}` : "/api/students", {
        method: student ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || data.ok === false) throw new Error(data.error || "Could not save this student.");
      router.push("/dashboard/students");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save this student.");
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[280px_1fr]">
      {error ? <div className="lg:col-span-2"><Alert tone="error">{error}</Alert></div> : null}

      <div className="card-base h-fit p-5">
        <p className="text-[13px] font-semibold text-slate-900">Student photograph</p>
        <div className="mt-3 flex flex-col items-center">
          <div className="grid h-44 w-36 place-items-center overflow-hidden rounded-lg border border-dashed border-slate-300 bg-slate-50">
            {form.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={form.photoUrl} alt="Student photograph" className="h-full w-full object-cover" />
            ) : (
              <UserRound size={34} className="text-slate-300" />
            )}
          </div>
          <div className="mt-3 flex gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => fileRef.current?.click()} loading={uploading}>
              <Camera size={14} /> {form.photoUrl ? "Replace" : "Upload photo"}
            </Button>
            {form.photoUrl ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setForm((current) => ({ ...current, photoKey: "", photoUrl: "" }))}
              >
                <Trash2 size={14} />
              </Button>
            ) : null}
          </div>
          <p className="mt-2 text-center text-[11px] leading-relaxed text-slate-500">
            JPG, PNG or WEBP up to 3 MB. You can crop and reposition before saving.
          </p>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) setCropFile(file);
              event.target.value = "";
            }}
          />
        </div>
      </div>

      <div className="space-y-6">
        <div className="card-base p-5">
          <h3 className="text-[13px] font-semibold text-slate-900">Student details</h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Full name" htmlFor="fullName" required>
              <Input id="fullName" required value={form.fullName} onChange={(e) => update("fullName", e.target.value)} placeholder="Aarav Sharma" />
            </Field>
            <Field label="Admission number" htmlFor="admissionNo" required>
              <Input id="admissionNo" required value={form.admissionNo} onChange={(e) => update("admissionNo", e.target.value)} placeholder="ADM-2024-0158" />
            </Field>
            <Field label="Father's name" htmlFor="fatherName">
              <Input id="fatherName" value={form.fatherName} onChange={(e) => update("fatherName", e.target.value)} />
            </Field>
            <Field label="Mother's name" htmlFor="motherName">
              <Input id="motherName" value={form.motherName} onChange={(e) => update("motherName", e.target.value)} />
            </Field>
            <Field label="Roll number" htmlFor="rollNo">
              <Input id="rollNo" value={form.rollNo} onChange={(e) => update("rollNo", e.target.value)} placeholder="12" />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Class" htmlFor="className">
                <Input id="className" value={form.className} onChange={(e) => update("className", e.target.value)} placeholder="10" />
              </Field>
              <Field label="Section" htmlFor="section">
                <Input id="section" value={form.section} onChange={(e) => update("section", e.target.value)} placeholder="A" />
              </Field>
            </div>
          </div>
        </div>

        <div className="card-base p-5">
          <h3 className="text-[13px] font-semibold text-slate-900">Personal &amp; contact information</h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Date of birth" htmlFor="dob">
              <Input id="dob" type="date" value={form.dob} onChange={(e) => update("dob", e.target.value)} />
            </Field>
            <Field label="Gender" htmlFor="gender">
              <Select id="gender" value={form.gender} onChange={(e) => update("gender", e.target.value)}>
                <option value="">Not specified</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </Select>
            </Field>
            <Field label="Blood group" htmlFor="bloodGroup">
              <Select id="bloodGroup" value={form.bloodGroup} onChange={(e) => update("bloodGroup", e.target.value)}>
                <option value="">Not specified</option>
                {BLOOD_GROUPS.map((group) => (
                  <option key={group} value={group}>{group}</option>
                ))}
              </Select>
            </Field>
            <Field label="Student contact number" htmlFor="phone">
              <Input id="phone" value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="+91 98765 43210" />
            </Field>
            <Field label="Parent contact number" htmlFor="parentPhone">
              <Input id="parentPhone" value={form.parentPhone} onChange={(e) => update("parentPhone", e.target.value)} />
            </Field>
            <Field label="Residential address" htmlFor="address" className="sm:col-span-2">
              <Textarea id="address" value={form.address} onChange={(e) => update("address", e.target.value)} rows={2} />
            </Field>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2">
          <Link href="/dashboard/students" className="inline-flex h-10 items-center rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50">
            Cancel
          </Link>
          <Button type="submit" loading={saving}>{student ? "Save changes" : "Add student"}</Button>
        </div>
      </div>

      <PhotoCropper
        file={cropFile}
        title="Crop student photograph"
        onCancel={() => setCropFile(null)}
        onSave={savePhoto}
      />
    </form>
  );
}
