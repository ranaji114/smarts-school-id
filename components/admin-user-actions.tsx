"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut, ShieldAlert, ShieldCheck, Trash2 } from "lucide-react";
import { Button } from "./ui";

export function AdminUserActions({
  userId,
  status,
  isSelf,
  activeSessions,
}: {
  userId: string;
  status: string;
  isSelf: boolean;
  activeSessions: number;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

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

  const remove = async () => {
    if (!window.confirm("Delete this user account permanently?")) return;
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
    <div className="flex flex-wrap justify-end gap-1.5">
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
      ) : (
        <span className="text-[11px] text-slate-400">Current admin</span>
      )}
    </div>
  );
}
