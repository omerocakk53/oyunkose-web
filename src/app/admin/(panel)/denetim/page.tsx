import type { Metadata } from "next";
import { AdminAudit } from "@/components/admin/AdminAudit";

export const metadata: Metadata = { title: "Denetim kaydı" };

export default function AdminAuditPage() {
  return <AdminAudit />;
}
