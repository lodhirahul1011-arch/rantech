"use client";

import { useState } from "react";
import { adminRequest } from "@/lib/admin/content-client";
import { settingsFieldsSchema, logoFileSchema, type SettingsData, type SettingsFields } from "@/lib/admin/content-schemas";
import { editorInput, editorPanel, editorPrimary, editorSecondary } from "./editor-styles";

export function SettingsEditor({ initial }: { initial: SettingsData }) {
  const [form, setForm] = useState(initial.settings);
  const [revision, setRevision] = useState(initial.revision);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [imageFailed, setImageFailed] = useState(false);
  function field<K extends keyof SettingsFields>(key: K, value: SettingsFields[K]) { setForm(previous => ({ ...previous, [key]: value })); }
  async function reload() {
    setBusy(true); setError(""); setMessage("");
    try {
      const data = await adminRequest<SettingsData>("/api/admin/settings");
      setForm(data.settings); setRevision(data.revision); setImageFailed(false); setMessage("Saved settings loaded.");
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to load settings."); }
    finally { setBusy(false); }
  }
  return <div>
    <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
      <div><p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary dark:text-accent">Company workspace</p>
        <h1 className="text-3xl font-bold tracking-tight">Site Settings</h1>
        <p className="mt-3 text-sm text-muted">Manage your company identity and how customers can reach you.</p>
      </div>
      <button type="button" disabled={busy} onClick={() => void reload()} className={editorSecondary}>Reload saved values</button>
    </div>
    <form onSubmit={async event => {
      event.preventDefault(); setError(""); setMessage("");
      const parsed = settingsFieldsSchema.safeParse(form);
      if (!parsed.success) { setError(parsed.error.issues.map(issue => issue.message).join(" ")); return; }
      setBusy(true);
      try {
        const result = await adminRequest<{ revision: number }>("/api/admin/settings", "PUT", { ...parsed.data, revision });
        setRevision(result.revision); setForm(parsed.data); setMessage("Site settings saved.");
      } catch (e) { setError(e instanceof Error ? e.message : "Unable to save settings."); }
      finally { setBusy(false); }
    }}>
      <fieldset disabled={busy} className="min-w-0">
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="min-w-0 space-y-6">
            <section className={editorPanel}>
              <h2 className="text-lg font-semibold">Company identity</h2>
              <div className="mt-5 space-y-4">
                <label className="block text-sm font-medium">Company name<input required maxLength={200} value={form.companyName} onChange={e => field("companyName", e.target.value)} className={editorInput} /></label>
                <label className="block text-sm font-medium">Tagline<input maxLength={500} value={form.tagline} onChange={e => field("tagline", e.target.value)} className={editorInput} /></label>
              </div>
            </section>
            <section className={editorPanel}>
              <h2 className="text-lg font-semibold">Contact details</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-medium">Contact email<input type="email" autoComplete="email" maxLength={254} value={form.email} onChange={e => field("email", e.target.value)} className={editorInput} /></label>
                <label className="block text-sm font-medium">Phone number<input type="tel" autoComplete="tel" maxLength={50} value={form.phone} onChange={e => field("phone", e.target.value)} className={editorInput} /></label>
                <label className="block text-sm font-medium sm:col-span-2">Address<textarea rows={3} maxLength={2000} value={form.address} onChange={e => field("address", e.target.value)} className={editorInput} /></label>
                <label className="block text-sm font-medium sm:col-span-2">WhatsApp number<input type="tel" maxLength={16} value={form.whatsapp} onChange={e => field("whatsapp", e.target.value)} aria-describedby="whatsapp-help" className={editorInput} />
                  <span id="whatsapp-help" className="mt-2 block text-xs font-normal text-muted">Include the country code, for example +919876543210.</span>
                </label>
              </div>
            </section>
            <section className={editorPanel}>
              <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-semibold">Social links</h2>
                <button type="button" disabled={form.socialLinks.length >= 30} onClick={() => field("socialLinks", [...form.socialLinks, { platform: "", url: "" }])} className={editorSecondary}>Add social link</button>
              </div>
              {!form.socialLinks.length && <p className="mt-4 text-sm text-muted">No social links added.</p>}
              <div className="mt-4 space-y-4">
                {form.socialLinks.map((link, index) => <div key={index} className="grid items-end gap-3 rounded-xl border border-border bg-background/50 p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto]">
                  <label className="block min-w-0 text-xs font-medium">Platform {index + 1}<input required maxLength={80} value={link.platform} onChange={e => field("socialLinks", form.socialLinks.map((item, i) => i === index ? { ...item, platform: e.target.value } : item))} className={editorInput} /></label>
                  <label className="block min-w-0 text-xs font-medium">URL {index + 1}<input type="url" required maxLength={2048} value={link.url} onChange={e => field("socialLinks", form.socialLinks.map((item, i) => i === index ? { ...item, url: e.target.value } : item))} className={editorInput} /></label>
                  <button type="button" aria-label={"Remove social link " + (index + 1)} onClick={() => field("socialLinks", form.socialLinks.filter((_, i) => i !== index))} className={editorSecondary}>Remove</button>
                </div>)}
              </div>
            </section>
          </div>
          <section className={editorPanel + " h-fit"}>
            <h2 className="text-lg font-semibold">Company logo</h2>
            <div className="my-5 flex min-h-40 items-center justify-center rounded-xl border border-dashed border-border bg-background p-4">
              {form.logo && !imageFailed ?
                // Same-origin MongoDB media route; no third-party image service.
                // eslint-disable-next-line @next/next/no-img-element
                <img alt="Company logo preview" src={form.logo.startsWith("/") && !form.logo.startsWith("//") ? form.logo : ""} onError={() => setImageFailed(true)} className="max-h-36 max-w-full object-contain" />
                : <p className="text-center text-sm text-muted">{form.logo ? "Logo preview unavailable" : "No logo uploaded"}</p>}
            </div>
            <label className="block text-sm font-medium">Upload logo<input type="file" accept="image/png,image/jpeg,image/webp" className="mt-3 block w-full text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-primary/10 file:px-3 file:py-2 file:text-primary dark:file:text-accent" onChange={async event => {
              const file = event.target.files?.[0]; event.target.value = "";
              if (!file) return;
              setError(""); setMessage("");
              const parsed = logoFileSchema.safeParse(file);
              if (!parsed.success) { setError(parsed.error.issues[0].message); return; }
              setBusy(true);
              try {
                const body = new FormData(); body.set("file", file);
                const result = await adminRequest<{ url: string }>("/api/admin/media/logo", "POST", body);
                field("logo", result.url); setImageFailed(false); setMessage("Logo uploaded. Save settings to apply it.");
              } catch (e) { setError(e instanceof Error ? e.message : "Upload failed."); }
              finally { setBusy(false); }
            }} /></label>
            <p className="mt-3 text-xs leading-relaxed text-muted">PNG, JPEG or WebP. Maximum 2 MB and 4096 × 4096 pixels. Images are optimized for the website.</p>
            {form.logo && <button type="button" onClick={() => { field("logo", ""); setImageFailed(false); }} className={editorSecondary + " mt-4"}>Remove logo</button>}
          </section>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button type="submit" className={editorPrimary}>{busy ? "Saving…" : "Save settings"}</button>
          <p className="text-xs text-muted">Changes are recorded in the audit log.</p>
        </div>
      </fieldset>
    </form>
    {error && <p role="alert" className="mt-4 rounded-xl border border-red-400/30 bg-red-500/5 p-4 text-sm text-red-700 dark:text-red-300">{error}</p>}
    {message && <p role="status" className="mt-4 rounded-xl border border-border bg-surface p-4 text-sm">{message}</p>}
  </div>;
}