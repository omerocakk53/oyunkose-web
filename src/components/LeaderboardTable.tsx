"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Tabs, TabsList, TabsTrigger } from "./ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { site } from "@/lib/site";

type Period = "all" | "week" | "month";

type Entry = {
  rank: number;
  id: string;
  value: number;
  playerName: string | null;
  country: string | null;
  createdAt: string;
  game: { slug: string; title: string };
};

const labels: Record<Period, string> = {
  all: "Tümü",
  week: "Bu hafta",
  month: "Bu ay",
};

export function LeaderboardTable() {
  const [period, setPeriod] = useState<Period>("all");
  const [items, setItems] = useState<Entry[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    let alive = true;
    setState("loading");

    fetch(`${site.apiUrl}/api/v1/leaderboard?period=${period}&limit=50`, {
      cache: "no-store",
    })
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
  }, [period]);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs value={period} onValueChange={(value) => setPeriod(value as Period)}>
          <TabsList>
            {(Object.keys(labels) as Period[]).map((key) => (
              <TabsTrigger key={key} value={key}>
                {labels[key]}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <span className="font-mono text-[10px] text-muted-foreground">
          {state === "ready" ? `${items.length} kayıt` : "API"}
        </span>
      </div>

      <div className="mt-4 overflow-hidden rounded-lg border border-border bg-card">
        {state === "error" ? (
          <div className="px-6 py-16 text-center">
            <p className="text-sm text-muted-foreground">
              Skor servisi şu an yanıt vermiyor. Oyunlar çalışmaya devam eder.
            </p>
            <Link href="/oyunlar" className="mt-3 inline-block text-sm text-primary hover:underline">
              Oyunlara git
            </Link>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">Sıra</TableHead>
                <TableHead>Oyuncu</TableHead>
                <TableHead className="hidden sm:table-cell">Oyun</TableHead>
                <TableHead className="hidden md:table-cell">Tarih</TableHead>
                <TableHead className="text-right">Skor</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {state === "loading" &&
                Array.from({ length: 8 }).map((_, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <div className="h-3 w-6 rounded-sm bg-secondary" />
                    </TableCell>
                    <TableCell>
                      <div className="h-3 w-28 rounded-sm bg-secondary" />
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <div className="h-3 w-24 rounded-sm bg-secondary" />
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <div className="h-3 w-20 rounded-sm bg-secondary" />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="ml-auto h-3 w-12 rounded-sm bg-secondary" />
                    </TableCell>
                  </TableRow>
                ))}

              {state === "ready" && items.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="py-16 text-center text-sm text-muted-foreground">
                    Bu dönem için skor yok.
                  </TableCell>
                </TableRow>
              )}

              {state === "ready" &&
                items.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell className="font-mono text-xs tabular text-muted-foreground">
                      {String(entry.rank).padStart(2, "0")}
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-foreground">{entry.playerName ?? "Anonim"}</span>
                      {entry.country && (
                        <span className="ml-2 font-mono text-[10px] text-muted-foreground">
                          {entry.country}
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <Link
                        href={`/oyun/${entry.game.slug}`}
                        className="text-sm text-muted-foreground hover:text-primary"
                      >
                        {entry.game.title}
                      </Link>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <span className="font-mono text-xs tabular text-muted-foreground">
                        {new Date(entry.createdAt).toLocaleDateString("tr-TR")}
                      </span>
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm tabular text-foreground">
                      {entry.value.toLocaleString("tr-TR")}
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
