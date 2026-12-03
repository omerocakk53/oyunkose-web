"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Trophy } from "lucide-react";
import { site } from "@/lib/site";

type Entry = {
  rank: number;
  id: string;
  value: number;
  playerName: string | null;
  game: { slug: string; title: string };
};

type State = "loading" | "ready" | "error";

export function LeaderboardPreview({ limit = 6 }: { limit?: number }) {
  const [items, setItems] = useState<Entry[]>([]);
  const [state, setState] = useState<State>("loading");

  useEffect(() => {
    let alive = true;

    fetch(`${site.apiUrl}/api/v1/leaderboard?limit=${limit}`, { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("leaderboard");
        return response.json() as Promise<{ items: Entry[] }>;
      })
      .then((data) => {
        if (!alive) return;
        setItems(data.items ?? []);
        setState("ready");
      })
      .catch(() => {
        if (alive) setState("error");
      });

    return () => {
      alive = false;
    };
  }, [limit]);

  const max = Math.max(1, ...items.map((item) => item.value));

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-5 py-3">
        <span className="inline-flex items-center gap-2 font-mono text-[10px] text-muted-foreground">
          <Trophy className="h-3.5 w-3.5" strokeWidth={1.5} />
          GENEL · EN İYİ
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-success" />
          canlı
        </span>
      </div>

      {state === "loading" && (
        <div className="divide-y divide-border" aria-hidden="true">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="flex items-center gap-4 px-5 py-4">
              <div className="h-3 w-5 rounded-sm bg-secondary" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-1/3 rounded-sm bg-secondary" />
                <div className="h-1 w-2/3 rounded-full bg-secondary" />
              </div>
            </div>
          ))}
        </div>
      )}

      {state === "error" && (
        <div className="px-5 py-10 text-center">
          <p className="text-sm text-muted-foreground">
            Skor servisi şu an yanıt vermiyor. Oyunlar çalışmaya devam eder.
          </p>
          <Link
            href="/oyunlar"
            className="mt-3 inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
          >
            Oyunlara git
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </Link>
        </div>
      )}

      {state === "ready" && items.length === 0 && (
        <div className="px-5 py-10 text-center">
          <p className="text-sm text-muted-foreground">Henüz skor yok. İlk skoru sen koy.</p>
          <Link
            href="/oyunlar"
            className="mt-3 inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
          >
            Bir oyun seç
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </Link>
        </div>
      )}

      {state === "ready" && items.length > 0 && (
        <div className="divide-y divide-border">
          {items.map((entry) => (
            <Link
              key={entry.id}
              href={`/oyun/${entry.game.slug}`}
              className="flex items-center gap-4 px-5 py-3 transition-colors hover:bg-secondary/40"
            >
              <span className="w-5 shrink-0 font-mono text-xs tabular text-muted-foreground">
                {String(entry.rank).padStart(2, "0")}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="truncate text-sm text-foreground">
                    {entry.playerName ?? "Anonim"}
                  </span>
                  <span className="font-mono text-sm tabular text-foreground">
                    {entry.value.toLocaleString("tr-TR")}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center gap-2">
                  <span className="w-28 truncate text-xs text-muted-foreground">
                    {entry.game.title}
                  </span>
                  <div className="h-1 flex-1 overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full bg-primary/70"
                      style={{ width: `${Math.max(6, (entry.value / max) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between border-t border-border px-5 py-3">
        <span className="font-mono text-[10px] text-muted-foreground">
          {state === "ready" ? `${items.length} kayıt` : "—"}
        </span>
        <Link
          href="/liderlik"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-primary"
        >
          Tüm sıralama
          <ArrowRight className="h-3 w-3" strokeWidth={1.5} />
        </Link>
      </div>
    </div>
  );
}
