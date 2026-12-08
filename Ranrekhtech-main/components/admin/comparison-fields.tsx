"use client";
import type { SectionFields } from "@/lib/admin/page-schemas";
import type { Comparison } from "@/lib/home/comparison";
import { editorInput as input, editorSecondary as secondary } from "./editor-styles";
export function ComparisonFields({ form, change }: { form: SectionFields; change: (v: Partial<SectionFields>) => void }) {
  const data = form.comparison;
  if (!data) return <p>Add the comparison template from the Home Why RanRek tab.</p>;
  const update = (v: Partial<Comparison>) => change({ comparison: { ...data, ...v } });
  const move = (index: number, offset: number) => { const rows = [...data.rows]; [rows[index], rows[index + offset]] = [rows[index + offset], rows[index]]; update({ rows }); };
  return <div className="space-y-5">
    <p className="text-sm text-muted">Section subtitle is the introduction. Section body is the message beside the quote button. Edit the button above.</p>
    <label className="block text-sm">First column label<input aria-label="First column label" className={input} value={data.cornerLabel} onChange={e => update({ cornerLabel: e.target.value })} /></label>
    <h3 className="font-semibold">Company columns</h3>
    {data.columns.map((column, c) => <div key={c} className="rounded-xl border border-border p-4 space-y-3"><label className="block text-sm">Company {c + 1}<input aria-label={"Company " + (c + 1)} className={input} value={column.label} onChange={e => update({ columns: data.columns.map((v, i) => i === c ? { ...v, label: e.target.value } : v) })} /></label><label className="flex gap-2 text-sm"><input type="checkbox" checked={column.featured} onChange={e => update({ columns: data.columns.map((v, i) => ({ ...v, featured: i === c ? e.target.checked : false })) })} />Highlight company {c + 1}</label><button type="button" className={secondary} disabled={data.columns.length <= 2} onClick={() => update({ columns: data.columns.filter((_, i) => i !== c), rows: data.rows.map(row => ({ ...row, cells: row.cells.filter((_, i) => i !== c) })) })}>Remove company {c + 1}</button></div>)}
    <button type="button" className={secondary} disabled={data.columns.length >= 8} onClick={() => update({ columns: [...data.columns, { label: "", featured: false }], rows: data.rows.map(row => ({ ...row, cells: [...row.cells, { text: "", tone: "neutral" }] })) })}>Add company</button>
    <h3 className="font-semibold">Comparison rows</h3>
    {data.rows.map((row, r) => <details key={r} open className="rounded-xl border border-border p-4"><summary className="font-medium cursor-pointer">{row.label || "New row"}</summary><div className="mt-4 space-y-4"><label className="block text-sm">Row label {r + 1}<input aria-label={"Row label " + (r + 1)} className={input} value={row.label} onChange={e => update({ rows: data.rows.map((v, i) => i === r ? { ...v, label: e.target.value } : v) })} /></label>
      {row.cells.map((cell, c) => <div key={c} className="grid gap-3 sm:grid-cols-[1fr_150px]"><label className="block text-sm">{data.columns[c].label} text<textarea aria-label={"Row " + (r + 1) + " company " + (c + 1) + " text"} rows={2} className={input} value={cell.text} onChange={e => update({ rows: data.rows.map((v, i) => i === r ? { ...v, cells: v.cells.map((x, j) => j === c ? { ...x, text: e.target.value } : x) } : v) })} /></label><label className="text-sm">Status<select aria-label={"Row " + (r + 1) + " company " + (c + 1) + " status"} className={input} value={cell.tone} onChange={e => update({ rows: data.rows.map((v, i) => i === r ? { ...v, cells: v.cells.map((x, j) => j === c ? { ...x, tone: e.target.value as typeof x.tone } : x) } : v) })}><option value="strong">Strength (green)</option><option value="average">Average (amber)</option><option value="weak">Limitation (red)</option><option value="neutral">Varies (gray)</option></select></label></div>)}
      <div className="flex flex-wrap gap-2"><button type="button" className={secondary} disabled={r === 0} onClick={() => move(r, -1)}>Move row {r + 1} up</button><button type="button" className={secondary} disabled={r === data.rows.length - 1} onClick={() => move(r, 1)}>Move row {r + 1} down</button><button type="button" className={secondary} disabled={data.rows.length <= 1} onClick={() => update({ rows: data.rows.filter((_, i) => i !== r) })}>Remove row {r + 1}</button></div>
    </div></details>)}
    <button type="button" className={secondary} disabled={data.rows.length >= 20} onClick={() => update({ rows: [...data.rows, { label: "", cells: data.columns.map(() => ({ text: "", tone: "neutral" })) }] })}>Add comparison row</button>
    <h3 className="font-semibold">Legend and note</h3>
    {data.legend.map((legend, index) => <label key={index} className="block text-sm">{legend.tone} label<input aria-label={legend.tone + " legend label"} className={input} value={legend.label} onChange={e => update({ legend: data.legend.map((v, i) => i === index ? { ...v, label: e.target.value } : v) })} /></label>)}
    <label className="block text-sm">Comparison note<textarea aria-label="Comparison note" className={input} value={data.note} onChange={e => update({ note: e.target.value })} /></label>
  </div>;
}
