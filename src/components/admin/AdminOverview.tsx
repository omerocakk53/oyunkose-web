"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowUpRight, Gamepad2, RefreshCcw, Search, TrendingUp } from "lucide-react";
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
import {
  adminFetch,
  formatDate,
  formatDateTime,
  formatNumber,
} from "@/lib/admin-api";
import { AdminNotice, AdminPageHeader, AdminStat } from "./AdminPageHeader";

type Overview = {
  counts: {
    totalGames: number;
    publishedGames: number;
    totalCategories: number;
    totalScores: number;
    totalUsers: number;
  };
  topGames: Array<{ slug: string; title: string; plays: number }>;
  recentScores: Array<{
    id: string;
    value: number;
    playerName: string | null;
    createdAt: string;
    game: { title: string; slug: string };
  }>;
  system: { uptimeSeconds: number; memoryMb: number; node: string };
};

type Traffic = {
  days: number;
  daily: Array<{
    date: string;
    pageviews: number;
    users: number;
    sessions: number;
    adImpressions: number;
    adClicks: number;
    revenue: number;
  }>;
  topGames: Array<{ slug: string; title: string; plays: number; avgDuration: number }>;
  totals: {
    pageviews: number;
    users: number;
    sessions: number;
    adImpressions: number;
    adClicks: number;
    revenue: number;
  };
};

function uptime(seconds: number) {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (days > 0) return `${days}g ${hours}s`;
  if (hours > 0) return `${hours}s ${minutes}dk`;
  return `${minutes}dk`;
}

export function AdminOverview() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [traffic, setTraffic] = useState<Traffic | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [nextOverview, nextTraffic] = await Promise.all([
        adminFetch<Overview>("/admin/overview"),
        adminFetch<Traffic>("/admin/traffic?days=14"),
      ]);
      setOverview(nextOverview);
      setTraffic(nextTraffic);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Veriler yüklenemedi");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const chartData =
    traffic?.daily.map((day) => ({
      ...day,
      label: day.date.slice(5),
    })) ?? [];

  const maxPlays = Math.max(1, ...(overview?.topGames.map((game) => game.plays) ?? [1]));

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Genel bakış"
        description="Katalog, skorlar, trafik ve sistem durumu. Tüm veriler yönetim API'sinden gelir."
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={load} disabled={loading}>
              <RefreshCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
              Yenile
            </Button>
            <Button size="sm" asChild>
              <Link href="/admin/oyunlar/yeni">
                <Gamepad2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                Yeni oyun
              </Link>
            </Button>
          </>
        }
      />

      {error && (
        <AdminNotice tone="error">
          {error}{" "}
          <button type="button" onClick={load} className="underline underline-offset-4">
            Tekrar dene
          </button>
        </AdminNotice>
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStat
          label="YAYINDAKİ OYUN"
          value={overview ? formatNumber(overview.counts.publishedGames) : "—"}
          hint={
            overview
              ? `${overview.counts.totalGames} oyun · ${overview.counts.totalCategories} kategori`
              : undefined
          }
        />
        <AdminStat
          label="TOPLAM SKOR"
          value={overview ? formatNumber(overview.counts.totalScores) : "—"}
          hint={overview ? `${overview.counts.totalUsers} yönetici hesabı` : undefined}
        />
        <AdminStat
          label="SON 14 GÜN GÖRÜNTÜLEME"
          value={traffic ? formatNumber(traffic.totals.pageviews) : "—"}
          hint={traffic ? `${formatNumber(traffic.totals.sessions)} oturum` : undefined}
        />
        <AdminStat
          label="REKLAM GELİRİ"
          value={
            traffic
              ? traffic.totals.revenue.toLocaleString("tr-TR", {
                  style: "currency",
                  currency: "USD",
                })
              : "—"
          }
          hint={traffic ? `${formatNumber(traffic.totals.adClicks)} tıklama` : undefined}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.45fr_0.75fr]">
        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div>
              <CardTitle>Trafik</CardTitle>
              <CardDescription>Son 14 gün · görüntüleme ve oturum</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/admin/trafik">
                Ayrıntı
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {loading && !traffic ? (
              <div className="h-[280px] rounded-md bg-secondary/40" />
            ) : chartData.length === 0 ? (
              <div className="flex h-[280px] items-center justify-center text-sm text-muted-foreground">
                Henüz trafik verisi yok.
              </div>
            ) : (
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                    <CartesianGrid stroke="#2a2420" strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: "#a89d8d", fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: "#a89d8d", fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                      width={44}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "#141210",
                        border: "1px solid #2a2420",
                        borderRadius: 6,
                        fontSize: 12,
                      }}
                      labelStyle={{ color: "#efe9de" }}
                      itemStyle={{ color: "#efe9de" }}
                    />
                    <Area
                      type="monotone"
                      dataKey="pageviews"
                      name="Görüntüleme"
                      stroke="#e8a33d"
                      strokeWidth={2}
                      fill="#e8a33d"
                      fillOpacity={0.08}
                    />
                    <Area
                      type="monotone"
                      dataKey="sessions"
                      name="Oturum"
                      stroke="#d8c9a8"
                      strokeWidth={1.5}
                      fill="transparent"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>En çok oynanan</CardTitle>
            <CardDescription>Tüm zamanlar · oynanma sayısı</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading && !overview && (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, index) => (
                  <div key={index} className="h-9 rounded-sm bg-secondary/40" />
                ))}
              </div>
            )}
            {overview?.topGames.length === 0 && (
              <p className="text-sm text-muted-foreground">Henüz oyun verisi yok.</p>
            )}
            {overview?.topGames.map((game, index) => (
              <Link
                key={game.slug}
                href={`/admin/oyunlar`}
                className="block rounded-md border border-border px-3 py-2.5 transition-colors hover:bg-secondary/40"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="font-mono text-[10px] tabular text-muted-foreground">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="truncate text-sm text-foreground">{game.title}</span>
                  </span>
                  <span className="font-mono text-xs tabular text-muted-foreground">
                    {formatNumber(game.plays)}
                  </span>
                </div>
                <div className="mt-2 h-1 overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full bg-primary/70"
                    style={{ width: `${Math.max(5, (game.plays / maxPlays) * 100)}%` }}
                  />
                </div>
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.45fr_0.75fr]">
        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div>
              <CardTitle>Son skorlar</CardTitle>
              <CardDescription>En yeni gönderimler</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/admin/skorlar">
                Tümü
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="px-0 pb-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-5">Oyun</TableHead>
                  <TableHead>Oyuncu</TableHead>
                  <TableHead className="text-right">Skor</TableHead>
                  <TableHead className="hidden pr-5 text-right sm:table-cell">Tarih</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading && !overview &&
                  Array.from({ length: 5 }).map((_, index) => (
                    <TableRow key={index}>
                      <TableCell colSpan={4}>
                        <div className="h-4 rounded-sm bg-secondary/40" />
                      </TableCell>
                    </TableRow>
                  ))}
                {overview?.recentScores.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="py-10 text-center text-sm text-muted-foreground">
                      Henüz skor yok.
                    </TableCell>
                  </TableRow>
                )}
                {overview?.recentScores.map((score) => (
                  <TableRow key={score.id}>
                    <TableCell className="pl-5">
                      <Link
                        href={`/oyun/${score.game.slug}`}
                        className="text-sm text-foreground hover:text-primary"
                      >
                        {score.game.title}
                      </Link>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {score.playerName ?? "Anonim"}
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm tabular">
                      {formatNumber(score.value)}
                    </TableCell>
                    <TableCell className="hidden pr-5 text-right font-mono text-xs text-muted-foreground sm:table-cell">
                      {formatDateTime(score.createdAt)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Sistem</CardTitle>
              <CardDescription>Çalışma zamanı bilgisi</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Çalışma süresi</span>
                <span className="font-mono text-xs tabular text-foreground">
                  {overview ? uptime(overview.system.uptimeSeconds) : "—"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Bellek</span>
                <span className="font-mono text-xs tabular text-foreground">
                  {overview ? `${overview.system.memoryMb} MB` : "—"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Node</span>
                <span className="font-mono text-xs tabular text-foreground">
                  {overview?.system.node ?? "—"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Son trafik</span>
                <span className="font-mono text-xs tabular text-foreground">
                  {traffic?.daily.length
                    ? formatDate(traffic.daily[traffic.daily.length - 1].date)
                    : "—"}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Hızlı işlemler</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <Button variant="secondary" size="sm" className="justify-start" asChild>
                <Link href="/admin/seo">
                  <Search className="h-3.5 w-3.5" strokeWidth={1.5} />
                  SEO sayfaları
                </Link>
              </Button>
              <Button variant="secondary" size="sm" className="justify-start" asChild>
                <Link href="/admin/trafik">
                  <TrendingUp className="h-3.5 w-3.5" strokeWidth={1.5} />
                  Trafik raporu
                </Link>
              </Button>
              <Button variant="secondary" size="sm" className="justify-start" asChild>
                <Link href="/admin/skorlar">
                  <Badge variant="outline" className="h-4 px-1 font-mono text-[9px]">
                    SKOR
                  </Badge>
                  Skor moderasyonu
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
