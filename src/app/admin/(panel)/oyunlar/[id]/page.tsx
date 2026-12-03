import type { Metadata } from "next";
import { AdminGameForm } from "@/components/admin/AdminGameForm";

export const metadata: Metadata = { title: "Oyunu düzenle" };

export default function AdminEditGamePage({ params }: { params: { id: string } }) {
  return <AdminGameForm gameId={params.id} />;
}
