"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ExternalLink, Save, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { adminFetch, formatNumber } from "@/lib/admin-api";
import { cn } from "@/lib/utils";
import { AdminNotice, AdminPageHeader } from "./AdminPageHeader";

type Category = {
  id: string;
  slug: string;
  name: string;
  icon: string | null;
  gameCount: number;
};

type Game = {
  id: string;
  slug: string;
  title: string;
  tagline: string | null;
  description: string;
  howToPlay: string;
  tips: string | null;
  embedPath: string;
  icon: string | null;
  difficulty: "kolay" | "orta" | "zor";
  orientation: "landscape" | "portrait";
  featured: boolean;
  published: boolean;
  plays: number;
  categories: Array<{ id: string; slug: string; name: string }>;
};

type FormState = {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  howToPlay: string;
  tips: string;
  embedPath: string;
  icon: string;
  difficulty: "kolay" | "orta" | "zor";
  orientation: "landscape" | "portrait";
  featured: boolean;
  published: boolean;
  categoryIds: string[];
};

const emptyForm: FormState = {
  slug: "",
  title: "",
  tagline: "",
  description: "",
  howToPlay: "",
  tips: "",
  embedPath: "/games/",
  icon: "Gamepad2",
  difficulty: "kolay",
  orientation: "landscape",
  featured: false,
  published: true,
  categoryIds: [],
};

function slugify(value: string) {
  const map: Record<string, string> = {
    ç: "c",
    ğ: "g",
    ı: "i",
    İ: "i",
    ö: "o",
    ş: "s",
    ü: "u",
    â: "a",
    î: "i",
    û: "u",
  };
  return value
    .toLocaleLowerCase("tr-TR")
    .replace(/[çğıöşüâîû]/g, (letter) => map[letter] ?? "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

const selectClass =
  "flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export function AdminGameForm({ gameId }: { gameId?: string }) {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(emptyForm);
  const [categories, setCategories] = useState<Category[]>([]);
  const [game, setGame] = useState<Game | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(Boolean(gameId));

  useEffect(() => {
    let alive = true;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const categoriesData = await adminFetch<{ items: Category[] }>("/admin/categories");
        if (alive) setCategories(categoriesData.items);

        if (gameId) {
          const data = await adminFetch<{ game: Game }>(`/admin/games/${gameId}`);
          if (!alive) return;
          setGame(data.game);
          setForm({
            slug: data.game.slug,
            title: data.game.title,
            tagline: data.game.tagline ?? "",
            description: data.game.description,
            howToPlay: data.game.howToPlay,
            tips: data.game.tips ?? "",
            embedPath: data.game.embedPath,
            icon: data.game.icon ?? "",
            difficulty: data.game.difficulty,
            orientation: data.game.orientation,
            featured: data.game.featured,
            published: data.game.published,
            categoryIds: data.game.categories.map((category) => category.id),
          });
        }
      } catch (cause) {
        if (alive) setError(cause instanceof Error ? cause.message : "Form yüklenemedi");
      } finally {
        if (alive) setLoading(false);
      }
    }

    load();
    return () => {
      alive = false;
    };
  }, [gameId]);

  function setField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function onTitleChange(value: string) {
    setForm((current) => {
      const next = { ...current, title: value };
      if (!slugTouched && !gameId) next.slug = slugify(value);
      return next;
    });
  }

  function toggleCategory(id: string) {
    setForm((current) => ({
      ...current,
      categoryIds: current.categoryIds.includes(id)
        ? current.categoryIds.filter((item) => item !== id)
        : [...current.categoryIds, id],
    }));
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const emptyToNull = (value: string) => (value.trim() ? value.trim() : gameId ? null : undefined);
      const payload = {
        ...form,
        tagline: emptyToNull(form.tagline),
        tips: emptyToNull(form.tips),
        icon: emptyToNull(form.icon),
      };

      if (gameId) {
        await adminFetch(`/admin/games/${gameId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await adminFetch("/admin/games", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      router.push("/admin/oyunlar");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Oyun kaydedilemedi");
    } finally {
      setSaving(false);
    }
  }

  async function onDelete() {
    if (!gameId || !game) return;
    if (!window.confirm(`"${game.title}" oyununu kalıcı olarak silmek istiyor musun?`)) return;
    setDeleting(true);
    setError(null);
    try {
      await adminFetch(`/admin/games/${gameId}`, { method: "DELETE" });
      router.push("/admin/oyunlar");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Oyun silinemedi");
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 rounded-sm bg-secondary/40" />
        <div className="h-4 w-80 rounded-sm bg-secondary/40" />
        <div className="h-96 rounded-lg border border-border bg-card" />
      </div>
    );
  }

  if (error && gameId && !game) {
    return (
      <div className="space-y-4">
        <AdminNotice tone="error">{error}</AdminNotice>
        <Button variant="secondary" asChild>
          <Link href="/admin/oyunlar">
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
            Oyunlara dön
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <AdminPageHeader
        title={gameId ? "Oyunu düzenle" : "Yeni oyun"}
        description={
          gameId
            ? "Oyun bilgilerini, kategorilerini ve yayın durumunu güncelle."
            : "Kataloğa yeni bir oyun ekle. Gömme yolu, oyunun HTML dosyasını göstermelidir."
        }
        actions={
          <>
            {gameId && game && (
              <Button variant="secondary" size="sm" asChild>
                <Link href={`/oyun/${game.slug}`} target="_blank" rel="noreferrer">
                  <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
                  Sayfayı aç
                </Link>
              </Button>
            )}
            <Button variant="ghost" size="sm" asChild>
              <Link href="/admin/oyunlar">
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
                İptal
              </Link>
            </Button>
            <Button type="submit" size="sm" disabled={saving}>
              <Save className="h-3.5 w-3.5" strokeWidth={1.5} />
              {saving ? "Kaydediliyor…" : "Kaydet"}
            </Button>
          </>
        }
      />

      {error && <AdminNotice tone="error">{error}</AdminNotice>}

      {game && (
        <div className="flex flex-wrap items-center gap-2 rounded-md border border-border bg-card px-4 py-3 text-xs text-muted-foreground">
          <Badge variant={game.published ? "default" : "secondary"}>
            {game.published ? "Yayında" : "Taslak"}
          </Badge>
          <span className="font-mono">/{game.slug}</span>
          <span className="text-border">·</span>
          <span>{formatNumber(game.plays)} oynanma</span>
        </div>
      )}

      <div className="grid gap-4 xl:grid-cols-[1.35fr_0.65fr]">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Temel bilgiler</CardTitle>
              <CardDescription>Kartlarda ve oyun sayfasında görünen metinler.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="title">Başlık</Label>
                  <Input
                    id="title"
                    value={form.title}
                    onChange={(event) => onTitleChange(event.target.value)}
                    placeholder="Örn. Pong"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="slug">Slug</Label>
                  <Input
                    id="slug"
                    value={form.slug}
                    onChange={(event) => {
                      setSlugTouched(true);
                      setField("slug", event.target.value);
                    }}
                    placeholder="pong"
                    pattern="[a-z0-9-]+"
                    required
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Yalnızca küçük harf, sayı ve tire.
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="tagline">Kısa slogan</Label>
                <Input
                  id="tagline"
                  value={form.tagline}
                  onChange={(event) => setField("tagline", event.target.value)}
                  placeholder="Raketi kontrol et, topu kaçırma"
                  maxLength={160}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="description">Açıklama</Label>
                <Textarea
                  id="description"
                  value={form.description}
                  onChange={(event) => setField("description", event.target.value)}
                  placeholder="Oyunun ne olduğunu iki-üç cümleyle anlat."
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="howToPlay">Nasıl oynanır</Label>
                <Textarea
                  id="howToPlay"
                  value={form.howToPlay}
                  onChange={(event) => setField("howToPlay", event.target.value)}
                  placeholder="Kontrolleri ve temel kuralı anlat."
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="tips">İpucu</Label>
                <Textarea
                  id="tips"
                  value={form.tips}
                  onChange={(event) => setField("tips", event.target.value)}
                  placeholder="İsteğe bağlı kısa bir taktik."
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Teknik</CardTitle>
              <CardDescription>Gömme dosyası ve görsel temsil.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="embedPath">Gömme yolu</Label>
                <Input
                  id="embedPath"
                  value={form.embedPath}
                  onChange={(event) => setField("embedPath", event.target.value)}
                  placeholder="/games/pong/index.html"
                  required
                />
                <p className="text-[11px] text-muted-foreground">
                  Genellikle <code className="font-mono">/games/&lt;slug&gt;/index.html</code>.
                </p>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="icon">İkon adı</Label>
                <Input
                  id="icon"
                  value={form.icon}
                  onChange={(event) => setField("icon", event.target.value)}
                  placeholder="Gamepad2"
                />
                <p className="text-[11px] text-muted-foreground">
                  Lucide ikon adı; boş bırakılırsa varsayılan kullanılır.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Yayın</CardTitle>
              <CardDescription>Sitede görünürlük ve öne çıkarma.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between gap-4 rounded-md border border-border px-3 py-2.5">
                <div>
                  <p className="text-sm text-foreground">Yayında</p>
                  <p className="text-xs text-muted-foreground">Katalogda ve aramada görünür.</p>
                </div>
                <Switch
                  checked={form.published}
                  onCheckedChange={(checked) => setField("published", checked)}
                  aria-label="Yayında"
                />
              </div>
              <div className="flex items-center justify-between gap-4 rounded-md border border-border px-3 py-2.5">
                <div>
                  <p className="text-sm text-foreground">Öne çıkar</p>
                  <p className="text-xs text-muted-foreground">Ana sayfada üst sıralarda gösterilir.</p>
                </div>
                <Switch
                  checked={form.featured}
                  onCheckedChange={(checked) => setField("featured", checked)}
                  aria-label="Öne çıkar"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="difficulty">Zorluk</Label>
                <select
                  id="difficulty"
                  className={selectClass}
                  value={form.difficulty}
                  onChange={(event) =>
                    setField("difficulty", event.target.value as FormState["difficulty"])
                  }
                >
                  <option value="kolay">Kolay</option>
                  <option value="orta">Orta</option>
                  <option value="zor">Zor</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="orientation">Yön</Label>
                <select
                  id="orientation"
                  className={selectClass}
                  value={form.orientation}
                  onChange={(event) =>
                    setField("orientation", event.target.value as FormState["orientation"])
                  }
                >
                  <option value="landscape">Yatay</option>
                  <option value="portrait">Dikey</option>
                </select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Kategoriler</CardTitle>
              <CardDescription>En az bir kategori seçmek önerilir.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {categories.length === 0 && (
                <p className="text-sm text-muted-foreground">Kategori bulunamadı.</p>
              )}
              {categories.map((category) => {
                const selected = form.categoryIds.includes(category.id);
                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => toggleCategory(category.id)}
                    aria-pressed={selected}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      selected
                        ? "border-primary/50 bg-primary/10 text-foreground"
                        : "border-border text-muted-foreground hover:bg-secondary hover:text-foreground",
                    )}
                  >
                    {category.name}
                    <span className="font-mono text-[9px] text-muted-foreground">
                      {category.gameCount}
                    </span>
                  </button>
                );
              })}
            </CardContent>
          </Card>

          {gameId && (
            <Card>
              <CardHeader>
                <CardTitle>Tehlikeli bölge</CardTitle>
                <CardDescription>Bu işlem geri alınamaz.</CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={onDelete}
                  disabled={deleting}
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                  {deleting ? "Siliniyor…" : "Oyunu sil"}
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
        <Button type="button" variant="ghost" asChild>
          <Link href="/admin/oyunlar">İptal</Link>
        </Button>
        <Button type="submit" disabled={saving}>
          <Save className="h-4 w-4" strokeWidth={1.5} />
          {saving ? "Kaydediliyor…" : "Kaydet"}
        </Button>
      </div>
    </form>
  );
}
