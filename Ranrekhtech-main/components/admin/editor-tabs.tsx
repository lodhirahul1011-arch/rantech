"use client";
export function EditorTabs({ tabs, active, onChange, label, prefix, disabled = false }: {
  tabs: { id: string; label: string }[]; active: string; onChange: (id: string) => void; label: string; prefix: string; disabled?: boolean;
}) {
  return <div role="tablist" aria-label={label} className="mb-6 flex max-w-full gap-2 overflow-x-auto rounded-2xl border border-border bg-surface p-2" onKeyDown={event => {
    const index = tabs.findIndex(tab => tab.id === (event.target as HTMLElement).closest("button")?.dataset.tab);
    const next = event.key === "ArrowRight" ? (index + 1) % tabs.length : event.key === "ArrowLeft" ? (index - 1 + tabs.length) % tabs.length : event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : -1;
    if (next >= 0 && !disabled) { event.preventDefault(); onChange(tabs[next].id); document.getElementById(prefix + "-tab-" + tabs[next].id)?.focus(); }
  }}>
    {tabs.map(tab => <button type="button" role="tab" key={tab.id} data-tab={tab.id} id={prefix + "-tab-" + tab.id}
      aria-controls={prefix + "-panel-" + tab.id} aria-selected={active === tab.id} tabIndex={active === tab.id ? 0 : -1}
      disabled={disabled} onClick={() => onChange(tab.id)}
      className={"max-w-64 shrink-0 truncate rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors disabled:opacity-50 " + (active === tab.id ? "bg-primary text-white shadow-sm" : "text-muted hover:bg-primary/5")}>
      {tab.label}
    </button>)}
  </div>;
}