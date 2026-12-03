import type { Metadata } from "next";
import { AdminOverview } from "@/components/admin/AdminOverview";

export const metadata: Metadata = { title: "Genel bakış" };

export default function AdminDashboardPage() {
  return <AdminOverview />;
}
