import type { Metadata } from "next";
import { AdminGameForm } from "@/components/admin/AdminGameForm";

export const metadata: Metadata = { title: "Yeni oyun" };

export default function AdminNewGamePage() {
  return <AdminGameForm />;
}
