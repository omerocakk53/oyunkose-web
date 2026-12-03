"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, Pencil, Plus, RefreshCcw, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { adminFetch, formatDate, formatNumber } from "@/lib/admin-api";
import { AdminNotice, AdminPageHeader } from "./AdminPageHeader";

type Game = {
  id: string;
  slug: string;
  title: string;
  tagline: string | null;
  difficulty: string;
  published: boolean;
  featured: boolean;
  plays: number;
  updatedAt: string;
  categories: Array<{ id: string; slug: string; name: string }>;
};

type Status = "all" | "published" | "draft";

export function AdminGames() {
  const [games, setGames] = useState<Game[]>([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<Status>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let alive = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (query.trim()) params.set("q", query.trim());
        params.set("status", status);
        const data = await adminFetch<{ items: Game[] }>(`/admin/games?${params.toString()}`);
        if (alive) setGames(data.items);
      } catch (cause) {
        if (alive) setError(cause instanceof Error ? cause.message : "Oyunlar yüklenemedi");
      } finally {
        if (alive) setLoading(false);
      }
    }, 180);

    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [query, status, refreshKey]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Oyunlar"
        description="Katalogdaki tüm oyunları yönet. Taslaklar sitede görünmez; yayındaki oyunlar arama ve kategori sayfalarına dahil olur."
        actions={
          <Button size="sm" asChild>
            <Link href="/admin/oyunlar/yeni">
              <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
              Yeni oyun
            </Link>
          </Button>
        }
      />

      {error && (
        <AdminNotice tone="error">
          {error}{" "}
          <button
            type="button"
            onClick={() => setRefreshKey((value) => value + 1)}
            className="underline underline-offset-4"
          >
            Tekrar dene
          </button>
        </AdminNotice>
      )}

      <Card>
        <CardHeader className="gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Katalog</CardTitle>
              <CardDescription>
                {loading ? "Yükleniyor…" : `${games.length} kayıt gösteriliyor`}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative w-full sm:w-64">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
                  strokeWidth={1.5}
                />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Oyun adı veya slug ara"
                  className="h-9 pl-9"
                  aria-label="Oyun ara"
                />
              </div>
              {query && (
                <Button variant="ghost" size="sm" onClick={() => setQuery("")}>
                  Temizle
                </Button>
              )}
              <Button
                variant="secondary"
                size="icon-sm"
                onClick={() => setRefreshKey((value) => value + 1)}
                aria-label="Yenile"
              >
                <RefreshCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
              </Button>
            </div>
          </div>

          <Tabs value={status} onValueChange={(value) => setStatus(value as Status)}>
            <TabsList>
              <TabsTrigger value="all">Tümü</TabsTrigger>
              <TabsTrigger value="published">Yayında</TabsTrigger>
              <TabsTrigger value="draft">Taslak</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>

        <CardContent className="px-0 pb-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-5">Oyun</TableHead>
                <TableHead className="hidden lg:table-cell">Kategori</TableHead>
                <TableHead>Zorluk</TableHead>
                <TableHead>Durum</TableHead>
                <TableHead className="text-right">Oynanma</TableHead>
                <TableHead className="hidden xl:table-cell">Güncelleme</TableHead>
                <TableHead className="w-24 pr-5 text-right">İşlem</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading &&
                Array.from({ length: 6 }).map((_, index) => (
                  <TableRow key={index}>
                    <TableCell colSpan={7}>
                      <div className="h-5 rounded-sm bg-secondary/40" />
                    </TableCell>
                  </TableRow>
                ))}

              {!loading && games.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="py-14 text-center">
                    <p className="text-sm text-muted-foreground">
                      Bu filtreyle eşleşen oyun bulunamadı.
                    </p>
                    {(query || status !== "all") && (
                      <Button
                        variant="secondary"
                        size="sm"
                        className="mt-3"
                        onClick={() => {
                          setQuery("");
                          setStatus("all");
                        }}
                      >
                        Filtreleri temizle
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              )}

              {!loading &&
                games.map((game) => (
                  <TableRow key={game.id}>
                    <TableCell className="pl-5">
                      <div className="flex min-w-0 flex-col">
                        <span className="truncate text-sm text-foreground">{game.title}</span>
                        <span className="font-mono text-[10px] text-muted-foreground">
                          /{game.slug}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      <div className="flex max-w-56 flex-wrap gap-1">
                        {game.categories.length === 0 ? (
                          <span className="text-xs text-muted-foreground">—</span>
                        ) : (
                          game.categories.map((category) => (
                            <Badge key={category.id} variant="outline" className="font-normal">
                              {category.name}
                            </Badge>
                          ))
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-xs capitalize text-muted-foreground">
                        {game.difficulty}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge variant={game.published ? "default" : "secondary"}>
                        {game.published ? "Yayında" : "Taslak"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs tabular text-muted-foreground">
                      {formatNumber(game.plays)}
                    </TableCell>
                    <TableCell className="hidden font-mono text-xs text-muted-foreground xl:table-cell">
                      {formatDate(game.updatedAt)}
                    </TableCell>
                    <TableCell className="pr-5">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon-sm" asChild>
                          <Link
                            href={`/oyun/${game.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`${game.title} sayfasını aç`}
                          >
                            <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
                          </Link>
                        </Button>
                        <Button variant="ghost" size="icon-sm" asChild>
                          <Link
                            href={`/admin/oyunlar/${game.id}`}
                            aria-label={`${game.title} oyununu düzenle`}
                          >
                            <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                          </Link>
                        </Button>
                      </div>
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
