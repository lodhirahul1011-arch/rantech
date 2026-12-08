"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PageSectionEditor } from "./page-section-editor";
import type { PageWorkspace } from "@/lib/admin/page-schemas";
import { EditorTabs } from "./editor-tabs";
import Link from "next/link";
import { adminRequest } from "@/lib/admin/content-client";
import { homeSaveSchema, type HomeEditorData } from "@/lib/home/schemas";
import { editorInput as input, editorPanel as panel, editorPrimary as primary, editorSecondary as secondary } from "./editor-styles";

const homeTabs = [
  { id: "order", label: "Section order" }, { id: "hero", label: "Hero" }, { id: "visuals", label: "Service visuals" },
  { id: "ticker", label: "Offer ticker" }, { id: "navbar", label: "Navbar" },
  { id: "branding", label: "Brand & logo" }, { id: "seo", label: "SEO & publishing" },
  { id: "about", label: "About Us" }, { id: "service-showcase", label: "Services showcase" }, { id: "service-features", label: "Service features" }, { id: "testimonials", label: "Testimonials" }, { id: "stats", label: "Stats" }, { id: "comparison", label: "Why RanRek" }, { id: "blog-preview", label: "Blogs" }, { id: "faq", label: "FAQs" }, { id: "footer", label: "Footer" }, { id: "additional", label: "More sections" },
];
export function HomeEditor({ initial, additional, pageConfigured = true }: { initial: HomeEditorData; additional?: PageWorkspace | null; pageConfigured?: boolean }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("hero");
  const extraTab = ["order", "additional", "about", "testimonials", "stats", "comparison", "service-showcase", "service-features", "blog-preview", "faq", "footer"].includes(activeTab);
  const extraMode = activeTab === "order" || activeTab === "about" || activeTab === "testimonials" || activeTab === "stats" || activeTab === "comparison" || activeTab === "service-showcase" || activeTab === "service-features" || activeTab === "blog-preview" || activeTab === "faq" || activeTab === "footer" ? activeTab : "additional";
  const [dirty, setDirty] = useState(false);
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  const [data, setData] = useState(initial);
  const [previews, setPreviews] = useState(initial.hero.items.map(i => JSON.stringify(i.preview, null, 2)));
  const [busy, setBusy] = useState(false), [error, setError] = useState(""), [message, setMessage] = useState("");
  function hero<K extends keyof HomeEditorData["hero"]>(key: K, value: HomeEditorData["hero"][K]) { setData(d => ({ ...d, hero: { ...d.hero, [key]: value } })); }
  function item(index: number, fields: Partial<HomeEditorData["hero"]["items"][number]>) { setData(d => ({ ...d, hero: { ...d.hero, items: d.hero.items.map((v, i) => i === index ? { ...v, ...fields } : v) } })); }
  async function upload(index: number, file?: File) {
    if (!file) return;
    if (file.size > 2097152) { setError("Images must be 2 MB or smaller."); return; }
    setBusy(true); setError(""); setMessage("");
    try {
      const form = new FormData(); form.set("file", file);
      const result = await adminRequest<{ url: string }>("/api/admin/media/image", "POST", form);
      if (index < 0) setData(d => ({ ...d, branding: { ...d.branding, logo: result.url } })); else item(index, { image: result.url });
      setMessage("Image uploaded. Save home content to publish it.");
    } catch (e) { setError(e instanceof Error ? e.message : "Upload failed."); }
    finally { setBusy(false); }
  }
  return <div>
    <div className="mb-7 flex flex-wrap items-start justify-between gap-4"><div>
      <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary dark:text-accent">Home page</p>
      <h1 className="text-3xl font-bold">Sections</h1><p className="mt-3 text-sm text-muted">Choose a section tab below. Your edits stay in place while switching tabs.</p>
    </div><Link href="/" target="_blank" className={secondary}>Preview website ↗</Link></div>
    <EditorTabs tabs={homeTabs} active={activeTab} onChange={setActiveTab} disabled={busy} label="Home section tabs" prefix="home" />
    <form noValidate hidden={extraTab} data-editor-dirty={dirty || busy ? "true" : undefined} onChangeCapture={() => setDirty(true)} onSubmit={async event => {
      event.preventDefault(); setError(""); setMessage("");
      try {
        const parsedPreviews = previews.map((preview, index) => {
          try { return JSON.parse(preview); }
          catch { setActiveTab("visuals"); throw new Error("Dashboard preview " + (index + 1) + " must contain valid JSON."); }
        });
        const payload = { ...data, hero: { ...data.hero, items: data.hero.items.map((v, i) => ({ ...v, preview: parsedPreviews[i] })) } };
        const parsed = homeSaveSchema.safeParse(payload);
        if (!parsed.success) {
          const path = parsed.error.issues[0]?.path;
          setActiveTab(path?.[0] === "hero" ? path[1] === "items" ? "visuals" : "hero" : path?.[0] === "branding" ? "branding" : path?.[0] === "navigation" ? "navbar" : ["ticker", "offers"].includes(String(path?.[0])) ? "ticker" : "seo");
          setError(parsed.error.issues.map(i => i.path.join(".") + ": " + i.message).join(" ")); return;
        }
        setBusy(true);
        const saved = await adminRequest<HomeEditorData>("/api/admin/home", "PUT", parsed.data);
        setData(saved); setPreviews(saved.hero.items.map(i => JSON.stringify(i.preview, null, 2))); setMessage("Home content saved."); setDirty(false); if (!pageConfigured) router.refresh();
      } catch (e) { setError(e instanceof Error ? e.message : "Unable to save. Check the dashboard JSON."); }
      finally { setBusy(false); }
    }}>
      <fieldset disabled={busy} className="min-w-0">
        <div role="tabpanel" id="home-panel-branding" aria-labelledby="home-tab-branding" hidden={activeTab !== "branding"}>
        <section className={panel}>
          
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="text-sm">Original logo path<input value={data.branding.logo} onChange={e => setData({ ...data, branding: { ...data.branding, logo: e.target.value } })} className={input} /><span className="mt-1 block text-xs text-muted">Place your original file at public/logo.png, or upload it below.</span></label>
            <label className="text-sm">Favicon path<input value={data.branding.favicon} onChange={e => setData({ ...data, branding: { ...data.branding, favicon: e.target.value } })} className={input} /><span className="mt-1 block text-xs text-muted">Place your favicon at public/favicon.ico.</span></label>
            <label className="text-sm">Upload original logo<input type="file" accept="image/png,image/jpeg,image/webp" className={input} onChange={e => { void upload(-1, e.target.files?.[0]); e.target.value = ""; }} /></label>
            <label className="text-sm">Tagline<input maxLength={500} value={data.branding.tagline} onChange={e => setData({ ...data, branding: { ...data.branding, tagline: e.target.value } })} className={input} /></label>
          </div>
        </section>
        </div>
        <div role="tabpanel" id="home-panel-ticker" aria-labelledby="home-tab-ticker" hidden={activeTab !== "ticker"}>
        <section className={panel} id="offer-ticker">
          <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-semibold">Offer ticker</h2><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={data.ticker.visible} onChange={e => setData({ ...data, ticker: { ...data.ticker, visible: e.target.checked } })} />Show ticker</label></div>
          <p className="mt-2 text-xs text-muted">Only active offers within their dates appear. No active offers means no ticker.</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <label className="text-sm">Ticker introduction<input value={data.ticker.title} onChange={e => setData({ ...data, ticker: { ...data.ticker, title: e.target.value } })} className={input} /></label>
            <label className="text-sm">Ticker link text<input value={data.ticker.button.label} onChange={e => setData({ ...data, ticker: { ...data.ticker, button: { ...data.ticker.button, label: e.target.value } } })} className={input} /></label>
            <label className="text-sm">Ticker link URL<input value={data.ticker.button.href} onChange={e => setData({ ...data, ticker: { ...data.ticker, button: { ...data.ticker.button, href: e.target.value } } })} className={input} /></label>
          </div>
          {data.offers.map((offer, index) => <div key={offer.id ?? index} className="mt-4 rounded-xl border border-border bg-background p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm">Offer title {index + 1}<input required value={offer.title} onChange={e => setData({ ...data, offers: data.offers.map((v, i) => i === index ? { ...v, title: e.target.value } : v) })} className={input} /></label>
              <label className="text-sm">Discount percentage {index + 1}<input type="number" min={0} max={100} step="0.1" value={offer.discountPercent} onChange={e => setData({ ...data, offers: data.offers.map((v, i) => i === index ? { ...v, discountPercent: Number(e.target.value) } : v) })} className={input} /></label>
              <label className="text-sm sm:col-span-2">Offer banner text {index + 1}<input value={offer.bannerText} onChange={e => setData({ ...data, offers: data.offers.map((v, i) => i === index ? { ...v, bannerText: e.target.value } : v) })} className={input} /></label>
              <label className="text-sm">Start date {index + 1} (UTC)<input type="datetime-local" value={offer.startDate?.slice(0, 16) ?? ""} onChange={e => setData({ ...data, offers: data.offers.map((v, i) => i === index ? { ...v, startDate: e.target.value ? new Date(e.target.value + "Z").toISOString() : null } : v) })} className={input} /></label>
              <label className="text-sm">End date {index + 1} (UTC)<input type="datetime-local" value={offer.endDate?.slice(0, 16) ?? ""} onChange={e => setData({ ...data, offers: data.offers.map((v, i) => i === index ? { ...v, endDate: e.target.value ? new Date(e.target.value + "Z").toISOString() : null } : v) })} className={input} /></label>
            </div><label className="mt-4 flex items-center gap-2 text-sm"><input type="checkbox" checked={offer.active} onChange={e => setData({ ...data, offers: data.offers.map((v, i) => i === index ? { ...v, active: e.target.checked } : v) })} />Active offer {index + 1}</label>
          </div>)}
          <button type="button" disabled={data.offers.length >= 30} className={secondary + " mt-4"} onClick={() => setData({ ...data, offers: [...data.offers, { title: "", description: "", discountPercent: 0, active: false, bannerText: "", startDate: null, endDate: null }] })}>Add offer</button>
        </section>
        </div>
        <div role="tabpanel" id="home-panel-navbar" aria-labelledby="home-tab-navbar" hidden={activeTab !== "navbar"}>
        <section className={panel}><div className="flex items-center justify-between gap-3"><h2 className="text-lg font-semibold">Navbar</h2><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={data.navigation.visible} onChange={e => setData({ ...data, navigation: { ...data.navigation, visible: e.target.checked } })} />Show navigation links</label></div>
          <div className="mt-4 space-y-3">{data.navigation.items.map((nav, index) => <div key={index} className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm">Navigation label {index + 1}<input required value={nav.title} onChange={e => setData({ ...data, navigation: { ...data.navigation, items: data.navigation.items.map((v, i) => i === index ? { ...v, title: e.target.value } : v) } })} className={input} /></label>
            <label className="text-sm">Navigation URL {index + 1}<input required value={nav.link} onChange={e => setData({ ...data, navigation: { ...data.navigation, items: data.navigation.items.map((v, i) => i === index ? { ...v, link: e.target.value } : v) } })} className={input} /></label>
          </div>)}</div>
        </section>
        </div>
        <div role="tabpanel" id="home-panel-hero" aria-labelledby="home-tab-hero" hidden={activeTab !== "hero"}>
        <section className={panel}><h2 className="text-lg font-semibold">Hero content</h2>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={data.hero.visible} onChange={e => hero("visible", e.target.checked)} />Show hero</label><div className="mt-4 space-y-4">
          <label className="block text-sm">Main headline<input required maxLength={300} value={data.hero.title} onChange={e => hero("title", e.target.value)} className={input} /></label>
          <label className="block text-sm">Accent headline<input maxLength={1000} value={data.hero.subtitle} onChange={e => hero("subtitle", e.target.value)} className={input} /></label>
          <label className="block text-sm">Hero description<textarea rows={3} maxLength={4000} value={data.hero.body} onChange={e => hero("body", e.target.value)} className={input} /></label>
          <label className="block text-sm">Highlights (one per line, up to four)<textarea rows={3} value={data.hero.highlights.join("\n")} onChange={e => hero("highlights", e.target.value.split("\n"))} className={input} /></label>
          {data.hero.buttons.map((button, index) => <div key={index} className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm">{index === 0 ? "Primary" : "Secondary"} button text<input required value={button.label} onChange={e => hero("buttons", data.hero.buttons.map((b, i) => i === index ? { ...b, label: e.target.value } : b))} className={input} /></label>
            <label className="text-sm">{index === 0 ? "Primary" : "Secondary"} button URL<input required value={button.href} onChange={e => hero("buttons", data.hero.buttons.map((b, i) => i === index ? { ...b, href: e.target.value } : b))} className={input} /></label>
          </div>)}
        </div></section>
        </div>
        <div role="tabpanel" id="home-panel-visuals" aria-labelledby="home-tab-visuals" hidden={activeTab !== "visuals"}>
        <section className={panel}><h2 className="text-lg font-semibold">Rotating service visuals</h2><p className="mt-2 text-xs text-muted">Upload your dashboard or service screenshots. Leave the image blank to use the editable dashboard preview.</p>
          {data.hero.items.map((slide, index) => <details key={index} open={index === 0} className="mt-4 rounded-xl border border-border bg-background p-4">
            <summary className="cursor-pointer text-sm font-semibold">{index + 1}. {slide.title}</summary>
            <div className="mt-4 space-y-4">
              <label className="block text-sm">Service title {index + 1}<input required value={slide.title} onChange={e => item(index, { title: e.target.value })} className={input} /></label>
              <label className="block text-sm">Service subtitle {index + 1}<input value={slide.subtitle} onChange={e => item(index, { subtitle: e.target.value })} className={input} /></label>
              <label className="block text-sm">Service description {index + 1}<textarea rows={3} value={slide.body} onChange={e => item(index, { body: e.target.value })} className={input} /></label>
              <label className="block text-sm">Service image path {index + 1}<input value={slide.image} onChange={e => item(index, { image: e.target.value })} className={input} /></label>
              <label className="block text-sm">Upload service image {index + 1}<input type="file" accept="image/png,image/jpeg,image/webp" className={input} onChange={e => { void upload(index, e.target.files?.[0]); e.target.value = ""; }} /></label>
              <details><summary className="cursor-pointer text-xs text-muted">Edit dashboard labels, values and assistant copy</summary>
                <label className="mt-3 block text-sm">Dashboard preview data {index + 1}<textarea spellCheck={false} rows={16} value={previews[index]} onChange={e => setPreviews(previews.map((v, i) => i === index ? e.target.value : v))} className={input + " font-mono text-xs"} /></label>
              </details>
            </div>
          </details>)}
        </section>
        </div>
        <div role="tabpanel" id="home-panel-seo" aria-labelledby="home-tab-seo" hidden={activeTab !== "seo"}>
        <section className={panel}><h2 className="text-lg font-semibold">Search appearance</h2>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={data.published} onChange={e => setData({ ...data, published: e.target.checked })} />Publish home page</label>
          <label className="mt-4 block text-sm">SEO title<input maxLength={200} value={data.seoTitle} onChange={e => setData({ ...data, seoTitle: e.target.value })} className={input} /></label>
          <label className="mt-4 block text-sm">SEO description<textarea maxLength={500} value={data.seoDescription} onChange={e => setData({ ...data, seoDescription: e.target.value })} className={input} /></label>
        </section>
        </div>
        <p className="mb-3 mt-5 text-xs text-muted">Save applies changes across all Home tabs. Other pages are saved separately.</p>
        <button type="submit" className={primary}>{busy ? "Saving…" : "Save home content"}</button>
      </fieldset>
    </form>
    <div hidden={!extraTab} role="tabpanel" id={"home-panel-" + extraMode} aria-labelledby={"home-tab-" + extraMode}>
      {additional ? <PageSectionEditor initial={additional} embedded viewMode={extraMode} /> : <p className={panel}>Save Home content first, then add sections here.</p>}
    </div>
    {error && !extraTab && <p role="alert" className="mt-4 rounded-xl border border-red-400/40 bg-red-500/5 p-4 text-sm text-red-700 dark:text-red-300">{error}</p>}
    {message && !extraTab && <p role="status" className="mt-4 rounded-xl border border-border bg-surface p-4 text-sm">{message}</p>}
  </div>;
}