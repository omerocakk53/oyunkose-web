"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCcw, Trash2, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { adminFetch, formatDateTime, formatNumber } from "@/lib/admin-api";
import { AdminNotice, AdminPageHeader } from "./AdminPageHeader";

type Score = {
  id: string;
  value: number;
  playerName: string | null;
  country: string | null;
  createdAt: string;
  game: { title: string; slug: string };
};

type GameOption = { slug: string; title: string };

export function AdminScores() {
  const [scores, setScores] = useState<Score[]>([]);
  const [games, setGames] = useState<GameOption[]>([]);
  const [game, setGame] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ limit: "100" });
      if (game) params.set("game", game);
      const [scoresData, gamesData] = await Promise.all([
        adminFetch<{ items: Score[] }>(`/admin/scores?${params.toString()}`),
        adminFetch<{ items: GameOption[] }>("/admin/games?limit=200"),
      ]);
      setScores(scoresData.items);
      setGames(gamesData.items.map((item) => ({ slug: item.slug, title: item.title })));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Skorlar yüklenemedi");
    } finally {
      setLoading(false);
    }
  }, [game]);

  useEffect(() => {
    load();
  }, [load]);

  async function onDelete(score: Score) {
    if (
      !window.confirm(
        `${score.game.title} · ${score.playerName ?? "Anonim"} · ${score.value} skorunu silmek istiyor musun?`,
      )
    ) {
      return;
    }
    setError(null);
    setNotice(null);
    try {
      await adminFetch(`/admin/scores/${score.id}`, { method: "DELETE" });
      setNotice("Skor silindi.");
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Skor silinemedi");
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Skorlar"
        description="Hileli, test amaçlı veya uygunsuz skorları kaldır. Silinen skorlar liderlik tablolarından da çıkar."
        actions={
          <Button variant="secondary" size="sm" onClick={load} disabled={loading}>
            <RefreshCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
            Yenile
          </Button>
        }
      />

      {error && <AdminNotice tone="error">{error}</AdminNotice>}
      {notice && <AdminNotice tone="success">{notice}</AdminNotice>}

      <Card>
        <CardHeader className="gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <CardTitle>Skor akışı</CardTitle>
              <CardDescription>
                {loading ? "Yükleniyor…" : `${scores.length} skor gösteriliyor (en yeni 100)`}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <label htmlFor="score-game" className="sr-only">
                Oyun filtresi
              </label>
              <select
                id="score-game"
                value={game}
                onChange={(event) => setGame(event.target.value)}
                className="h-9 rounded-md border border-input bg-background px-3 text-sm text-foreground"
              >
                <option value="">Tüm oyunlar</option>
                {games.map((item) => (
                  <option key={item.slug} value={item.slug}>
                    {item.title}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-5">Oyun</TableHead>
                <TableHead>Oyuncu</TableHead>
                <TableHead className="hidden sm:table-cell">Ülke</TableHead>
                <TableHead className="text-right">Skor</TableHead>
                <TableHead className="hidden md:table-cell">Tarih</TableHead>
                <TableHead className="w-16 pr-5 text-right">İşlem</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading &&
                Array.from({ length: 8 }).map((_, index) => (
                  <TableRow key={index}>
                    <TableCell colSpan={6}>
                      <div className="h-5 rounded-sm bg-secondary/40" />
                    </TableCell>
                  </TableRow>
                ))}

              {!loading && scores.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="py-14 text-center">
                    <Trophy className="mx-auto h-5 w-5 text-muted-foreground" strokeWidth={1.5} />
                    <p className="mt-2 text-sm text-muted-foreground">
                      Bu filtreyle eşleşen skor yok.
                    </p>
                  </TableCell>
                </TableRow>
              )}

              {!loading &&
                scores.map((score) => (
                  <TableRow key={score.id}>
                    <TableCell className="pl-5">
                      <span className="text-sm text-foreground">{score.game.title}</span>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {score.playerName ?? "Anonim"}
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      {score.country ? (
                        <Badge variant="outline" className="font-mono text-[9px]">
                          {score.country}
                        </Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm tabular text-foreground">
                      {formatNumber(score.value)}
                    </TableCell>
                    <TableCell className="hidden font-mono text-xs text-muted-foreground md:table-cell">
                      {formatDateTime(score.createdAt)}
                    </TableCell>
                    <TableCell className="pr-5 text-right">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => onDelete(score)}
                        aria-label="Skoru sil"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
