import type { Metadata } from "next";
import { HardDrive, ShieldCheck, Trophy } from "lucide-react";
import { LeaderboardTable } from "@/components/LeaderboardTable";
import { metadataFor } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return metadataFor("/liderlik", {
    title: "Liderlik tablosu",
    description:
      "OyunKöşe genel skor tablosu. Oyun bazlı en yüksek skorlar, haftalık ve aylık sıralamalar.",
  });
}

const notes = [
  {
    icon: Trophy,
    title: "Skor nasıl gönderilir",
    text: "Oyun turu bittiğinde oyun, skorunu portal sayfasına bildirir. Skor genel tabloya otomatik eklenir.",
  },
  {
    icon: HardDrive,
    title: "Cihaz rekoru",
    text: "En iyi skorun ayrıca bu cihazda saklanır. API kapalı olsa bile oyun ve rekor çalışmaya devam eder.",
  },
  {
    icon: ShieldCheck,
    title: "Moderasyon",
    text: "Anormal değerler ve tekrarlanan gönderimler admin panelinden incelenir; gerekirse kaldırılır.",
  },
];

export default function LeaderboardPage() {
  return (
    <div className="mx-auto max-w-content px-6 py-14">
      <p className="font-mono text-[10px] text-muted-foreground">SKORLAR · CANLI API</p>
      <h1 className="mt-3 text-3xl font-medium tracking-tight sm:text-4xl">Liderlik tablosu</h1>
      <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
        Tüm oyunlardan gelen en yüksek skorlar. Dönem seçerek haftalık veya aylık
        sıralamayı görebilirsin.
      </p>

      <div className="mt-8">
        <LeaderboardTable />
      </div>

      <div className="mt-10 grid gap-px overflow-hidden rounded-lg border border-border bg-border md:grid-cols-3">
        {notes.map((note) => (
          <div key={note.title} className="bg-background p-5">
            <note.icon className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
            <h2 className="mt-4 text-sm font-medium text-foreground">{note.title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{note.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
