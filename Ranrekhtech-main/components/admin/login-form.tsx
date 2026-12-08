"use client";

import { useState } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { loginSchema, codeSchema } from "@/lib/auth/schemas";

type Stage = "login" | "choose" | "totp" | "email";
type Result = { step?: Stage; setup?: boolean; qr?: string; secret?: string; error?: string; redirect?: string };
const field = "w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground outline-none focus:border-accent";
const primary = "w-full rounded-xl bg-primary px-4 py-3 font-semibold text-white transition hover:brightness-110 disabled:opacity-50";
export function LoginForm() {
  const [stage, setStage] = useState<Stage>("login");
  const [setup, setSetup] = useState(false);
  const [qr, setQr] = useState("");
  const [secret, setSecret] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function request(action: string, body: unknown): Promise<Result> {
    const csrfResponse = await fetch("/api/admin/auth/csrf", { cache: "no-store" });
    const { csrf } = await csrfResponse.json();
    const response = await fetch("/api/admin/auth/" + action, {
      method: "POST", headers: { "Content-Type": "application/json", "x-csrf-token": csrf },
      body: JSON.stringify(body),
    });
    const data: Result = await response.json();
    if (!response.ok) throw new Error(data.error || "Unable to sign in.");
    return data;
  }
  async function run(action: string, body: unknown) {
    setBusy(true); setError("");
    try {
      let data = await request(action, body);
      if (action === "login" && (data.step === "email" || data.step === "totp")) {
        data = await request("method", { method: data.step });
      }
      if (data.redirect) { window.location.assign(data.redirect); return; }
      if (data.step) setStage(data.step);
      setSetup(!!data.setup);
      setQr(data.qr || ""); setSecret(data.secret || "");
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to sign in."); }
    finally { setBusy(false); }
  }
  const title = stage === "login" ? "Welcome back" : stage === "choose" ? "Secure your account" : stage === "email" ? "Check your email" : setup ? "Set up your authenticator" : "Verify your identity";
  return (
    <main className="flex min-h-dvh items-center justify-center bg-[radial-gradient(ellipse_at_top,#1565e026,transparent_65%)] px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <BrandLogo />
          
          <span className="mt-5 inline-block rounded-full border border-border px-3 py-1 text-xs text-muted">Admin access</span>
        </div>
        <section className="rounded-3xl border border-border bg-surface p-6 shadow-xl shadow-brand-blue/5 sm:p-8">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-primary dark:text-accent">Step {stage === "login" ? "1" : "2"} of 2</p>
          <h1 className="text-2xl font-bold">{title}</h1>
          <p className="mb-6 mt-2 text-sm leading-relaxed text-muted">
            {stage === "login" ? "Sign in with your username or email and password." :
            stage === "choose" ? "Choose how you want to verify future sign-ins." :
            stage === "email" ? "Enter the 6-digit code sent to your registered email. The code expires in 5 minutes." :
            setup ? "Scan this QR code with Google Authenticator or another compatible app, then enter its code." :
            "Enter the 6-digit code from your authenticator app."}
          </p>
          {stage === "login" && <form onSubmit={e => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            const parsed = loginSchema.safeParse({ identifier: data.get("identifier"), password: data.get("password") });
            if (!parsed.success) { setError("Enter your username/email and password."); return; }
            void run("login", parsed.data);
          }} className="space-y-4">
            <label className="block text-sm font-medium">Username or email<input name="identifier" autoComplete="username" required maxLength={254} className={field + " mt-2"} /></label>
            <label className="block text-sm font-medium">Password<input name="password" type="password" autoComplete="current-password" required maxLength={128} className={field + " mt-2"} /></label>
            <button className={primary} disabled={busy}>{busy ? "Checking…" : "Continue"}</button>
          </form>}
          {stage === "choose" && <div className="space-y-3">
            <button className={primary} disabled={busy} onClick={() => void run("method", { method: "totp" })}>Use authenticator app</button>
            <button className={field + " text-sm font-semibold"} disabled={busy} onClick={() => void run("method", { method: "email" })}>Send OTP by email</button>
            <p className="text-xs leading-relaxed text-muted">Authenticator codes work offline. Email codes require access to your registered inbox.</p>
          </div>}
          {stage === "totp" && qr && <div className="mb-6 text-center">
            {/* QR is generated on our server, never sent to a third-party image service. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qr} alt="Scan to set up RanRek authenticator" width={220} height={220} className="mx-auto rounded-xl bg-white p-2" />
            <details className="mt-3 text-xs text-muted"><summary className="cursor-pointer">Can’t scan? Enter a setup key</summary><code className="mt-2 block break-all select-all">{secret}</code></details>
          </div>}
          {(stage === "totp" || stage === "email") && <form className="space-y-4" onSubmit={e => {
            e.preventDefault();
            const parsed = codeSchema.safeParse({ code: new FormData(e.currentTarget).get("code") });
            if (!parsed.success) { setError("Enter a 6-digit code."); return; }
            void run("verify", parsed.data);
          }}>
            <label className="block text-sm font-medium">Verification code<input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required className={field + " mt-2 text-center text-2xl tracking-[0.35em]"} /></label>
            <button className={primary} disabled={busy}>{busy ? "Verifying…" : setup ? "Verify and finish setup" : "Verify and sign in"}</button>
            {stage === "email" && <button type="button" disabled={busy} onClick={() => void run("method", { method: "email" })} className="w-full text-sm text-primary dark:text-accent">Resend code (after 60 seconds)</button>}
          </form>}
          {error && <p role="alert" className="mt-4 rounded-xl border border-red-400/40 bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-300">{error}</p>}
          {stage !== "login" && <button disabled={busy} type="button" onClick={() => { setStage("login"); setQr(""); setSecret(""); setError(""); }} className="mt-5 w-full text-sm text-muted">Back to sign in</button>}
        </section>
        <p className="mt-6 text-center text-xs text-muted">Protected access · Sessions expire after 8 hours</p>
      </div>
    </main>
  );
}