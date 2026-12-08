"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { adminNavigation } from "@/lib/admin/navigation";
import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { LogoutButton } from "./logout-button";
import { AdminIcon } from "./admin-icon";

type ShellUser = { username: string; email: string; role: "admin" | "super-admin" };
export function AdminShell({ user, children }: { user: ShellUser; children: ReactNode }) {
  const pathname = usePathname();
  const drawer = useRef<HTMLDialogElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  function closeMenu() { drawer.current?.close(); }
  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const onResize = () => { if (media.matches) drawer.current?.close(); };
    media.addEventListener("change", onResize);
    return () => media.removeEventListener("change", onResize);
  }, []);
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [open]);
  const active = adminNavigation.find(item => item.href === pathname || (item.href !== "/admin" && pathname.startsWith(item.href + "/")));
  function navigation() {
    return <nav aria-label="Admin navigation" className="space-y-1 px-4 py-4">
      {adminNavigation.map(item => {
        const selected = active?.href === item.href;
        return <Link key={item.href} href={item.href} prefetch={false} aria-current={selected ? "page" : undefined} onClick={closeMenu}
          className={"flex items-center gap-3 rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors " +
            (selected ? "border-sky-400/35 bg-blue-500/20 text-white shadow-[inset_3px_0_0_#2fb4f5]" : "border-transparent text-[#c9d6f0] hover:bg-white/5 hover:text-white")}>
          <span className={selected ? "text-[#2fb4f5]" : "text-[#8fa9cf]"}><AdminIcon name={item.icon} /></span>
          {item.label}
        </Link>;
      })}
    </nav>;
  }
  function sidebarContent(mobile = false) {
    return <>
      <div className="border-b border-white/10 px-6 pb-5 pt-7">
        <div className="flex items-center gap-2">
          <Link href="/admin" onClick={closeMenu} aria-label="RanRek admin home" className="block flex-1 text-white"><BrandLogo /></Link>
          {mobile && <button type="button" autoFocus aria-label="Close navigation" onClick={closeMenu} className="rounded-lg p-2 text-[#c9d6f0] hover:bg-white/10">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 6 12 12 M18 6 6 18" /></svg>
          </button>}
        </div>
        <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8fa9cf]">Company workspace</p>
      </div>
      <div className="flex-1 overflow-y-auto">{navigation()}</div>
      <div className="mx-5 mb-5 mt-2 rounded-xl border border-sky-400/15 bg-white/[0.03] px-4 py-3">
        <p className="text-xs font-semibold text-white">{user.role === "super-admin" ? "Super-admin" : "Administrator"}</p>
        <p className="mt-1 text-xs text-[#8fa9cf]">RanRek Technologies</p>
      </div>
    </>;
  }
  return <div className="min-h-dvh bg-background text-foreground">
    <a href="#admin-content" className="sr-only z-50 rounded-lg bg-primary p-3 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
    <aside aria-label="Admin sidebar" className="fixed inset-y-0 left-0 z-30 hidden w-72 flex-col border-r border-sky-400/15 bg-[#0b1a3a] lg:flex">
      {sidebarContent()}
    </aside>
    <dialog ref={drawer} id="admin-mobile-navigation" aria-label="Admin menu" onClose={() => { setOpen(false); menuButton.current?.focus(); }}
      onClick={event => { if (event.target === event.currentTarget) closeMenu(); }}
      onKeyDown={event => {
        if (event.key !== "Tab") return;
        const items = event.currentTarget.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
        const first = items[0], last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault(); last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault(); first?.focus();
        }
      }}
      className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-[min(20rem,90vw)] max-w-none border-0 bg-transparent p-0 text-white backdrop:bg-[#030b1c]/65 backdrop:backdrop-blur-sm">
      <div className="flex h-full flex-col bg-[#0b1a3a]">{sidebarContent(true)}</div>
    </dialog>
    <div className="min-w-0 lg:pl-72">
      <header className="border-b border-border bg-surface/80 px-4 py-4 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-4">
          <div className="flex min-w-0 items-center gap-3">
            <button ref={menuButton} type="button" aria-label="Open navigation" aria-controls="admin-mobile-navigation" aria-expanded={open}
              onClick={() => { drawer.current?.showModal(); setOpen(true); }}
              className="rounded-xl border border-border p-2.5 text-foreground lg:hidden">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 6h16 M4 12h16 M4 18h16" /></svg>
            </button>
            <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold uppercase text-primary dark:text-accent">{user.username.slice(0, 2)}</span>
            <div className="min-w-0">
              <p className="max-w-56 truncate text-sm font-semibold" title={user.username}>{user.username}</p>
              <p className="mt-0.5 text-xs text-muted">Admin workspace</p>
            </div>
          </div>
          <div className="flex max-w-full flex-wrap items-center gap-2 sm:gap-3"><ThemeToggle /><LogoutButton /></div>
        </div>
      </header>
      <main id="admin-content" tabIndex={-1} className="mx-auto max-w-7xl px-4 py-8 outline-none sm:px-8 sm:py-10">{children}</main>
    </div>
  </div>;
}