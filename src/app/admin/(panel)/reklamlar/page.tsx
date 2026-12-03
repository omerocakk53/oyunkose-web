import type { Metadata } from "next";
import { AdminAds } from "@/components/admin/AdminAds";

export const metadata: Metadata = { title: "Reklamlar" };

export default function AdminAdsPage() {
  return <AdminAds />;
}
