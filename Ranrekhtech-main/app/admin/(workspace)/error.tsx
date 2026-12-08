"use client";
export default function WorkspaceError({ reset }: { reset: () => void }) {
  return <div className="rounded-2xl border border-border bg-surface p-6">
    <h1 className="text-xl font-bold">Unable to load this area</h1>
    <p className="my-3 text-sm text-muted">Please try again in a moment.</p>
    <button type="button" onClick={reset} className="rounded-xl bg-primary px-4 py-2 text-white">Try again</button>
  </div>;
}