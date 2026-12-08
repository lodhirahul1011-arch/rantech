import { connection } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { loadServices } from "@/lib/admin/content-store";
import { ServicesEditor } from "@/components/admin/services-editor";
export default async function ServicesPage() {
  await connection(); await requireAdmin();
  return <ServicesEditor initial={await loadServices()} />;
}