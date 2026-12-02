"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut, Pencil, ShieldAlert, ShieldCheck, Trash2, X } from "lucide-react";
import { Alert, Button, Field, Input, Select } from "./ui";

export function AdminUserActions({
  userId,
  email,
  fullName,
  role,
  schoolId,
  schools,
  status,
  isSelf,
  activeSessions,
}: {
  userId: string;
  email: string;
  fullName: string | null;
  role: string;
  schoolId: string | null;
  schools: { id: string; name: string }[];
  status: string;
  isSelf: boolean;
  activeSessions: number;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [nextName, setNextName] = useState(fullName ?? "");
  const [nextEmail, setNextEmail] = useState(email);
  const [nextRole, setNextRole] = useState(role);
  const [nextSchool, setNextSchool] = useState(schoolId ?? schools[0]?.id ?? "");
  const [nextPassword, setNextPassword] = useState("");
  const [editError, setEditError] = useState<string | null>(null);

  const patch = async (body: Record<string, string>) => {
    setBusy(true);
    const res = await fetch(`/api/admin/users/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setBusy(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      window.alert(data.error || "Action failed.");
      return;
    }
    router.refresh();
  };

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditError(null);
    setBusy(true);
    const res = await fetch(`/api/admin/users/${userId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: nextName,
        email: nextEmail,
        role: nextRole,
        schoolId: nextRole === "school" ? nextSchool : null,
        password: nextPassword,
      }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setEditError(data.error || "Could not update user.");
      return;
    }
    setNextPassword("");
    setEditing(false);
    router.refresh();
  };

  const remove = async () => {
    if (!window.confirm(`Delete user "${email}" permanently?`)) return;
    setBusy(true);
    const res = await fetch(`/api/admin/users/${userId}`, { method: "DELETE" });
    setBusy(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      window.alert(data.error || "Could not delete user.");
      return;
    }
    router.refresh();
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap justify-end gap-1.5">
        <Button size="sm" variant="secondary" onClick={() => setEditing((v) => !v)} loading={busy}>
          <Pencil size={12} /> Edit
        </Button>
        {activeSessions > 0 && !isSelf ? (
          <Button size="sm" variant="secondary" onClick={() => patch({ action: "force_logout" })} loading={busy}>
            <LogOut size={12} /> Force logout
          </Button>
        ) : null}
        {!isSelf ? (
          status === "active" ? (
            <Button size="sm" variant="secondary" onClick={() => patch({ status: "disabled" })} loading={busy}>
              <ShieldAlert size={12} /> Disable
            </Button>
          ) : (
            <Button size="sm" variant="subtle" onClick={() => patch({ status: "active" })} loading={busy}>
              <ShieldCheck size={12} /> Enable
            </Button>
          )
        ) : null}
        {!isSelf ? (
          <Button size="sm" variant="danger" onClick={remove} loading={busy}>
            <Trash2 size={12} /> Delete
          </Button>
        ) : null}
      </div>

      {editing ? (
        <form onSubmit={saveEdit} className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-left">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-slate-800">Edit user</span>
            <button type="button" onClick={() => setEditing(false)} className="text-slate-400 hover:text-slate-600">
              <X size={14} />
            </button>
          </div>
          {editError ? <div className="mt-2"><Alert tone="error">{editError}</Alert></div> : null}
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <Field label="Name">
              <Input value={nextName} onChange={(e) => setNextName(e.target.value)} />
            </Field>
            <Field label="Email" required>
              <Input type="email" value={nextEmail} onChange={(e) => setNextEmail(e.target.value)} required />
            </Field>
            <Field label="Role">
              <Select value={nextRole} onChange={(e) => setNextRole(e.target.value)} disabled={isSelf}>
                <option value="school">School user</option>
                <option value="super_admin">Super admin</option>
              </Select>
            </Field>
            {nextRole === "school" ? (
              <Field label="School">
                <Select value={nextSchool} onChange={(e) => setNextSchool(e.target.value)}>
                  {schools.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </Select>
              </Field>
            ) : null}
            <div className="sm:col-span-2">
              <Field label="New password (leave blank to keep current)">
                <Input type="password" value={nextPassword} onChange={(e) => setNextPassword(e.target.value)} placeholder="Min 8 characters" />
              </Field>
            </div>
          </div>
          <div className="mt-2 flex gap-2">
            <Button type="submit" size="sm" loading={busy}>Save</Button>
            <Button type="button" size="sm" variant="secondary" onClick={() => setEditing(false)}>Cancel</Button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
