import { connection } from "next/server";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth/session";
import { getDashboardStatistics } from "@/lib/admin/dashboard";
import { AdminIcon } from "@/components/admin/admin-icon";

async function Dashboard() {
  await connection();
  await requireAdmin();
  const stats = await getDashboardStatistics();
  const cards = [
    { label: "Total leads", value: stats.totalLeads, description: "All website enquiries", icon: "leads" },
    { label: "New leads today", value: stats.newLeadsToday, description: "Since midnight · India Standard Time", icon: "hiring" },
    { label: "Published sections", value: stats.publishedSections, description: "Published and visible on your website", icon: "sections" },
    { label: "Active offers", value: stats.activeOffers, description: "Active within their scheduled dates", icon: "offers" },
  ] as const;
  return <>
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary dark:text-accent">Workspace overview</p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Dashboard</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">A snapshot of your website, enquiries and published content.</p>
      </div>
      <p className="rounded-full border border-border bg-surface px-4 py-2 text-xs text-muted">
        {new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date())}
      </p>
    </div>
    <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(card => <div key={card.label} className="relative overflow-hidden rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6">
        <span aria-hidden="true" className="absolute -right-8 -top-8 size-24 rounded-full bg-accent/5 blur-xl" />
        <div className="mb-6 flex size-11 items-center justify-center rounded-xl border border-primary/15 bg-primary/10 text-primary dark:text-accent"><AdminIcon name={card.icon} className="size-5" /></div>
        <dt className="text-sm font-medium text-muted">{card.label}</dt>
        <dd className="mt-2 text-4xl font-bold tracking-tight tabular-nums">{new Intl.NumberFormat("en-IN").format(card.value)}</dd>
        <dd className="mt-3 text-xs leading-relaxed text-muted">{card.description}</dd>
      </div>)}
    </dl>
    <div className="mt-8 rounded-2xl border border-border bg-gradient-to-r from-primary/5 to-accent/5 px-5 py-4 text-sm leading-relaxed text-muted">
      Counts reflect the latest saved records when this page loads. Use the sidebar to navigate your workspace.
    </div>
  </>;
}
export default function DashboardPage() {
  return <Suspense fallback={<p role="status" className="text-muted">Loading dashboard counts…</p>}><Dashboard /></Suspense>;
}