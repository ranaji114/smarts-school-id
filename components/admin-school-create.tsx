"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Alert, Button, Field, Input, Select } from "./ui";

export function AdminSchoolCreate() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [status, setStatus] = useState("active");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const res = await fetch("/api/admin/schools", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, status, email, password, fullName, phone, address }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(data.error || "Could not create school.");
      return;
    }
    setName("");
    setEmail("");
    setPassword("");
    setFullName("");
    setPhone("");
    setAddress("");
    setOpen(false);
    router.refresh();
  };

  if (!open) {
    return (
      <Button size="sm" onClick={() => setOpen(true)}>
        <Plus size={14} /> Add school
      </Button>
    );
  }

  return (
    <div className="card-base p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-[14px] font-semibold text-slate-900">Create new school</h3>
        <button type="button" onClick={() => setOpen(false)} className="text-slate-400 hover:text-slate-600">
          <X size={16} />
        </button>
      </div>
      {error ? <div className="mt-3"><Alert tone="error">{error}</Alert></div> : null}
      <form onSubmit={submit} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Field label="School name" required>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Delhi Public School" required />
        </Field>
        <Field label="Status">
          <Select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="suspended">Suspended</option>
          </Select>
        </Field>
        <Field label="Phone">
          <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 9876543210" />
        </Field>
        <Field label="Primary user email (optional)">
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@school.edu" />
        </Field>
        <Field label="Primary user password (min 8)">
          <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
        </Field>
        <Field label="Contact person name">
          <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Principal / Registrar" />
        </Field>
        <div className="sm:col-span-2 lg:col-span-3">
          <Field label="Address">
            <Input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Full school address" />
          </Field>
        </div>
        <div className="flex gap-2 sm:col-span-2 lg:col-span-3">
          <Button type="submit" loading={busy}>Create school</Button>
          <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
        </div>
      </form>
    </div>
  );
}
