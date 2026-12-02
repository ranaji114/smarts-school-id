"use client";

import { useState } from "react";

export function LogoutButton({
  className,
  redirectTo = "/",
  children = "Sign out",
}: {
  className?: string;
  redirectTo?: string;
  children?: React.ReactNode;
}) {
  const [loading, setLoading] = useState(false);
  return (
    <button
      type="button"
      className={className}
      disabled={loading}
      onClick={async () => {
        setLoading(true);
        await fetch("/api/auth/logout", { method: "POST" });
        window.location.href = redirectTo;
      }}
    >
      {loading ? "Signing out…" : children}
    </button>
  );
}
