"use client";
import type { SectionFields } from "@/lib/admin/page-schemas";
import { initialHomeServices } from "@/lib/home/services-seed";
import { adminRequest } from "@/lib/admin/content-client";
import { useState } from "react";
import { editorInput as input, editorSecondary as secondary } from "./editor-styles";
export function ServiceShowcaseFields({ form, change, onUploading }: { form: SectionFields; change: (v: Partial<SectionFields>) => void; onUploading: (busy: boolean) => void }) {
  const [uploading, setUploading] = useState<number | null>(null), [error, setError] = useState("");
  const update = (index: number, value: Partial<SectionFields["items"][number]>) => change({ items: form.items.map((v, i) => i === index ? { ...v, ...value } : v) });
  async function upload(index: number, file?: File) {
    if (!file) return;
    setUploading(index); onUploading(true); setError("");
    try { const body = new FormData(); body.set("file", file); const result = await adminRequest<{ url: string }>("/api/admin/media/image", "POST", body); update(index, { image: result.url }); }
    catch (e) { setError(e instanceof Error ? e.message : "Upload failed."); } finally { setUploading(null); onUploading(false); }
  }
  return <fieldset disabled={uploading !== null} className="space-y-5">
    {error && <p role="alert" className="text-red-600">{error}</p>}
    <p className="text-sm text-muted">Section title is the first heading line, subtitle is the accent line, and body is the introduction. Each service below gets its own scroll step. Leave its image empty to show the editable illustrative preview.</p>
    <label className="block text-sm">Eyebrow label<input aria-label="Eyebrow label" className={input} value={form.highlights[0] ?? ""} onChange={e => change({ highlights: [e.target.value] })} /></label>
    {form.items.map((item, index) => <details key={index} open className="rounded-xl border border-border p-4"><summary className="cursor-pointer font-semibold">{index + 1}. {item.title}</summary><div className="mt-4 space-y-4">
      {([{ key: "title", label: "Service name" }, { key: "subtitle", label: "Service headline" }, { key: "body", label: "Service description" }, { key: "image", label: "Showcase image path" }] as const).map(({ key, label }) => <label key={key} className="block text-sm">{label} {index + 1}<textarea aria-label={label + " " + (index + 1)} rows={key === "body" ? 3 : 1} className={input} value={item[key]} onChange={e => update(index, { [key]: e.target.value })} /></label>)}
      <label className="block text-sm">Upload showcase image {index + 1}<input aria-label={"Upload showcase image " + (index + 1)} type="file" accept="image/png,image/jpeg,image/webp" className={input} onChange={e => { void upload(index, e.target.files?.[0]); e.target.value = ""; }} /></label>
      {item.preview && <>
        <label className="block text-sm">Image description {index + 1}<input aria-label={"Image description " + (index + 1)} className={input} value={item.preview.caption} onChange={e => update(index, { preview: { ...item.preview!, caption: e.target.value } })} /></label>
        <label className="block text-sm">Feature tags {index + 1}<textarea aria-label={"Feature tags " + (index + 1)} rows={3} className={input} value={item.preview.workflow.join("\n")} onChange={e => update(index, { preview: { ...item.preview!, workflow: e.target.value.split("\n") } })} /><span className="text-xs text-muted">One feature per line, up to four.</span></label>
        <details className="rounded-xl border border-border p-3"><summary className="cursor-pointer text-sm">Illustrative preview labels</summary><div className="mt-3 space-y-3">{(["workspace", "heading", "chartTitle"] as const).map(key => <label key={key} className="block text-sm">{key}<input aria-label={"Preview " + key + " " + (index + 1)} className={input} value={item.preview![key]} onChange={e => update(index, { preview: { ...item.preview!, [key]: e.target.value } })} /></label>)}
          {item.preview.metrics.map((metric, m) => <div key={m} className="grid gap-3 sm:grid-cols-3">{(["label", "value", "detail"] as const).map(key => <label key={key} className="text-sm">Metric {m + 1} {key}<input className={input} value={metric[key]} onChange={e => update(index, { preview: { ...item.preview!, metrics: item.preview!.metrics.map((v, j) => j === m ? { ...v, [key]: e.target.value } : v) } })} /></label>)}</div>)}
          <label className="block text-sm">Preview navigation<input className={input} value={item.preview.navigation.join(", ")} onChange={e => update(index, { preview: { ...item.preview!, navigation: e.target.value.split(",").map(v => v.trim()) } })} /></label><label className="block text-sm">Chart values<input className={input} value={item.preview.chartValues.join(", ")} onChange={e => update(index, { preview: { ...item.preview!, chartValues: e.target.value.split(",").map(Number) } })} /></label>
        </div></details>
      </>}
      {item.buttons.map((button, b) => <div key={b} className="grid gap-3 sm:grid-cols-2"><label className="text-sm">Button {b + 1} text<input aria-label={"Service " + (index + 1) + " button " + (b + 1) + " text"} className={input} value={button.label} onChange={e => update(index, { buttons: item.buttons.map((v, j) => j === b ? { ...v, label: e.target.value } : v) })} /></label><label className="text-sm">Button {b + 1} link<input aria-label={"Service " + (index + 1) + " button " + (b + 1) + " link"} className={input} value={button.href} onChange={e => update(index, { buttons: item.buttons.map((v, j) => j === b ? { ...v, href: e.target.value } : v) })} /></label><button type="button" className={secondary} onClick={() => update(index, { buttons: item.buttons.filter((_, j) => j !== b) })}>Remove service {index + 1} button {b + 1}</button></div>)}
      <button type="button" className={secondary} disabled={item.buttons.length >= 2} onClick={() => update(index, { buttons: [...item.buttons, { label: "", href: "", variant: item.buttons.length ? "secondary" : "primary" }] })}>Add service {index + 1} button</button>
      <div className="flex flex-wrap gap-2"><button type="button" className={secondary} disabled={index === 0} onClick={() => { const items = [...form.items]; [items[index - 1], items[index]] = [items[index], items[index - 1]]; change({ items }); }}>Move service {index + 1} up</button><button type="button" className={secondary} disabled={index === form.items.length - 1} onClick={() => { const items = [...form.items]; [items[index + 1], items[index]] = [items[index], items[index + 1]]; change({ items }); }}>Move service {index + 1} down</button><button type="button" className={secondary} disabled={form.items.length <= 1} onClick={() => change({ items: form.items.filter((_, i) => i !== index) })}>Remove service {index + 1}</button></div>
    </div></details>)}
    <button type="button" className={secondary} disabled={form.items.length >= 8} onClick={() => change({ items: [...form.items, structuredClone(initialHomeServices.items[0])] })}>Add showcase service</button>
  </fieldset>;
}
