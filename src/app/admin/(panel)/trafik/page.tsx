import type { Metadata } from "next";
import { AdminTraffic } from "@/components/admin/AdminTraffic";

export const metadata: Metadata = { title: "Trafik" };

export default function AdminTrafficPage() {
  return <AdminTraffic />;
}
