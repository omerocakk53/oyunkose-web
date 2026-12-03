"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { RefreshCcw } from "lucide-react";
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
import { adminFetch, formatNumber } from "@/lib/admin-api";
import { AdminNotice, AdminPageHeader, AdminStat } from "./AdminPageHeader";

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

function duration(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}

const ranges = [7, 30, 90];

export function AdminTraffic() {
  const [days, setDays] = useState(30);
  const [data, setData] = useState<Traffic | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const next = await adminFetch<Traffic>(`/admin/traffic?days=${days}`);
      setData(next);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Trafik verisi yüklenemedi");
    } finally {
      setLoading(false);
    }
  }, [days]);

  useEffect(() => {
    load();
  }, [load]);

  const chartData =
    data?.daily.map((day) => ({
      ...day,
      label: day.date.slice(5),
      ctr: day.adImpressions > 0 ? (day.adClicks / day.adImpressions) * 100 : 0,
    })) ?? [];

  const ctr =
    data && data.totals.adImpressions > 0
      ? (data.totals.adClicks / data.totals.adImpressions) * 100
      : 0;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Trafik"
        description="Görüntüleme, oturum, reklam gösterimi ve gelir trendi. Veriler DailyStat tablosundan gelir; üretimde GA4 veya sunucu olaylarıyla beslenebilir."
        actions={
          <>
            <div className="flex items-center gap-1 rounded-md border border-border bg-card p-1">
              {ranges.map((range) => (
                <Button
                  key={range}
                  variant={days === range ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => setDays(range)}
                  className="h-7 px-2.5"
                >
                  {range} gün
                </Button>
              ))}
            </div>
            <Button variant="secondary" size="sm" onClick={load} disabled={loading}>
              <RefreshCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
              Yenile
            </Button>
          </>
        }
      />

      {error && <AdminNotice tone="error">{error}</AdminNotice>}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStat
          label="GÖRÜNTÜLEME"
          value={data ? formatNumber(data.totals.pageviews) : "—"}
          hint={data ? `${data.days} günlük toplam` : undefined}
        />
        <AdminStat
          label="OTURUM"
          value={data ? formatNumber(data.totals.sessions) : "—"}
          hint={data ? `${formatNumber(data.totals.users)} kullanıcı` : undefined}
        />
        <AdminStat
          label="REKLAM GÖSTERİMİ"
          value={data ? formatNumber(data.totals.adImpressions) : "—"}
          hint={data ? `${formatNumber(data.totals.adClicks)} tıklama · %${ctr.toFixed(2)} CTR` : undefined}
        />
        <AdminStat
          label="GELİR"
          value={
            data
              ? data.totals.revenue.toLocaleString("tr-TR", {
                  style: "currency",
                  currency: "USD",
                })
              : "—"
          }
          hint="Reklam geliri (tahmini)"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.45fr_0.75fr]">
        <Card>
          <CardHeader>
            <CardTitle>Trafik trendi</CardTitle>
            <CardDescription>Günlük görüntüleme ve oturum</CardDescription>
          </CardHeader>
          <CardContent>
            {loading && !data ? (
              <div className="h-[300px] rounded-md bg-secondary/40" />
            ) : chartData.length === 0 ? (
              <div className="flex h-[300px] items-center justify-center text-sm text-muted-foreground">
                Bu aralıkta veri yok.
              </div>
            ) : (
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                    <CartesianGrid stroke="#2a2420" strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: "#a89d8d", fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                      interval="preserveStartEnd"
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
            <CardTitle>Gelir</CardTitle>
            <CardDescription>Günlük tahmini reklam geliri (USD)</CardDescription>
          </CardHeader>
          <CardContent>
            {loading && !data ? (
              <div className="h-[300px] rounded-md bg-secondary/40" />
            ) : chartData.length === 0 ? (
              <div className="flex h-[300px] items-center justify-center text-sm text-muted-foreground">
                Bu aralıkta veri yok.
              </div>
            ) : (
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 8, right: 8, left: -26, bottom: 0 }}>
                    <CartesianGrid stroke="#2a2420" strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: "#a89d8d", fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                      interval="preserveStartEnd"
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
                      formatter={(value) => `$${Number(value ?? 0).toFixed(2)}`}
                    />
                    <Bar dataKey="revenue" name="Gelir" fill="#7f9a6a" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Oyun performansı</CardTitle>
          <CardDescription>Seçilen aralıkta oynanma ve ortalama süre</CardDescription>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-5">Oyun</TableHead>
                <TableHead className="text-right">Oynanma</TableHead>
                <TableHead className="text-right">Ortalama süre</TableHead>
                <TableHead className="pr-5 text-right">Pay</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading && !data &&
                Array.from({ length: 5 }).map((_, index) => (
                  <TableRow key={index}>
                    <TableCell colSpan={4}>
                      <div className="h-5 rounded-sm bg-secondary/40" />
                    </TableCell>
                  </TableRow>
                ))}
              {data?.topGames.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="py-12 text-center text-sm text-muted-foreground">
                    Bu aralıkta oyun verisi yok.
                  </TableCell>
                </TableRow>
              )}
              {data?.topGames.map((game) => {
                const share =
                  data.totals.pageviews > 0
                    ? (game.plays / Math.max(1, data.totals.sessions)) * 100
                    : 0;
                return (
                  <TableRow key={game.slug}>
                    <TableCell className="pl-5">
                      <span className="text-sm text-foreground">{game.title}</span>
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm tabular text-foreground">
                      {formatNumber(game.plays)}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs tabular text-muted-foreground">
                      {duration(game.avgDuration)}
                    </TableCell>
                    <TableCell className="pr-5 text-right">
                      <div className="ml-auto flex max-w-32 items-center gap-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary">
                          <div
                            className="h-full bg-primary/70"
                            style={{ width: `${Math.min(100, Math.max(4, share))}%` }}
                          />
                        </div>
                        <span className="w-10 font-mono text-[10px] tabular text-muted-foreground">
                          %{share.toFixed(0)}
                        </span>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
