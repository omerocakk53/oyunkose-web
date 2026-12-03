"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, RefreshCcw, Save, Trash2 } from "lucide-react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { adminFetch, formatDate } from "@/lib/admin-api";
import { AdminNotice, AdminPageHeader } from "./AdminPageHeader";

type PageSeo = {
  id: string;
  path: string;
  title: string;
  description: string;
  ogImage: string | null;
  noindex: boolean;
  updatedAt: string;
};

type Redirect = {
  id: string;
  from: string;
  to: string;
  statusCode: number;
  createdAt: string;
};

type PageForm = {
  id?: string;
  path: string;
  title: string;
  description: string;
  ogImage: string;
  noindex: boolean;
};

const emptyPage: PageForm = {
  path: "/",
  title: "",
  description: "",
  ogImage: "",
  noindex: false,
};

export function AdminSeo() {
  const [pages, setPages] = useState<PageSeo[]>([]);
  const [redirects, setRedirects] = useState<Redirect[]>([]);
  const [pageForm, setPageForm] = useState<PageForm>(emptyPage);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [statusCode, setStatusCode] = useState("301");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminFetch<{ pages: PageSeo[]; redirects: Redirect[] }>("/admin/seo");
      setPages(data.pages);
      setRedirects(data.redirects);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "SEO verileri yüklenemedi");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function editPage(page: PageSeo) {
    setPageForm({
      id: page.id,
      path: page.path,
      title: page.title,
      description: page.description,
      ogImage: page.ogImage ?? "",
      noindex: page.noindex,
    });
    setNotice(null);
    setError(null);
  }

  function newPage() {
    setPageForm(emptyPage);
    setNotice(null);
    setError(null);
  }

  async function savePage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await adminFetch("/admin/seo", {
        method: "PUT",
        body: JSON.stringify({
          path: pageForm.path.trim(),
          title: pageForm.title.trim(),
          description: pageForm.description.trim(),
          ogImage: pageForm.ogImage.trim() || undefined,
          noindex: pageForm.noindex,
        }),
      });
      setNotice("SEO sayfası kaydedildi.");
      await load();
      setPageForm(emptyPage);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "SEO sayfası kaydedilemedi");
    } finally {
      setSaving(false);
    }
  }

  async function deletePage(page: PageSeo) {
    if (!window.confirm(`"${page.path}" SEO kaydını silmek istiyor musun?`)) return;
    setError(null);
    setNotice(null);
    try {
      await adminFetch(`/admin/seo/${page.id}`, { method: "DELETE" });
      setNotice("SEO kaydı silindi.");
      if (pageForm.id === page.id) setPageForm(emptyPage);
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "SEO kaydı silinemedi");
    }
  }

  async function saveRedirect(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await adminFetch("/admin/redirects", {
        method: "POST",
        body: JSON.stringify({
          from: from.trim(),
          to: to.trim(),
          statusCode: Number(statusCode),
        }),
      });
      setNotice("Yönlendirme kaydedildi.");
      setFrom("");
      setTo("");
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Yönlendirme kaydedilemedi");
    } finally {
      setSaving(false);
    }
  }

  async function deleteRedirect(redirect: Redirect) {
    if (!window.confirm(`"${redirect.from}" yönlendirmesini silmek istiyor musun?`)) return;
    setError(null);
    setNotice(null);
    try {
      await adminFetch(`/admin/redirects/${redirect.id}`, { method: "DELETE" });
      setNotice("Yönlendirme silindi.");
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Yönlendirme silinemedi");
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="SEO"
        description="Sayfa başlıkları, açıklamalar, noindex ve eski bağlantı yönlendirmeleri. Değişiklikler kaydedildiğinde meta etiketlerine yansır."
        actions={
          <Button variant="secondary" size="sm" onClick={load} disabled={loading}>
            <RefreshCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
            Yenile
          </Button>
        }
      />

      {error && <AdminNotice tone="error">{error}</AdminNotice>}
      {notice && <AdminNotice tone="success">{notice}</AdminNotice>}

      <Tabs defaultValue="pages">
        <TabsList>
          <TabsTrigger value="pages">Sayfalar</TabsTrigger>
          <TabsTrigger value="redirects">Yönlendirmeler</TabsTrigger>
        </TabsList>

        <TabsContent value="pages">
          <div className="grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
            <Card>
              <CardHeader className="flex flex-row items-start justify-between gap-4">
                <div>
                  <CardTitle>SEO sayfaları</CardTitle>
                  <CardDescription>
                    {loading ? "Yükleniyor…" : `${pages.length} kayıt`}
                  </CardDescription>
                </div>
                <Button variant="secondary" size="sm" onClick={newPage}>
                  <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                  Yeni
                </Button>
              </CardHeader>
              <CardContent className="space-y-2">
                {loading &&
                  Array.from({ length: 4 }).map((_, index) => (
                    <div key={index} className="h-20 rounded-md bg-secondary/40" />
                  ))}
                {!loading && pages.length === 0 && (
                  <p className="py-10 text-center text-sm text-muted-foreground">
                    Henüz SEO kaydı yok.
                  </p>
                )}
                {!loading &&
                  pages.map((page) => (
                    <div
                      key={page.id}
                      className="flex items-start justify-between gap-3 rounded-md border border-border px-3 py-3 transition-colors hover:bg-secondary/40"
                    >
                      <button
                        type="button"
                        onClick={() => editPage(page)}
                        className="min-w-0 flex-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs text-foreground">{page.path}</span>
                          {page.noindex && (
                            <Badge variant="secondary" className="font-mono text-[9px]">
                              noindex
                            </Badge>
                          )}
                        </div>
                        <p className="mt-1 truncate text-sm text-muted-foreground">{page.title}</p>
                        <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                          {formatDate(page.updatedAt)}
                        </p>
                      </button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => deletePage(page)}
                        aria-label={`${page.path} SEO kaydını sil`}
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </Button>
                    </div>
                  ))}
              </CardContent>
            </Card>

            <Card className="self-start">
              <CardHeader>
                <CardTitle>{pageForm.id ? "Sayfayı düzenle" : "Yeni SEO kaydı"}</CardTitle>
                <CardDescription>
                  Aynı path tekrar kaydedilirse mevcut kayıt güncellenir.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={savePage} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="seo-path">Path</Label>
                    <Input
                      id="seo-path"
                      value={pageForm.path}
                      onChange={(event) =>
                        setPageForm((current) => ({ ...current, path: event.target.value }))
                      }
                      placeholder="/oyunlar"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="seo-title">Başlık</Label>
                    <Input
                      id="seo-title"
                      value={pageForm.title}
                      onChange={(event) =>
                        setPageForm((current) => ({ ...current, title: event.target.value }))
                      }
                      placeholder="Oyunlar · OyunKöşe"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="seo-description">Açıklama</Label>
                    <Textarea
                      id="seo-description"
                      value={pageForm.description}
                      onChange={(event) =>
                        setPageForm((current) => ({
                          ...current,
                          description: event.target.value,
                        }))
                      }
                      placeholder="Arama sonuçlarında görünecek kısa açıklama."
                      maxLength={320}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="seo-og">OG görsel yolu</Label>
                    <Input
                      id="seo-og"
                      value={pageForm.ogImage}
                      onChange={(event) =>
                        setPageForm((current) => ({ ...current, ogImage: event.target.value }))
                      }
                      placeholder="/og/oyunlar.png"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-4 rounded-md border border-border px-3 py-2.5">
                    <div>
                      <p className="text-sm text-foreground">Arama motorlarına kapat</p>
                      <p className="text-xs text-muted-foreground">noindex meta etiketi ekler.</p>
                    </div>
                    <Switch
                      checked={pageForm.noindex}
                      onCheckedChange={(checked) =>
                        setPageForm((current) => ({ ...current, noindex: checked }))
                      }
                      aria-label="noindex"
                    />
                  </div>
                  <Button type="submit" size="sm" disabled={saving}>
                    <Save className="h-3.5 w-3.5" strokeWidth={1.5} />
                    {saving ? "Kaydediliyor…" : "Kaydet"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="redirects">
          <div className="grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
            <Card>
              <CardHeader>
                <CardTitle>Yönlendirmeler</CardTitle>
                <CardDescription>
                  Eski URL&apos;leri yeni adreslere kalıcı veya geçici olarak yönlendir.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {loading &&
                  Array.from({ length: 3 }).map((_, index) => (
                    <div key={index} className="h-14 rounded-md bg-secondary/40" />
                  ))}
                {!loading && redirects.length === 0 && (
                  <p className="py-10 text-center text-sm text-muted-foreground">
                    Henüz yönlendirme yok.
                  </p>
                )}
                {!loading &&
                  redirects.map((redirect) => (
                    <div
                      key={redirect.id}
                      className="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-3"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                          <span className="text-foreground">{redirect.from}</span>
                          <span className="text-muted-foreground">→</span>
                          <span className="text-foreground">{redirect.to}</span>
                        </div>
                        <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                          {redirect.statusCode} · {formatDate(redirect.createdAt)}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => deleteRedirect(redirect)}
                        aria-label={`${redirect.from} yönlendirmesini sil`}
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </Button>
                    </div>
                  ))}
              </CardContent>
            </Card>

            <Card className="self-start">
              <CardHeader>
                <CardTitle>Yeni yönlendirme</CardTitle>
                <CardDescription>
                  Aynı kaynak yol varsa mevcut yönlendirme güncellenir.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={saveRedirect} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="redirect-from">Kaynak</Label>
                    <Input
                      id="redirect-from"
                      value={from}
                      onChange={(event) => setFrom(event.target.value)}
                      placeholder="/eski-oyun"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="redirect-to">Hedef</Label>
                    <Input
                      id="redirect-to"
                      value={to}
                      onChange={(event) => setTo(event.target.value)}
                      placeholder="/oyun/yeni-oyun"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="redirect-status">Durum kodu</Label>
                    <select
                      id="redirect-status"
                      value={statusCode}
                      onChange={(event) => setStatusCode(event.target.value)}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
                    >
                      <option value="301">301 · Kalıcı</option>
                      <option value="302">302 · Geçici</option>
                    </select>
                  </div>
                  <Button type="submit" size="sm" disabled={saving}>
                    <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                    {saving ? "Kaydediliyor…" : "Yönlendir"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
