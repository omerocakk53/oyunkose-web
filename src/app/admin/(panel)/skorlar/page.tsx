import type { Metadata } from "next";
import { AdminScores } from "@/components/admin/AdminScores";

export const metadata: Metadata = { title: "Skorlar" };

export default function AdminScoresPage() {
  return <AdminScores />;
}
