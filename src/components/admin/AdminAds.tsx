"use client";

import { useCallback, useEffect, useState } from "react";
import { Megaphone, Plus, RefreshCcw, Save } from "lucide-react";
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
import { adminFetch, formatDate } from "@/lib/admin-api";
import { AdminNotice, AdminPageHeader } from "./AdminPageHeader";

type AdPlacement = {
  id: string;
  key: string;
  label: string;
  provider: "ADSENSE" | "H5" | "HOUSE" | string;
  slotId: string | null;
  format: string;
  enabled: boolean;
  notes: string | null;
  updatedAt: string;
};

type FormState = {
  key: string;
  label: string;
  provider: "ADSENSE" | "H5" | "HOUSE";
  slotId: string;
  format: string;
  enabled: boolean;
  notes: string;
};

const emptyForm: FormState = {
  key: "",
  label: "",
  provider: "ADSENSE",
  slotId: "",
  format: "display",
  enabled: false,
  notes: "",
};

export function AdminAds() {
  const [placements, setPlacements] = useState<AdPlacement[]>([]);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminFetch<{ items: AdPlacement[] }>("/admin/ads");
      setPlacements(data.items);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Reklam yerleşimleri yüklenemedi");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function startNew() {
    setForm(emptyForm);
    setEditingKey(null);
    setNotice(null);
    setError(null);
  }

  function startEdit(placement: AdPlacement) {
    setForm({
      key: placement.key,
      label: placement.label,
      provider: placement.provider as FormState["provider"],
      slotId: placement.slotId ?? "",
      format: placement.format,
      enabled: placement.enabled,
      notes: placement.notes ?? "",
    });
    setEditingKey(placement.key);
    setNotice(null);
    setError(null);
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const payload = {
        key: form.key.trim(),
        label: form.label.trim(),
        provider: form.provider,
        slotId: form.slotId.trim() || undefined,
        format: form.format.trim() || "display",
        enabled: form.enabled,
        notes: form.notes.trim() || undefined,
      };

      if (editingKey) {
        await adminFetch(`/admin/ads/${editingKey}`, {
          method: "PUT",
          body: JSON.stringify({
            label: payload.label,
            provider: payload.provider,
            slotId: payload.slotId,
            format: payload.format,
            enabled: payload.enabled,
            notes: payload.notes,
          }),
        });
        setNotice("Reklam yerleşimi güncellendi.");
      } else {
        await adminFetch("/admin/ads", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setNotice("Reklam yerleşimi oluşturuldu.");
      }

      await load();
      setForm(emptyForm);
      setEditingKey(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Reklam yerleşimi kaydedilemedi");
    } finally {
      setSaving(false);
    }
  }

  const enabledCount = placements.filter((placement) => placement.enabled).length;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Reklamlar"
        description="Google AdSense ve diğer reklam yerleşimlerini yönet. Slot kimlikleri boşsa reklam yuvası basılmaz."
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={load} disabled={loading}>
              <RefreshCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
              Yenile
            </Button>
            <Button size="sm" onClick={startNew}>
              <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
              Yeni yerleşim
            </Button>
          </>
        }
      />

      {error && <AdminNotice tone="error">{error}</AdminNotice>}
      {notice && <AdminNotice tone="success">{notice}</AdminNotice>}

      <div className="grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Yerleşimler</CardTitle>
              <CardDescription>
                {loading
                  ? "Yükleniyor…"
                  : `${placements.length} yerleşim · ${enabledCount} aktif`}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {loading &&
                Array.from({ length: 5 }).map((_, index) => (
                  <div key={index} className="h-20 rounded-md bg-secondary/40" />
                ))}

              {!loading && placements.length === 0 && (
                <p className="py-10 text-center text-sm text-muted-foreground">
                  Henüz reklam yerleşimi yok.
                </p>
              )}

              {!loading &&
                placements.map((placement) => (
                  <button
                    key={placement.id}
                    type="button"
                    onClick={() => startEdit(placement)}
                    className="w-full rounded-md border border-border px-3 py-3 text-left transition-colors hover:bg-secondary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs text-foreground">{placement.key}</span>
                      <Badge variant={placement.enabled ? "default" : "secondary"}>
                        {placement.enabled ? "Aktif" : "Kapalı"}
                      </Badge>
                      <Badge variant="outline" className="font-mono text-[9px]">
                        {placement.provider}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm text-foreground">{placement.label}</p>
                    <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                      {placement.format}
                      {placement.slotId ? ` · ${placement.slotId}` : " · slot yok"} ·{" "}
                      {formatDate(placement.updatedAt)}
                    </p>
                    {placement.notes && (
                      <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-muted-foreground">
                        {placement.notes}
                      </p>
                    )}
                  </button>
                ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>AdSense kontrol listesi</CardTitle>
              <CardDescription>
                Yayına almadan önce bu maddeleri doğrula.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-xs leading-5 text-muted-foreground">
              <p>· Yayıncı kimliği ve slot kimlikleri gerçek AdSense hesabından girilmeli.</p>
              <p>· <code className="font-mono">ads.txt</code> dosyası yayıncı kimliğiyle güncellenmeli.</p>
              <p>· Onay öncesi reklamlar kapalı tutulmalı; onay sonrası kademeli açılmalı.</p>
              <p>· Tıklama teşvik edilmemeli, reklamlar içerikle karışmayacak şekilde yerleştirilmeli.</p>
              <p>· Gizlilik politikası, çerez bildirimi ve iletişim bilgileri yayında olmalı.</p>
            </CardContent>
          </Card>
        </div>

        <Card className="self-start">
          <CardHeader>
            <CardTitle>{editingKey ? "Yerleşimi düzenle" : "Yeni yerleşim"}</CardTitle>
            <CardDescription>
              {editingKey
                ? "Anahtar değiştirilemez; diğer alanları güncelleyebilirsin."
                : "Anahtar, sitedeki AdSlot bileşeninin kullandığı kimliktir."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="ad-key">Anahtar</Label>
                <Input
                  id="ad-key"
                  value={form.key}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, key: event.target.value }))
                  }
                  placeholder="home-inline"
                  pattern="[a-z0-9-]+"
                  disabled={Boolean(editingKey)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ad-label">Etiket</Label>
                <Input
                  id="ad-label"
                  value={form.label}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, label: event.target.value }))
                  }
                  placeholder="Ana sayfa içi"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="ad-provider">Sağlayıcı</Label>
                  <select
                    id="ad-provider"
                    value={form.provider}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        provider: event.target.value as FormState["provider"],
                      }))
                    }
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
                  >
                    <option value="ADSENSE">AdSense</option>
                    <option value="H5">H5</option>
                    <option value="HOUSE">Kendi reklamı</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ad-format">Format</Label>
                  <Input
                    id="ad-format"
                    value={form.format}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, format: event.target.value }))
                    }
                    placeholder="display"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ad-slot">Slot kimliği</Label>
                <Input
                  id="ad-slot"
                  value={form.slotId}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, slotId: event.target.value }))
                  }
                  placeholder="1234567890"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ad-notes">Notlar</Label>
                <Textarea
                  id="ad-notes"
                  value={form.notes}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, notes: event.target.value }))
                  }
                  placeholder="Yerleşim notu"
                  className="min-h-20"
                  maxLength={240}
                />
              </div>
              <div className="flex items-center justify-between gap-4 rounded-md border border-border px-3 py-2.5">
                <div>
                  <p className="text-sm text-foreground">Aktif</p>
                  <p className="text-xs text-muted-foreground">Kapalıysa slot basılmaz.</p>
                </div>
                <Switch
                  checked={form.enabled}
                  onCheckedChange={(checked) =>
                    setForm((current) => ({ ...current, enabled: checked }))
                  }
                  aria-label="Aktif"
                />
              </div>
              <div className="flex items-center gap-2">
                <Button type="submit" size="sm" disabled={saving}>
                  <Save className="h-3.5 w-3.5" strokeWidth={1.5} />
                  {saving ? "Kaydediliyor…" : "Kaydet"}
                </Button>
                {editingKey && (
                  <Button type="button" variant="ghost" size="sm" onClick={startNew}>
                    Vazgeç
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <Megaphone className="h-3.5 w-3.5" strokeWidth={1.5} />
        Reklam gelirini artırmak için önce içerik ve trafik kalitesini büyüt; politikaya aykırı
        yerleşimler hesabı riske atar.
      </p>
    </div>
  );
}
