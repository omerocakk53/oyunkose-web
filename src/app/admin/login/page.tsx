"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { hasAdminSession, loginAdmin } from "@/lib/admin-api";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (hasAdminSession()) router.replace("/admin");
  }, [router]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await loginAdmin(email.trim(), password);
      router.replace("/admin");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Giriş yapılamadı");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[1.05fr_0.95fr]">
      <div className="hidden flex-col justify-between border-r border-border bg-card p-10 lg:flex">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="grid h-7 w-7 grid-cols-2 gap-0.5" aria-hidden="true">
            <span className="rounded-[1px] bg-primary" />
            <span className="rounded-[1px] border border-foreground/30" />
            <span className="rounded-[1px] border border-foreground/30" />
            <span className="rounded-[1px] border border-foreground/30" />
          </span>
          <span className="text-sm font-medium tracking-tight">OyunKöşe</span>
        </Link>

        <div className="max-w-md">
          <p className="font-mono text-[10px] text-muted-foreground">YÖNETİM PANELİ</p>
          <p className="mt-4 text-2xl font-medium leading-snug tracking-tight text-foreground">
            Oyunları, SEO&apos;yu, reklamları ve trafiği tek yerden yönet.
          </p>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            Bu panel yalnızca yetkili hesaplar içindir. Oturum belirteçleri tarayıcıda
            saklanır; paylaşılan cihazlarda çıkış yapmayı unutma.
          </p>
        </div>

        <p className="font-mono text-[10px] text-muted-foreground">
          OYUNKÖŞE · YÖNETİM v0.1
        </p>
      </div>

      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <Link
            href="/"
            className="mb-8 inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground lg:hidden"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
            Siteye dön
          </Link>

          <span className="flex h-10 w-10 items-center justify-center rounded-md border border-border bg-card text-muted-foreground">
            <KeyRound className="h-4 w-4" strokeWidth={1.5} />
          </span>
          <p className="mt-5 font-mono text-[10px] text-muted-foreground">YÖNETİM GİRİŞİ</p>
          <h1 className="mt-2 text-2xl font-medium tracking-tight text-foreground">
            Panele giriş
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Devam etmek için yönetici hesabınla giriş yap.
          </p>

          <form onSubmit={onSubmit} className="mt-7 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">E-posta</Label>
              <Input
                id="email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="admin@oyunkose.local"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Şifre</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                required
                minLength={6}
              />
            </div>

            {error && (
              <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-foreground" role="alert">
                {error}
              </p>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Giriş yapılıyor…" : "Giriş yap"}
            </Button>
          </form>

          {process.env.NODE_ENV !== "production" && (
            <div className="mt-5 rounded-md border border-border bg-card px-4 py-3">
              <p className="font-mono text-[10px] text-muted-foreground">DEMO HESABI</p>
              <p className="mt-1 text-xs text-muted-foreground">
                admin@oyunkose.local · oyunkose-dev
              </p>
            </div>
          )}

          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
            Siteye dön
          </Link>
        </div>
      </div>
    </div>
  );
}
