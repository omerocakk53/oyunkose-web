"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, RefreshCcw, Save, Settings } from "lucide-react";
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
import { adminFetch, formatDateTime } from "@/lib/admin-api";
import { AdminNotice, AdminPageHeader } from "./AdminPageHeader";

type Setting = {
  key: string;
  value: string;
  updatedAt: string;
};

const hints: Record<string, string> = {
  site_name: "Sitede ve meta etiketlerinde görünen ad.",
  site_url: "Kanonik üretim adresi. Sonunda eğik çizgi olmasın.",
  contact_email: "İletişim formu ve gizlilik metinlerinde kullanılır.",
  analytics_ga4_id: "G- ile başlayan GA4 ölçüm kimliği.",
  adsense_client_id: "ca-pub- ile başlayan AdSense yayıncı kimliği.",
  h5_enabled: "H5 sağlayıcısı için ayrılmış anahtar; şu an AdSense yerleşimleri kullanılıyor.",
  maintenance: "Bakım modu (true/false). Açıkken ziyaretçilere bakım ekranı gösterilir.",
};

type FormState = { key: string; value: string };

const emptyForm: FormState = { key: "", value: "" };

export function AdminSettings() {
  const [settings, setSettings] = useState<Setting[]>([]);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminFetch<{ items: Setting[] }>("/admin/settings");
      setSettings(data.items);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Ayarlar yüklenemedi");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function startNew() {
    setForm(emptyForm);
    setEditing(false);
    setNotice(null);
    setError(null);
  }

  function startEdit(setting: Setting) {
    setForm({ key: setting.key, value: setting.value });
    setEditing(true);
    setNotice(null);
    setError(null);
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await adminFetch("/admin/settings", {
        method: "PUT",
        body: JSON.stringify({ key: form.key.trim(), value: form.value }),
      });
      setNotice("Ayar kaydedildi.");
      await load();
      if (!editing) setForm(emptyForm);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Ayar kaydedilemedi");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Ayarlar"
        description="Site adı, iletişim, analitik ve reklam kimlikleri. Değerler API veritabanında saklanır; yayın ortamında site yapılandırmasına aktarılır."
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={load} disabled={loading}>
              <RefreshCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
              Yenile
            </Button>
            <Button size="sm" onClick={startNew}>
              <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
              Yeni ayar
            </Button>
          </>
        }
      />

      {error && <AdminNotice tone="error">{error}</AdminNotice>}
      {notice && <AdminNotice tone="success">{notice}</AdminNotice>}

      <div className="grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
        <Card>
          <CardHeader>
            <CardTitle>Site ayarları</CardTitle>
            <CardDescription>
              {loading ? "Yükleniyor…" : `${settings.length} anahtar`}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {loading &&
              Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="h-16 rounded-md bg-secondary/40" />
              ))}
            {!loading && settings.length === 0 && (
              <p className="py-10 text-center text-sm text-muted-foreground">Henüz ayar yok.</p>
            )}
            {!loading &&
              settings.map((setting) => (
                <button
                  key={setting.key}
                  type="button"
                  onClick={() => startEdit(setting)}
                  className="w-full rounded-md border border-border px-3 py-3 text-left transition-colors hover:bg-secondary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-foreground">{setting.key}</span>
                    <Badge variant="outline" className="font-mono text-[9px]">
                      {setting.value ? "dolu" : "boş"}
                    </Badge>
                  </div>
                  <p className="mt-1 break-all font-mono text-xs text-muted-foreground">
                    {setting.value || "(boş)"}
                  </p>
                  <p className="mt-1 text-[10px] text-muted-foreground">
                    {hints[setting.key] ?? "Özel anahtar"} · {formatDateTime(setting.updatedAt)}
                  </p>
                </button>
              ))}
          </CardContent>
        </Card>

        <Card className="self-start">
          <CardHeader>
            <CardTitle>{editing ? "Ayarı düzenle" : "Yeni ayar"}</CardTitle>
            <CardDescription>
              Aynı anahtar tekrar kaydedilirse mevcut değer güncellenir.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="setting-key">Anahtar</Label>
                <Input
                  id="setting-key"
                  value={form.key}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, key: event.target.value }))
                  }
                  placeholder="site_name"
                  pattern="[a-z0-9_]+"
                  disabled={editing}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="setting-value">Değer</Label>
                <Textarea
                  id="setting-value"
                  value={form.value}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, value: event.target.value }))
                  }
                  placeholder="OyunKöşe"
                  className="min-h-28 font-mono text-xs"
                  maxLength={4000}
                />
              </div>
              <div className="flex items-center gap-2">
                <Button type="submit" size="sm" disabled={saving}>
                  <Save className="h-3.5 w-3.5" strokeWidth={1.5} />
                  {saving ? "Kaydediliyor…" : "Kaydet"}
                </Button>
                {editing && (
                  <Button type="button" variant="ghost" size="sm" onClick={startNew}>
                    Vazgeç
                  </Button>
                )}
              </div>
            </form>

            <div className="mt-5 flex items-start gap-2 rounded-md border border-border bg-background px-3 py-2.5 text-[11px] leading-5 text-muted-foreground">
              <Settings className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
              <p>
                Üretimde hassas değerler için ortam değişkenlerini tercih et. Bu paneldeki
                değerler yalnızca yetkili kullanıcılar tarafından okunabilir.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
