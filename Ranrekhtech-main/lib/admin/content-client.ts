"use client";
export async function adminRequest<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const headers: Record<string, string> = {};
  const upload = body instanceof FormData;
  if (method !== "GET") {
    const response = await fetch("/api/admin/auth/csrf", { cache: "no-store" });
    if (!response.ok) throw new Error("Unable to verify your session. Please sign in again.");
    headers["x-csrf-token"] = (await response.json()).csrf;
    if (!upload) headers["Content-Type"] = "application/json";
  }
  const response = await fetch(path, {
    method, headers, cache: "no-store",
    body: body === undefined ? undefined : upload ? body : JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({ error: "Unable to complete this request." }));
  if (!response.ok) throw new Error(data.error || "Unable to complete this request.");
  return data as T;
}