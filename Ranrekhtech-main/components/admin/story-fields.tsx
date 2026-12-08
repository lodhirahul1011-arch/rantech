"use client";
import type { SectionFields } from "@/lib/admin/page-schemas";
import { editorInput as input, editorSecondary as secondary } from "./editor-styles";
export function StoryFields({ form, change }: { form: SectionFields; change: (value: Partial<SectionFields>) => void }) {
  const reviews = form.type === "testimonials";
  const updateLabel = (index: number, value: string) => { const highlights = [...form.highlights]; while (highlights.length <= index) highlights.push(""); highlights[index] = value; change({ highlights }); };
  const update = (index: number, key: "title" | "subtitle" | "body" | "image" | "icon" | "link", value: string) => change({ items: form.items.map((item, i) => i === index ? { ...item, [key]: value } : item) });
  return <div className="space-y-5">
    <label className="block text-sm">Eyebrow label<input aria-label="Eyebrow label" className={input} value={form.highlights[0] ?? ""} onChange={e => updateLabel(0, e.target.value)} /></label>
    {reviews && <div className="space-y-4 rounded-xl border border-border p-4">
      <p className="text-sm text-muted">Image mode keeps one fixed image on the left. Video mode plays the selected customer&apos;s YouTube success story. Add one video URL per testimonial below.</p>
      <label className="block text-sm">Left-side media<select aria-label="Left-side media" className={input} value={form.mediaMode ?? "image"} onChange={e => change({ mediaMode: e.target.value as "image" | "video" })}><option value="image">One fixed image</option><option value="video">YouTube success stories</option></select></label>
      {([{ index: 1, label: "Read more label" }, { index: 2, label: "Close label" }, { index: 3, label: "Fallback image description" }] as const).map(({ index, label }) => <label key={label} className="block text-sm">{label}<input aria-label={label} className={input} value={form.highlights[index] ?? ""} onChange={e => updateLabel(index, e.target.value)} /></label>)}
    </div>}
    <div className="flex items-center justify-between gap-3"><h3 className="font-semibold">{reviews ? "Customer testimonials" : "Stats"}</h3><button type="button" className={secondary} disabled={form.items.length >= (reviews ? 50 : 8)} onClick={() => change({ items: [...form.items, { title: "", subtitle: "", body: "", image: "", icon: "people", link: "", buttons: [] }] })}>{reviews ? "Add testimonial" : "Add stat"}</button></div>
    {form.items.map((item, index) => <div key={index} className="space-y-3 rounded-xl border border-border p-4">
      {(reviews ? [{ key: "title", label: "Customer name" }, { key: "subtitle", label: "Role or company" }, { key: "body", label: "Full testimonial" }, { key: "image", label: "Customer image path (optional)" }, { key: "link", label: "YouTube success story URL" }] : [{ key: "title", label: "Stat label" }, { key: "subtitle", label: "Stat value" }, { key: "icon", label: "Stat icon" }]).map(({ key, label }) => <label key={key} className="block text-sm">{label} {index + 1}<textarea aria-label={label + " " + (index + 1)} className={input} rows={key === "body" ? 6 : 1} value={item[key as "title" | "subtitle" | "body" | "image" | "icon" | "link"]} onChange={e => update(index, key as "title" | "subtitle" | "body" | "image" | "icon" | "link", e.target.value)} /></label>)}
      <div className="flex flex-wrap gap-2"><button type="button" className={secondary} disabled={index === 0} onClick={() => { const items = [...form.items]; [items[index - 1], items[index]] = [items[index], items[index - 1]]; change({ items }); }}>Move up {index + 1}</button><button type="button" className={secondary} disabled={index === form.items.length - 1} onClick={() => { const items = [...form.items]; [items[index + 1], items[index]] = [items[index], items[index + 1]]; change({ items }); }}>Move down {index + 1}</button><button type="button" className={secondary} onClick={() => change({ items: form.items.filter((_, i) => i !== index) })}>Remove {reviews ? "testimonial" : "stat"} {index + 1}</button></div>
    </div>)}
  </div>;
}
