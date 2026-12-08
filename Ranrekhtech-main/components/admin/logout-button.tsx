"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export function LogoutButton() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return <div>
    <button disabled={busy} className="rounded-xl bg-primary px-5 py-3 font-semibold text-white disabled:opacity-50" onClick={async () => {
      setBusy(true); setError("");
      try {
        const { csrf } = await (await fetch("/api/admin/auth/csrf", { cache: "no-store" })).json();
        const response = await fetch("/api/admin/auth/logout", {
          method: "POST", headers: { "Content-Type": "application/json", "x-csrf-token": csrf }, body: "{}",
        });
        if (!response.ok) throw new Error("Sign out failed. Please retry.");
        router.replace("/admin/login"); router.refresh();
      } catch { setError("Sign out failed. Please retry."); setBusy(false); }
    }}>{busy ? "Signing out…" : "Sign out"}</button>
    {error && <p role="alert">{error}</p>}
  </div>;
}