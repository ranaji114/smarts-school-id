"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Pause, Play, Copy, KeyRound, Trash2 } from "lucide-react";
import { Button } from "./ui";

export function AdminSchoolActions({
  schoolId,
  status,
  compact = false,
}: {
  schoolId: string;
  status: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [resetLink, setResetLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const setStatus = async (next: "active" | "suspended" | "pending") => {
    if (next === "suspended" && !window.confirm("Suspend this school? Their users will be blocked from the dashboard and generators until reactivated.")) return;
    setBusy(true);
    const res = await fetch(`/api/admin/schools/${schoolId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    setBusy(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      window.alert(data.error || "Could not update the account status.");
      return;
    }
    router.refresh();
  };

  const issueReset = async () => {
    setBusy(true);
    const res = await fetch("/api/admin/reset-link", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ schoolId }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      window.alert(data.error || "Could not create a reset link.");
      return;
    }
    setResetLink(data.link);
  };

  const removeSchool = async () => {
    if (!window.confirm("Permanently delete this school and ALL its students, documents, templates, and users? This cannot be undone.")) return;
    setBusy(true);
    const res = await fetch(`/api/admin/schools/${schoolId}`, { method: "DELETE" });
    setBusy(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      window.alert(data.error || "Could not delete school.");
      return;
    }
    if (compact) {
      router.refresh();
    } else {
      router.push("/admin/schools");
      router.refresh();
    }
  };

  return (
    <div className={compact ? "flex flex-wrap items-center gap-1" : "space-y-3"}>
      <div className="flex flex-wrap gap-1.5">
        {status !== "active" ? (
          <Button size="sm" variant="subtle" onClick={() => setStatus("active")} loading={busy}>
            <Check size={13} /> {status === "pending" ? "Approve" : "Reactivate"}
          </Button>
        ) : null}
        {status !== "suspended" ? (
          <Button size="sm" variant="secondary" onClick={() => setStatus("suspended")} loading={busy}>
            <Pause size={13} /> Suspend
          </Button>
        ) : (
          <Button size="sm" variant="secondary" onClick={() => setStatus("active")} loading={busy}>
            <Play size={13} /> Reactivate
          </Button>
        )}
        <Button size="sm" variant="ghost" onClick={issueReset} loading={busy}>
          <KeyRound size={13} /> Reset link
        </Button>
        <Button size="sm" variant="danger" onClick={removeSchool} loading={busy}>
          <Trash2 size={13} /> Delete
        </Button>
      </div>

      {resetLink ? (
        <div className="rounded-lg border border-royal-100 bg-royal-50 p-2.5">
          <p className="text-[11.5px] font-medium text-royal-900">One-time reset link (valid 60 minutes)</p>
          <div className="mt-1 flex items-center gap-2">
            <input readOnly value={resetLink} className="w-full rounded border border-royal-200 bg-white px-2 py-1 text-[11px] text-slate-700" onFocus={(event) => event.currentTarget.select()} />
            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(resetLink);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                } catch {
                  window.prompt("Copy this reset link", resetLink);
                }
              }}
              className="inline-flex shrink-0 items-center gap-1 rounded bg-royal-700 px-2 py-1 text-[11px] font-medium text-white"
            >
              <Copy size={11} /> {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <p className="mt-1 text-[10.5px] text-royal-700">Share it with the school through your usual verified channel.</p>
        </div>
      ) : null}
    </div>
  );
}
