"use client";

import { useState } from "react";
import { adminRequest } from "@/lib/admin/content-client";
import { serviceFieldsSchema, type ServiceFields, type ServiceList } from "@/lib/admin/content-schemas";
import { AdminIcon } from "./admin-icon";
import { editorInput, editorPanel, editorPrimary, editorSecondary } from "./editor-styles";

const blank: ServiceFields = { name: "", description: "", icon: "" };
export function ServicesEditor({ initial }: { initial: ServiceList }) {
  const [data, setData] = useState(initial);
  const [form, setForm] = useState<ServiceFields>(blank);
  const [editing, setEditing] = useState<string | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  async function perform(path: string, method: string, body: unknown, success: string) {
    setBusy(true); setError(""); setMessage("");
    try {
      await adminRequest(path, method, body);
      setData(await adminRequest<ServiceList>("/api/admin/services"));
      setShowEditor(false); setEditing(null); setDeleting(null);
      setMessage(success);
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to save services."); }
    finally { setBusy(false); }
  }
  function reorder(from: number, to: number) {
    if (busy || from === to || to < 0 || to >= data.services.length) return;
    const ids = data.services.map(service => service.id);
    ids.splice(to, 0, ids.splice(from, 1)[0]);
    void perform("/api/admin/services/reorder", "POST", { ids, revision: data.revision }, "Service order saved.");
  }
  return <div>
    <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
      <div><p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary dark:text-accent">Company workspace</p>
        <h1 className="text-3xl font-bold tracking-tight">Services</h1>
        <p className="mt-3 text-sm text-muted">Manage your services and the order customers see them.</p></div>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={busy} className={editorSecondary} onClick={async () => {
          setBusy(true); setError(""); setMessage("");
          try { setData(await adminRequest<ServiceList>("/api/admin/services")); setShowEditor(false); setEditing(null); setDeleting(null); setMessage("Saved services loaded."); }
          catch (e) { setError(e instanceof Error ? e.message : "Unable to load services."); }
          finally { setBusy(false); }
        }}>Reload saved values</button>
        <button type="button" disabled={busy} onClick={() => { setForm({ ...blank }); setEditing(null); setShowEditor(true); setDeleting(null); setError(""); setMessage(""); }} className={editorPrimary}>Add service</button>
      </div>
    </div>
    {error && <p role="alert" className="mb-5 rounded-xl border border-red-400/30 bg-red-500/5 p-4 text-sm text-red-700 dark:text-red-300">{error}</p>}
    {message && <p role="status" className="mb-5 rounded-xl border border-border bg-surface p-4 text-sm">{message}</p>}
    {showEditor && <section aria-labelledby="service-editor-title" className={editorPanel + " mb-6"}>
      <h2 id="service-editor-title" className="text-lg font-semibold">{editing ? "Edit service" : "New service"}</h2>
      <form className="mt-5" onSubmit={event => {
        event.preventDefault();
        const parsed = serviceFieldsSchema.safeParse(form);
        if (!parsed.success) { setError(parsed.error.issues.map(issue => issue.message).join(" ")); return; }
        void perform(editing ? "/api/admin/services/" + editing : "/api/admin/services", editing ? "PUT" : "POST", { ...parsed.data, revision: data.revision }, editing ? "Service saved." : "Service added.");
      }}>
        <fieldset disabled={busy} className="min-w-0 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block min-w-0 text-sm font-medium">Service name<input autoFocus required maxLength={200} value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} className={editorInput} /></label>
            <label className="block min-w-0 text-sm font-medium">Icon identifier<input maxLength={100} placeholder="e.g. code" value={form.icon} onChange={event => setForm({ ...form, icon: event.target.value })} aria-describedby="service-icon-help" className={editorInput} /></label>
          </div>
          <p id="service-icon-help" className="text-xs text-muted">Use a lowercase icon name, such as code, search, globe or users.</p>
          <label className="block text-sm font-medium">Description<textarea rows={4} maxLength={20000} value={form.description} onChange={event => setForm({ ...form, description: event.target.value })} className={editorInput} /></label>
          <div className="flex gap-3"><button type="submit" className={editorPrimary}>{busy ? "Saving…" : editing ? "Save service" : "Create service"}</button>
            <button type="button" onClick={() => { setShowEditor(false); setEditing(null); setError(""); }} className={editorSecondary}>Cancel</button></div>
        </fieldset>
      </form>
    </section>}
    <section aria-labelledby="service-list-title" className={editorPanel}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <h2 id="service-list-title" className="text-lg font-semibold">All services <span className="ml-1 text-sm font-normal text-muted">({data.services.length})</span></h2>
        <p className="text-xs text-muted">Drag to reorder, or use the up/down buttons.</p>
      </div>
      {!data.services.length ? <div className="rounded-xl border border-dashed border-border px-4 py-10 text-center">
        <span className="mx-auto mb-3 flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary dark:text-accent"><AdminIcon name="services" /></span>
        <h3 className="font-semibold">No services yet</h3><p className="mt-2 text-sm text-muted">Add your first service to get started.</p>
      </div> : <ol className="space-y-3">
        {data.services.map((service, index) => <li key={service.id} data-service-id={service.id}
          onDragOver={event => { if (dragging && !busy) event.preventDefault(); }}
          onDrop={event => { event.preventDefault(); if (dragging && !busy) reorder(data.services.findIndex(item => item.id === dragging), index); setDragging(null); }}
          className={"rounded-xl border bg-background p-4 " + (dragging === service.id ? "border-accent opacity-60" : "border-border")}>
          <div className="flex items-start gap-3">
            <button type="button" disabled={busy} draggable={!busy} aria-label={"Drag " + service.name + " to reorder"}
              onDragStart={event => { event.dataTransfer.effectAllowed = "move"; event.dataTransfer.setData("text/plain", service.id); setDragging(service.id); }}
              onDragEnd={() => setDragging(null)} className="mt-1 cursor-grab rounded-lg border border-border px-2 py-1 text-muted active:cursor-grabbing">⠿</button>
            <div className="min-w-0 flex-1">
              <h3 className="break-words font-semibold">{service.name}</h3>
              {service.description && <p className="mt-1 line-clamp-3 whitespace-pre-wrap break-words text-sm text-muted">{service.description}</p>}
              {service.icon && <p className="mt-2 text-xs text-muted">Icon: {service.icon}</p>}
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button type="button" disabled={busy || index === 0} aria-label={"Move " + service.name + " up"} onClick={() => reorder(index, index - 1)} className={editorSecondary}>↑</button>
                <button type="button" disabled={busy || index === data.services.length - 1} aria-label={"Move " + service.name + " down"} onClick={() => reorder(index, index + 1)} className={editorSecondary}>↓</button>
                <button type="button" disabled={busy} aria-label={"Edit " + service.name} onClick={() => { setEditing(service.id); setForm({ name: service.name, description: service.description, icon: service.icon }); setShowEditor(true); setDeleting(null); setError(""); setMessage(""); window.scrollTo({ top: 0, behavior: "smooth" }); }} className={editorSecondary}>Edit</button>
                <button type="button" disabled={busy} aria-label={"Delete " + service.name} onClick={() => { setDeleting(service.id); setError(""); setMessage(""); }} className={editorSecondary + " text-red-700 dark:text-red-300"}>Delete</button>
              </div>
              {deleting === service.id && <div role="group" aria-label={"Confirm deletion of " + service.name} className="mt-4 rounded-xl border border-red-400/30 p-4">
                <p className="text-sm">Delete this service? This cannot be undone.</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" disabled={busy} className={editorPrimary} onClick={() => void perform("/api/admin/services/" + service.id, "DELETE", { revision: data.revision }, "Service deleted.")}>Confirm delete</button>
                  <button type="button" disabled={busy} className={editorSecondary} onClick={() => setDeleting(null)}>Keep service</button>
                </div>
              </div>}
            </div>
            <span className="text-xs tabular-nums text-muted">{index + 1}</span>
          </div>
        </li>)}
      </ol>}
    </section>
  </div>;
}