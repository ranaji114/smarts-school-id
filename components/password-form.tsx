"use client";

import { useState } from "react";
import { Alert, Button, Field, Input } from "./ui";

export function PasswordForm() {
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  return (
    <form
      className="space-y-3"
      onSubmit={async (event) => {
        event.preventDefault();
        if (form.newPassword !== form.confirm) {
          setMessage({ tone: "error", text: "New passwords do not match." });
          return;
        }
        setLoading(true);
        setMessage(null);
        try {
          const res = await fetch("/api/auth/password/change", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(form),
          });
          const data = await res.json();
          if (!res.ok || data.ok === false) throw new Error(data.error || "Could not update password.");
          setMessage({ tone: "success", text: "Password updated." });
          setForm({ currentPassword: "", newPassword: "", confirm: "" });
        } catch (err) {
          setMessage({ tone: "error", text: err instanceof Error ? err.message : "Could not update password." });
        } finally {
          setLoading(false);
        }
      }}
    >
      {message ? <Alert tone={message.tone === "success" ? "success" : "error"}>{message.text}</Alert> : null}
      <Field label="Current password" htmlFor="current">
        <Input id="current" type="password" required autoComplete="current-password" value={form.currentPassword} onChange={(event) => setForm({ ...form, currentPassword: event.target.value })} />
      </Field>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="New password" htmlFor="new">
          <Input id="new" type="password" required autoComplete="new-password" value={form.newPassword} onChange={(event) => setForm({ ...form, newPassword: event.target.value })} />
        </Field>
        <Field label="Confirm new password" htmlFor="confirm">
          <Input id="confirm" type="password" required autoComplete="new-password" value={form.confirm} onChange={(event) => setForm({ ...form, confirm: event.target.value })} />
        </Field>
      </div>
      <Button type="submit" loading={loading}>Update password</Button>
    </form>
  );
}
