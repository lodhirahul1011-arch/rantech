"use client";
import { useRef, useState } from "react";
import type { SectionLayoutRow } from "@/lib/admin/page-schemas";
import { editorPrimary as primary, editorSecondary as secondary } from "./editor-styles";
export function SectionOrder({ rows, busy, dirty, onChange, onSave, onReset }: {
  rows: SectionLayoutRow[]; busy: boolean; dirty: boolean; onChange: (ids: string[]) => void; onSave: () => void; onReset: () => void;
}) {
  const dragged = useRef<string | null>(null);
  const [over, setOver] = useState<string | null>(null), [announcement, setAnnouncement] = useState("");
  function move(from: number, to: number) {
    if (busy || from < 0 || to < 0 || to >= rows.length || from === to) return;
    const ids = rows.map(r => r.id); ids.splice(to, 0, ids.splice(from, 1)[0]); onChange(ids);
    setAnnouncement("Moved " + rows[from].label + " to position " + (to + 1) + ". Save section order to publish.");
  }
  return <div className="rounded-2xl border border-border bg-surface p-4 sm:p-6">
    <h2 className="text-xl font-bold">Section order</h2>
    <p className="mt-2 text-sm leading-relaxed text-muted">Drag sections into position, or use the up/down buttons. Hidden sections keep their positions. Save to apply the order. Navigation and the offer ticker stay at the top.</p>
    <ol aria-label="Page section order" className="my-5 space-y-3">
      {rows.map((row, index) => <li key={row.id} data-section-id={row.id} draggable={!busy}
        onDragStart={event => { if (busy) { event.preventDefault(); return; } dragged.current = row.id; event.dataTransfer.effectAllowed = "move"; event.dataTransfer.setData("text/plain", row.id); }}
        onDragOver={event => { if (!busy && dragged.current) { event.preventDefault(); event.dataTransfer.dropEffect = "move"; setOver(row.id); } }}
        onDrop={event => { event.preventDefault(); const id = dragged.current; if (id) move(rows.findIndex(r => r.id === id), index); dragged.current = null; setOver(null); }}
        onDragEnd={() => { dragged.current = null; setOver(null); }}
        className={"flex items-center gap-3 rounded-xl border bg-background p-3 transition-colors sm:gap-4 " + (over === row.id ? "border-primary ring-2 ring-primary/20" : "border-border")}>
        <button type="button" aria-label={"Move " + row.label + " with arrow keys"} disabled={busy}
          className="cursor-grab rounded-lg border border-border px-2 py-2 text-muted active:cursor-grabbing"
          onKeyDown={event => { if (event.key === "ArrowUp" || event.key === "ArrowDown") { event.preventDefault(); move(index, index + (event.key === "ArrowUp" ? -1 : 1)); } }}>
          <svg aria-hidden="true" width="18" height="22" viewBox="0 0 18 22" fill="currentColor">{[5, 11, 17].map(y => <g key={y}><circle cx="5" cy={y} r="1.5" /><circle cx="12" cy={y} r="1.5" /></g>)}</svg>
        </button>
        <span className="w-6 shrink-0 text-sm font-semibold text-primary dark:text-accent">{index + 1}</span>
        <div className="min-w-0 flex-1"><p className="text-sm font-semibold">{row.label}</p><p className="mt-1 truncate text-xs text-muted">{row.title}</p><p className="mt-1 text-[10px] text-muted">{row.visible ? "Visible" : "Hidden"}{row.supported ? "" : " · Public layout not built yet"}</p></div>
        <div className="flex shrink-0 gap-1"><button type="button" className={secondary} disabled={busy || index === 0} aria-label={"Move " + row.label + " up"} onClick={() => move(index, index - 1)}>↑</button><button type="button" className={secondary} disabled={busy || index === rows.length - 1} aria-label={"Move " + row.label + " down"} onClick={() => move(index, index + 1)}>↓</button></div>
      </li>)}
    </ol>
    {rows.length === 0 && <p className="my-5 text-sm text-muted">Add a section first.</p>}
    <div aria-live="polite" className="mb-4 text-sm text-muted">{announcement}</div>
    <div className="flex flex-wrap gap-3"><button type="button" className={primary} disabled={busy || !dirty} onClick={onSave}>{busy ? "Saving…" : "Save section order"}</button><button type="button" className={secondary} disabled={busy || !dirty} onClick={() => { onReset(); setAnnouncement("Saved section order restored."); }}>Reset order</button></div>
  </div>;
}
