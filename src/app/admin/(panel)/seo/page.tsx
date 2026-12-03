import type { Metadata } from "next";
import { AdminSeo } from "@/components/admin/AdminSeo";

export const metadata: Metadata = { title: "SEO" };

export default function AdminSeoPage() {
  return <AdminSeo />;
}
