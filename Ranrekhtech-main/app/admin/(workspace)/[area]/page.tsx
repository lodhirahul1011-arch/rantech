import { connection } from "next/server";
import { notFound } from "next/navigation";
import { adminNavigation } from "@/lib/admin/navigation";
import { AdminIcon } from "@/components/admin/admin-icon";
import { requireAdmin } from "@/lib/auth/session";

export default async function AdminAreaPage({ params }: { params: Promise<{ area: string }> }) {
  await connection();
  await requireAdmin();
  const { area } = await params;
  const item = adminNavigation.find(entry => entry.href === "/admin/" + area);
  if (!item) notFound();
  return <section>
    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary dark:text-accent">Company workspace</p>
    <h1 className="text-3xl font-bold tracking-tight">{item.label}</h1>
    <p className="mt-3 text-sm text-muted">{item.description}</p>
    <div className="mt-8 rounded-2xl border border-dashed border-border bg-surface px-6 py-12 text-center">
      <span className="mx-auto mb-4 flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary dark:text-accent"><AdminIcon name={item.icon} /></span>
      <h2 className="font-semibold">This area is not available yet</h2>
      <p className="mt-2 text-sm text-muted">The {item.label.toLowerCase()} tools will be added in a later step.</p>
    </div>
  </section>;
}