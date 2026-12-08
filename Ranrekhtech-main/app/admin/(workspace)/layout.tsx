import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";
import { requireAdmin } from "@/lib/auth/session";
import { AdminShell } from "@/components/admin/admin-shell";

export const metadata = { title: "Admin | RanRek Technologies", robots: { index: false, follow: false } };
async function Workspace({ children }: { children: ReactNode }) {
  await connection();
  const user = await requireAdmin();
  return <AdminShell user={{ username: user.username, email: user.email, role: user.role }}>{children}</AdminShell>;
}
export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  return <Suspense fallback={<p role="status" className="p-8 text-muted">Loading your workspace…</p>}><Workspace>{children}</Workspace></Suspense>;
}