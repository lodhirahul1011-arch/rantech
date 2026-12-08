import { connection } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { loadSettings } from "@/lib/admin/content-store";
import { SettingsEditor } from "@/components/admin/settings-editor";
export default async function SettingsPage() {
  await connection(); await requireAdmin();
  return <SettingsEditor initial={await loadSettings()} />;
}