"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, RefreshCcw, Trash2 } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import { adminFetch } from "@/lib/admin-api";
import { AdminNotice, AdminPageHeader } from "./AdminPageHeader";

type Category = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  icon: string | null;
  order: number;
  gameCount: number;
};

type FormState = {
  id?: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  order: string;
};

const emptyForm: FormState = {
  name: "",
  slug: "",
  description: "",
  icon: "Gamepad2",
  order: "0",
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
  };
  return value
    .toLocaleLowerCase("tr-TR")
    .replace(/[çğıöşü]/g, (letter) => map[letter] ?? "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [slugTouched, setSlugTouched] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminFetch<{ items: Category[] }>("/admin/categories");
      setCategories(data.items);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Kategoriler yüklenemedi");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function startNew() {
    setForm(emptyForm);
    setSlugTouched(false);
    setNotice(null);
    setError(null);
  }

  function startEdit(category: Category) {
    setForm({
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description ?? "",
      icon: category.icon ?? "",
      order: String(category.order),
    });
    setSlugTouched(true);
    setNotice(null);
    setError(null);
  }

  function onNameChange(value: string) {
    setForm((current) => {
      const next = { ...current, name: value };
      if (!slugTouched) next.slug = slugify(value);
      return next;
    });
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const payload = {
        name: form.name.trim(),
        slug: form.slug.trim(),
        description: form.description.trim() || undefined,
        icon: form.icon.trim() || undefined,
        order: Number(form.order) || 0,
      };

      if (form.id) {
        await adminFetch(`/admin/categories/${form.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        setNotice("Kategori güncellendi.");
      } else {
        await adminFetch("/admin/categories", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setNotice("Kategori oluşturuldu.");
      }

      await load();
      setForm(emptyForm);
      setSlugTouched(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Kategori kaydedilemedi");
    } finally {
      setSaving(false);
    }
  }

  async function onDelete(category: Category) {
    if (
      !window.confirm(
        `"${category.name}" kategorisini silmek istiyor musun? Kategoriye bağlı oyunların bağlantısı kaldırılır.`,
      )
    ) {
      return;
    }
    setError(null);
    setNotice(null);
    try {
      await adminFetch(`/admin/categories/${category.id}`, { method: "DELETE" });
      setNotice("Kategori silindi.");
      if (form.id === category.id) setForm(emptyForm);
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Kategori silinemedi");
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Kategoriler"
        description="Oyunların sitedeki gruplarını yönet. Sıra değeri küçük olan kategori önce gösterilir."
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={load} disabled={loading}>
              <RefreshCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
              Yenile
            </Button>
            <Button size="sm" onClick={startNew}>
              <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
              Yeni kategori
            </Button>
          </>
        }
      />

      {error && <AdminNotice tone="error">{error}</AdminNotice>}
      {notice && <AdminNotice tone="success">{notice}</AdminNotice>}

      <div className="grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
        <Card>
          <CardHeader>
            <CardTitle>Kategori listesi</CardTitle>
            <CardDescription>
              {loading ? "Yükleniyor…" : `${categories.length} kategori`}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {loading &&
              Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="h-16 rounded-md bg-secondary/40" />
              ))}

            {!loading && categories.length === 0 && (
              <p className="py-10 text-center text-sm text-muted-foreground">
                Henüz kategori yok.
              </p>
            )}

            {!loading &&
              categories.map((category) => (
                <div
                  key={category.id}
                  className="flex items-start justify-between gap-3 rounded-md border border-border px-3 py-3"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm text-foreground">{category.name}</p>
                      <Badge variant="outline" className="font-mono text-[9px]">
                        {category.slug}
                      </Badge>
                      <Badge variant="secondary" className="font-normal">
                        {category.gameCount} oyun
                      </Badge>
                    </div>
                    {category.description && (
                      <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">
                        {category.description}
                      </p>
                    )}
                    <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                      sıra {category.order} · {category.icon ?? "varsayılan ikon"}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => startEdit(category)}
                      aria-label={`${category.name} kategorisini düzenle`}
                    >
                      <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onDelete(category)}
                      aria-label={`${category.name} kategorisini sil`}
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </Button>
                  </div>
                </div>
              ))}
          </CardContent>
        </Card>

        <Card className="self-start">
          <CardHeader>
            <CardTitle>{form.id ? "Kategoriyi düzenle" : "Yeni kategori"}</CardTitle>
            <CardDescription>
              {form.id
                ? "Değişiklikler kaydedildiğinde sitede görünür."
                : "Kısa ad ve benzersiz slug kullan."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="category-name">Ad</Label>
                <Input
                  id="category-name"
                  value={form.name}
                  onChange={(event) => onNameChange(event.target.value)}
                  placeholder="Arcade"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="category-slug">Slug</Label>
                <Input
                  id="category-slug"
                  value={form.slug}
                  onChange={(event) => {
                    setSlugTouched(true);
                    setForm((current) => ({ ...current, slug: event.target.value }));
                  }}
                  placeholder="arcade"
                  pattern="[a-z0-9-]+"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="category-description">Açıklama</Label>
                <Textarea
                  id="category-description"
                  value={form.description}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, description: event.target.value }))
                  }
                  placeholder="Kısa kategori açıklaması"
                  maxLength={240}
                  className="min-h-20"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="category-icon">İkon</Label>
                  <Input
                    id="category-icon"
                    value={form.icon}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, icon: event.target.value }))
                    }
                    placeholder="Gamepad2"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="category-order">Sıra</Label>
                  <Input
                    id="category-order"
                    type="number"
                    min={0}
                    value={form.order}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, order: event.target.value }))
                    }
                  />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button type="submit" size="sm" disabled={saving}>
                  {saving ? "Kaydediliyor…" : form.id ? "Güncelle" : "Oluştur"}
                </Button>
                {form.id && (
                  <Button type="button" variant="ghost" size="sm" onClick={startNew}>
                    Vazgeç
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
