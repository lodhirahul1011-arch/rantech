"use client";
import { SectionOrder } from "./section-order";
import { HomeEndFields } from "./home-end-fields";
import { initialHomeBlogs, initialHomeFaq, initialHomeFooter } from "@/lib/home/end-seed";
import { ServiceFeatureFields } from "./service-feature-fields";
import { initialHomeServiceFeatures } from "@/lib/home/service-features-seed";
import { ServiceShowcaseFields } from "./service-showcase-fields";
import { initialHomeServices } from "@/lib/home/services-seed";
import { ComparisonFields } from "./comparison-fields";
import { initialHomeComparison } from "@/lib/home/comparison-seed";
import { initialHomeStats, initialHomeTestimonials } from "@/lib/home/stories-seed";
import { initialHomeAbout } from "@/lib/home/about-seed";
import { useState } from "react";
import { adminRequest } from "@/lib/admin/content-client";
import { pageFieldsSchema, sectionFieldsSchema, type PageWorkspace, type SectionFields, type SectionRow } from "@/lib/admin/page-schemas";
import { StoryFields } from "./story-fields";
import { EditorTabs } from "./editor-tabs";
import { editorInput as input, editorPanel as panel, editorPrimary as primary, editorSecondary as secondary } from "./editor-styles";
const blank = (): SectionFields => ({ type: "content", title: "", subtitle: "", body: "", image: "", visible: true, buttons: [], items: [], highlights: [] });
function fields(section: SectionRow): SectionFields {
  return { featureGroups: section.featureGroups, comparison: section.comparison, mediaMode: section.mediaMode ?? "image", type: section.type, title: section.title, subtitle: section.subtitle, body: section.body, image: section.image, visible: section.visible, buttons: section.buttons, items: section.items, highlights: section.highlights };
}
function draftsFor(data: PageWorkspace) { return Object.fromEntries(data.sections.map(section => [section.id, fields(section)])); }
export function PageSectionEditor({ initial, embedded = false, viewMode }: { initial: PageWorkspace; embedded?: boolean; viewMode?: "about" | "additional" | "stats" | "testimonials" | "comparison" | "service-showcase" | "service-features" | "blog-preview" | "faq" | "footer" | "order" }) {
  const [data, setData] = useState(initial);
  const [drafts, setDrafts] = useState<Record<string, SectionFields>>(() => draftsFor(initial));
  const [layoutIds, setLayoutIds] = useState(() => (initial.layout ?? []).map(s => s.id));
  const layoutRows = [...layoutIds.map(id => data.layout?.find(s => s.id === id)).filter((s): s is NonNullable<typeof s> => !!s), ...(data.layout ?? []).filter(s => !layoutIds.includes(s.id))];
  const layoutDirty = JSON.stringify(layoutRows.map(s => s.id)) !== JSON.stringify((data.layout ?? []).map(s => s.id));
  const [selected, setActive] = useState(initial.sections[0]?.id ?? (embedded ? "" : "page"));
  const matchesView = (s: { type: string }) => !embedded || !viewMode || (viewMode === "additional" ? !["about", "stats", "testimonials", "comparison", "service-showcase", "service-features", "blog-preview", "faq", "footer"].includes(s.type) : s.type === viewMode);
  const visibleSections = data.sections.filter(matchesView);
  const active = selected === "new" && drafts.new && matchesView(drafts.new) ? "new" : visibleSections.some(s => s.id === selected) ? selected : !embedded && ["page", "order"].includes(selected) ? selected : visibleSections[0]?.id ?? (embedded ? "" : "page");
  const [page, setPage] = useState(initial.page);
  const [busy, setBusy] = useState(false), [error, setError] = useState(""), [message, setMessage] = useState("");
  const [deleting, setDeleting] = useState(false);
  const form = drafts[active];
  const dirty = Object.entries(drafts).some(([id, value]) => id === "new" || JSON.stringify(value) !== JSON.stringify(data.sections.find(s => s.id === id) ? fields(data.sections.find(s => s.id === id)!) : null)) ||
    JSON.stringify(page) !== JSON.stringify(data.page) || layoutDirty;
  const prefix = "page-section-" + data.page.slug;
  const tabs = [
    ...(!embedded ? [{ id: "page", label: "Page settings" }, { id: "order", label: "Section order" }] : []),
    ...visibleSections.map(s => ({ id: s.id, label: drafts[s.id]?.title || s.title || s.type })),
    ...(drafts.new && matchesView(drafts.new) ? [{ id: "new", label: "New section" }] : []),
  ];
  function change(value: Partial<SectionFields>) { setDrafts(d => ({ ...d, [active]: { ...d[active], ...value } })); }
  async function mutate(body: Record<string, unknown>, success: string) {
    setBusy(true); setError(""); setMessage("");
    try {
      const saved = await adminRequest<PageWorkspace & { selectedId?: string }>("/api/admin/pages/" + data.page.slug + "/sections", "PUT", { ...body, revision: data.revision });
      setData(saved);
      if (["layout", "reorder"].includes(String(body.operation))) setLayoutIds((saved.layout ?? []).map(s => s.id));
      setDrafts(previous => {
        const next = { ...previous };
        for (const id of Object.keys(next)) if (id !== "new" && !saved.sections.some(s => s.id === id)) delete next[id];
        if (body.operation === "save") delete next[body.id as string || "new"];
        for (const section of saved.sections) if (!next[section.id] || section.id === saved.selectedId) next[section.id] = fields(section);
        return next;
      });
      if (body.operation === "page") setPage(saved.page);
      if (saved.selectedId) setActive(saved.selectedId);
      else if (body.operation === "delete") setActive(saved.sections[0]?.id ?? (embedded ? "" : "page"));
      setDeleting(false); setMessage(success);
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to save."); }
    finally { setBusy(false); }
  }
  async function upload(file?: File) {
    if (!file) return;
    setBusy(true); setError(""); setMessage("");
    try {
      const body = new FormData(); body.set("file", file);
      const result = await adminRequest<{ url: string }>("/api/admin/media/image", "POST", body);
      change({ image: result.url }); setMessage("Image uploaded. Save this section to apply it.");
    } catch (e) { setError(e instanceof Error ? e.message : "Upload failed."); }
    finally { setBusy(false); }
  }
  function move(direction: number) {
    const index = data.sections.findIndex(s => s.id === active), target = index + direction;
    if (index < 0 || target < 0 || target >= data.sections.length) return;
    const ids = data.sections.map(s => s.id); ids.splice(target, 0, ids.splice(index, 1)[0]);
    void mutate({ operation: "reorder", ids }, "Section order saved.");
  }
  const ordering = <SectionOrder rows={layoutRows} busy={busy} dirty={layoutDirty} onChange={setLayoutIds} onReset={() => setLayoutIds((data.layout ?? []).map(s => s.id))} onSave={() => void mutate({ operation: embedded ? "layout" : "reorder", ids: layoutRows.map(s => s.id) }, "Section order saved.")} />;
  if (viewMode === "order") return <div data-editor-dirty={dirty || busy ? "true" : undefined}>{ordering}{error && <p role="alert" className="mt-4 text-red-600">{error}</p>}{message && <p role="status" className="mt-4 text-sm">{message}</p>}</div>;
  return <div data-editor-dirty={dirty || busy ? "true" : undefined}>
    <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
      <div>{embedded ? <h2 className="text-xl font-bold">{viewMode === "about" ? "Home About Us" : viewMode === "blog-preview" ? "Home blogs" : viewMode === "faq" ? "Home FAQs" : viewMode === "footer" ? "Home footer" : viewMode === "service-features" ? "Home service features" : viewMode === "service-showcase" ? "Home services showcase" : viewMode === "comparison" ? "Why choose RanRek" : viewMode === "stats" ? "Home stats" : viewMode === "testimonials" ? "Home testimonials" : "Additional Home sections"}</h2> : <h1 className="text-3xl font-bold">{data.page.title} sections</h1>}
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">Add and organize sections for this page. New section types appear publicly once their website layout is built.</p>
      </div>
      <button type="button" disabled={busy || (viewMode !== "additional" && !!viewMode && visibleSections.length > 0)} className={primary} onClick={() => { setDrafts(d => ({ ...d, new: d.new && matchesView(d.new) ? d.new : viewMode && viewMode !== "additional" ? fields({ ...structuredClone(viewMode === "about" ? initialHomeAbout : viewMode === "stats" ? initialHomeStats : viewMode === "comparison" ? initialHomeComparison : viewMode === "service-showcase" ? initialHomeServices : viewMode === "service-features" ? initialHomeServiceFeatures : viewMode === "blog-preview" ? initialHomeBlogs : viewMode === "faq" ? initialHomeFaq : viewMode === "footer" ? initialHomeFooter : initialHomeTestimonials), id: "new" }) : blank() })); setActive("new"); setDeleting(false); setError(""); setMessage(""); }}>Add section</button>
    </div>
    {tabs.length > 0 && <EditorTabs tabs={tabs} active={active} onChange={id => { setActive(id); setDeleting(false); }} disabled={busy} prefix={prefix} label={data.page.title + " sections"} />}
    {error && <p role="alert" className="mb-4 rounded-xl border border-red-400/30 bg-red-500/5 p-4 text-sm text-red-700 dark:text-red-300">{error}</p>}
    {message && <p role="status" className="mb-4 rounded-xl border border-border bg-surface p-4 text-sm">{message}</p>}
    {!embedded && active === "order" && <section role="tabpanel" id={prefix + "-panel-order"} aria-labelledby={prefix + "-tab-order"}>{ordering}</section>}
    {!embedded && active === "page" && <section role="tabpanel" id={prefix + "-panel-page"} aria-labelledby={prefix + "-tab-page"} className={panel}>
      <h2 className="text-lg font-semibold">Page settings</h2>
      <form noValidate onSubmit={event => {
        event.preventDefault(); const parsed = pageFieldsSchema.safeParse({ title: page.title, seoTitle: page.seoTitle, seoDescription: page.seoDescription, published: page.published });
        if (!parsed.success) { setError(parsed.error.issues.map(i => i.message).join(" ")); return; }
        void mutate({ operation: "page", page: parsed.data }, "Page settings saved.");
      }}><fieldset disabled={busy} className="mt-4 space-y-4">
        <label className="block text-sm">Page title<input value={page.title} onChange={e => setPage({ ...page, title: e.target.value })} className={input} /></label>
        <label className="block text-sm">SEO title<input value={page.seoTitle} onChange={e => setPage({ ...page, seoTitle: e.target.value })} className={input} /></label>
        <label className="block text-sm">SEO description<textarea value={page.seoDescription} onChange={e => setPage({ ...page, seoDescription: e.target.value })} className={input} /></label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={page.published} onChange={e => setPage({ ...page, published: e.target.checked })} />Publish page</label>
        <button type="submit" className={primary}>Save page settings</button>
      </fieldset></form>
    </section>}
    {form && <section key={active} role="tabpanel" id={prefix + "-panel-" + active} aria-labelledby={prefix + "-tab-" + active} className={panel}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{active === "new" ? "New section" : "Edit section"}</h2>
        {active !== "new" && <div className="flex gap-2">
          <button type="button" hidden={embedded} disabled={busy || data.sections[0]?.id === active} aria-label="Move section up" className={secondary} onClick={() => move(-1)}>↑</button>
          <button type="button" hidden={embedded} disabled={busy || data.sections.at(-1)?.id === active} aria-label="Move section down" className={secondary} onClick={() => move(1)}>↓</button>
          <button type="button" disabled={busy} className={secondary + " text-red-700 dark:text-red-300"} onClick={() => setDeleting(true)}>Delete section</button>
        </div>}
      </div>
      {deleting && <div role="group" aria-label="Confirm section deletion" className="mb-5 rounded-xl border border-red-400/30 p-4">
        <p className="mb-3 text-sm">Delete this section permanently?</p>
        <div className="flex gap-2"><button type="button" disabled={busy} className={primary} onClick={() => void mutate({ operation: "delete", id: active }, "Section deleted.")}>Confirm delete</button>
          <button type="button" disabled={busy} className={secondary} onClick={() => setDeleting(false)}>Keep section</button></div>
      </div>}
      <form noValidate onSubmit={event => {
        event.preventDefault(); const parsed = sectionFieldsSchema.safeParse(form);
        if (!parsed.success) { setError(parsed.error.issues.map(i => i.path.join(".") + ": " + i.message).join(" ")); return; }
        void mutate({ operation: "save", ...(active !== "new" ? { id: active } : {}), section: parsed.data }, "Section saved.");
      }}><fieldset disabled={busy} className="min-w-0 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">Section type<input list="section-type-options" value={form.type} readOnly={embedded && viewMode !== "additional"} onChange={e => { if (embedded && ["about", "stats", "testimonials", "comparison", "service-showcase", "service-features", "blog-preview", "faq", "footer"].includes(e.target.value)) { setError("Use the dedicated Home tab for this section type."); return; } change({ type: e.target.value }); }} className={input} /><datalist id="section-type-options">{["content", "hero", "services", "features", "testimonials", "faq", "cta", "gallery"].map(type => <option key={type} value={type} />)}</datalist></label>
          <label className="flex items-center gap-2 self-end pb-3 text-sm"><input type="checkbox" checked={form.visible} onChange={e => change({ visible: e.target.checked })} />Show section</label>
        </div>
        <label className="block text-sm">Section title<input maxLength={300} value={form.title} onChange={e => change({ title: e.target.value })} className={input} /></label>
        <label className="block text-sm">Section subtitle<input maxLength={1000} value={form.subtitle} onChange={e => change({ subtitle: e.target.value })} className={input} /></label>
        <label className="block text-sm">Section body<textarea aria-label="Section body" rows={6} maxLength={100000} value={form.body} onChange={e => change({ body: e.target.value })} className={input} /></label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">Section image path<input value={form.image} onChange={e => change({ image: e.target.value })} className={input} /></label>
          <label className="block text-sm">Upload section image<input type="file" accept="image/png,image/jpeg,image/webp" className={input} onChange={e => { void upload(e.target.files?.[0]); e.target.value = ""; }} /></label>
        </div>
        {!["stats", "testimonials", "blog-preview", "faq"].includes(form.type) && <div className="rounded-xl border border-border p-4">
          <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="text-sm font-semibold">Buttons</h3>
            <button type="button" disabled={form.buttons.length >= 10} className={secondary} onClick={() => change({ buttons: [...form.buttons, { label: "", href: "", variant: "primary" }] })}>Add button</button>
          </div>
          {form.buttons.map((button, index) => <div key={index} className="mt-3 grid items-end gap-3 sm:grid-cols-2">
            <label className="text-sm">Button text {index + 1}<input value={button.label} onChange={e => change({ buttons: form.buttons.map((b, i) => i === index ? { ...b, label: e.target.value } : b) })} className={input} /></label>
            <label className="text-sm">Button URL {index + 1}<input value={button.href} onChange={e => change({ buttons: form.buttons.map((b, i) => i === index ? { ...b, href: e.target.value } : b) })} className={input} /></label>
            <label className="text-sm">Button style {index + 1}<select value={button.variant} onChange={e => change({ buttons: form.buttons.map((b, i) => i === index ? { ...b, variant: e.target.value as "primary" | "secondary" | "link" } : b) })} className={input}><option value="primary">Primary</option><option value="secondary">Secondary</option><option value="link">Link</option></select></label>
            <button type="button" className={secondary} onClick={() => change({ buttons: form.buttons.filter((_, i) => i !== index) })}>Remove button {index + 1}</button>
          </div>)}
        </div>}
        {["blog-preview", "faq", "footer"].includes(form.type) ? <HomeEndFields form={form} change={change} onUploading={setBusy} /> : form.type === "service-features" ? <ServiceFeatureFields form={form} change={change} onUploading={setBusy} /> : form.type === "service-showcase" ? <ServiceShowcaseFields form={form} change={change} onUploading={setBusy} /> : form.type === "comparison" ? <ComparisonFields form={form} change={change} /> : ["stats", "testimonials"].includes(form.type) ? <StoryFields form={form} change={change} /> : form.type === "about" ? <div className="rounded-xl border border-border p-4 space-y-4">
          <h3 className="text-sm font-semibold">About Us details</h3>
          {([{ index: 0, field: "title", label: "Eyebrow label" }, { index: 0, field: "body", label: "Image description (alt text)" }, { index: 1, field: "title", label: "Journey heading" }, { index: 1, field: "body", label: "Journey text" }, { index: 2, field: "title", label: "Badge label" }, { index: 2, field: "subtitle", label: "Badge value" }] as const).map(({ index, field, label }) => <label key={label} className="block text-sm">{label}<textarea aria-label={label} rows={field === "body" && index === 1 ? 4 : 1} value={form.items[index]?.[field] ?? ""} className={input} onChange={e => {
            const items = [...form.items];
            while (items.length <= index) items.push({ title: "", subtitle: "", body: "", image: "", icon: "", link: "", buttons: [] });
            items[index] = { ...items[index], [field]: e.target.value }; change({ items });
          }} /></label>)}
        </div> : <div className="rounded-xl border border-border p-4">
          <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="text-sm font-semibold">Items and cards</h3>
            <button type="button" disabled={form.items.length >= 200} className={secondary} onClick={() => change({ items: [...form.items, { title: "", subtitle: "", body: "", image: "", icon: "", link: "", buttons: [] }] })}>Add item</button>
          </div>
          {form.items.map((item, index) => <details key={index} open className="mt-3 rounded-xl border border-border bg-background p-3">
            <summary className="cursor-pointer text-sm font-medium">{item.title || "Item " + (index + 1)}</summary>
            <div className="mt-3 space-y-3">
              {(["title", "subtitle", "body", "image", "icon", "link"] as const).map(key => <label key={key} className="block text-sm capitalize">Item {index + 1} {key}{key === "body" ?
                <textarea value={item[key]} onChange={e => change({ items: form.items.map((v, i) => i === index ? { ...v, [key]: e.target.value } : v) })} className={input} /> :
                <input value={item[key]} onChange={e => change({ items: form.items.map((v, i) => i === index ? { ...v, [key]: e.target.value } : v) })} className={input} />}</label>)}
              <button type="button" className={secondary} onClick={() => change({ items: form.items.filter((_, i) => i !== index) })}>Remove item {index + 1}</button>
            </div>
          </details>)}
        </div>}
        <button type="submit" className={primary}>{busy ? "Saving…" : "Save section"}</button>
        <p className="text-xs text-muted">This saves only the selected section. Other section drafts are kept in their tabs.</p>
      </fieldset></form>
    </section>}
    {!form && active !== "page" && active !== "order" && <div className="rounded-2xl border border-dashed border-border bg-surface p-8 text-center text-sm text-muted">No additional sections yet. Choose Add section to create one.</div>}
  </div>;
}