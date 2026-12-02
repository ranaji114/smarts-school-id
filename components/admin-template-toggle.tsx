"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function AdminTemplateToggle({
  kind,
  id,
  name,
  active,
}: {
  kind: "id" | "admit";
  id: string;
  name: string;
  active: boolean;
}) {
  const router = useRouter();
  const [enabled, setEnabled] = useState(active);
  const [busy, setBusy] = useState(false);

  const toggle = async () => {
    setBusy(true);
    const next = !enabled;
    const res = await fetch("/api/admin/templates", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, id, active: next }),
    });
    setBusy(false);
    if (!res.ok) {
      window.alert(`Could not update ${name}.`);
      return;
    }
    setEnabled(next);
    router.refresh();
  };

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition ${enabled ? "bg-royal-600" : "bg-slate-300"} disabled:opacity-60`}
      aria-label={`${enabled ? "Disable" : "Enable"} ${name}`}
      aria-pressed={enabled}
    >
      <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition ${enabled ? "translate-x-4.5" : "translate-x-1"}`} />
    </button>
  );
}
