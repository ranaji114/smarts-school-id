"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Pencil, X } from "lucide-react";
import { Alert, Button, Field, Input, Select } from "./ui";

export function AdminSchoolEdit({
  school,
  profile,
}: {
  school: { id: string; name: string; status: string };
  profile: {
    address: string | null;
    phone: string | null;
    email: string | null;
    website: string | null;
    principal_name: string | null;
    affiliation_no: string | null;
    academic_session: string | null;
  } | null;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(school.name);
  const [status, setStatus] = useState(school.status);
  const [phone, setPhone] = useState(profile?.phone ?? "");
  const [email, setEmail] = useState(profile?.email ?? "");
  const [website, setWebsite] = useState(profile?.website ?? "");
  const [principalName, setPrincipalName] = useState(profile?.principal_name ?? "");
  const [affiliationNo, setAffiliationNo] = useState(profile?.affiliation_no ?? "");
  const [academicSession, setAcademicSession] = useState(profile?.academic_session ?? "");
  const [address, setAddress] = useState(profile?.address ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const res = await fetch(`/api/admin/schools/${school.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        status,
        phone,
        email,
        website,
        principalName,
        affiliationNo,
        academicSession,
        address,
      }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(data.error || "Could not update school.");
      return;
    }
    setOpen(false);
    router.refresh();
  };

  if (!open) {
    return (
      <Button size="sm" variant="secondary" onClick={() => setOpen(true)}>
        <Pencil size={13} /> Edit school details
      </Button>
    );
  }

  return (
    <div className="card-base p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-[14px] font-semibold text-slate-900">Edit school profile</h3>
        <button type="button" onClick={() => setOpen(false)} className="text-slate-400 hover:text-slate-600">
          <X size={16} />
        </button>
      </div>
      {error ? <div className="mt-3"><Alert tone="error">{error}</Alert></div> : null}
      <form onSubmit={save} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Field label="School name" required>
          <Input value={name} onChange={(e) => setName(e.target.value)} required />
        </Field>
        <Field label="Status">
          <Select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="suspended">Suspended</option>
          </Select>
        </Field>
        <Field label="Academic session">
          <Input value={academicSession} onChange={(e) => setAcademicSession(e.target.value)} placeholder="2025-26" />
        </Field>
        <Field label="Principal">
          <Input value={principalName} onChange={(e) => setPrincipalName(e.target.value)} />
        </Field>
        <Field label="Affiliation no">
          <Input value={affiliationNo} onChange={(e) => setAffiliationNo(e.target.value)} />
        </Field>
        <Field label="Phone">
          <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
        </Field>
        <Field label="Email">
          <Input value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field label="Website">
          <Input value={website} onChange={(e) => setWebsite(e.target.value)} />
        </Field>
        <Field label="Address">
          <Input value={address} onChange={(e) => setAddress(e.target.value)} />
        </Field>
        <div className="flex gap-2 sm:col-span-2 lg:col-span-3">
          <Button type="submit" loading={busy}>Save changes</Button>
          <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
        </div>
      </form>
    </div>
  );
}
