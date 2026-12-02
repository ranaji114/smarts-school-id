"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Alert, Button, Field, Input, Select } from "./ui";

export function AdminUserCreate({ schools }: { schools: { id: string; name: string }[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("school");
  const [schoolId, setSchoolId] = useState(schools[0]?.id ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName, email, password, role, schoolId: role === "school" ? schoolId : null }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(data.error || "Could not create user.");
      return;
    }
    setFullName("");
    setEmail("");
    setPassword("");
    setOpen(false);
    router.refresh();
  };

  if (!open) {
    return (
      <Button size="sm" onClick={() => setOpen(true)}>
        <Plus size={14} /> Add user
      </Button>
    );
  }

  return (
    <div className="card-base p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-[14px] font-semibold text-slate-900">Create new user</h3>
        <button type="button" onClick={() => setOpen(false)} className="text-slate-400 hover:text-slate-600">
          <X size={16} />
        </button>
      </div>
      {error ? <div className="mt-3"><Alert tone="error">{error}</Alert></div> : null}
      <form onSubmit={submit} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Field label="Full name" required>
          <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Full name" required />
        </Field>
        <Field label="Email" required>
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="user@school.edu" required />
        </Field>
        <Field label="Password (min 8)" required>
          <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
        </Field>
        <Field label="Role">
          <Select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="school">School user</option>
            <option value="super_admin">Super admin</option>
          </Select>
        </Field>
        {role === "school" ? (
          <Field label="School" required>
            <Select value={schoolId} onChange={(e) => setSchoolId(e.target.value)}>
              {schools.length === 0 ? <option value="">No schools yet</option> : null}
              {schools.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </Select>
          </Field>
        ) : null}
        <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-3">
          <Button type="submit" loading={busy}>Create user</Button>
          <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
        </div>
      </form>
    </div>
  );
}
