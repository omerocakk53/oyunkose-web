"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ExternalLink,
  Gamepad2,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  ScrollText,
  Search,
  Settings,
  Tags,
  TrendingUp,
  Trophy,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  clearAdminSession,
  getCurrentAdmin,
  hasAdminSession,
  type AdminUser,
} from "@/lib/admin-api";
import { Button } from "@/components/ui/button";

const groups = [
  {
    label: "Genel",
    items: [{ href: "/admin", label: "Genel bakış", icon: LayoutDashboard }],
  },
  {
    label: "İçerik",
    items: [
      { href: "/admin/oyunlar", label: "Oyunlar", icon: Gamepad2 },
      { href: "/admin/kategoriler", label: "Kategoriler", icon: Tags },
      { href: "/admin/skorlar", label: "Skorlar", icon: Trophy },
    ],
  },
  {
    label: "Büyüme",
    items: [
      { href: "/admin/seo", label: "SEO", icon: Search },
      { href: "/admin/trafik", label: "Trafik", icon: TrendingUp },
    ],
  },
  {
    label: "Gelir",
    items: [{ href: "/admin/reklamlar", label: "Reklamlar", icon: Megaphone }],
  },
  {
    label: "Sistem",
    items: [
      { href: "/admin/ayarlar", label: "Ayarlar", icon: Settings },
      { href: "/admin/denetim", label: "Denetim kaydı", icon: ScrollText },
    ],
  },
];

const titles: Record<string, string> = {
  "/admin": "Genel bakış",
  "/admin/oyunlar": "Oyunlar",
  "/admin/kategoriler": "Kategoriler",
  "/admin/skorlar": "Skorlar",
  "/admin/seo": "SEO",
  "/admin/trafik": "Trafik",
  "/admin/reklamlar": "Reklamlar",
  "/admin/ayarlar": "Ayarlar",
  "/admin/denetim": "Denetim kaydı",
};

function isActive(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toLocaleUpperCase("tr-TR"))
    .join("");
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [status, setStatus] = useState<"loading" | "ready">("loading");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let alive = true;

    if (!hasAdminSession()) {
      router.replace("/admin/login");
      return () => {
        alive = false;
      };
    }

    getCurrentAdmin()
      .then((current) => {
        if (!alive) return;
        setUser(current);
        setStatus("ready");
      })
      .catch(() => {
        if (!alive) return;
        clearAdminSession();
        router.replace("/admin/login");
      });

    return () => {
      alive = false;
    };
  }, [router]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  function logout() {
    clearAdminSession();
    router.replace("/admin/login");
  }

  if (status === "loading" || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-6">
        <div className="w-full max-w-sm space-y-3">
          <div className="h-4 w-24 rounded-sm bg-secondary" />
          <div className="h-8 w-48 rounded-sm bg-secondary" />
          <p className="text-sm text-muted-foreground">Oturum doğrulanıyor…</p>
        </div>
      </div>
    );
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center justify-between border-b border-border px-4">
        <Link href="/admin" className="flex items-center gap-2.5">
          <span className="grid h-6 w-6 grid-cols-2 gap-0.5" aria-hidden="true">
            <span className="rounded-[1px] bg-primary" />
            <span className="rounded-[1px] border border-foreground/30" />
            <span className="rounded-[1px] border border-foreground/30" />
            <span className="rounded-[1px] border border-foreground/30" />
          </span>
          <span className="text-sm font-medium tracking-tight">OyunKöşe</span>
          <span className="rounded-sm border border-border px-1.5 py-0.5 font-mono text-[9px] text-muted-foreground">
            YÖNETİM
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setMenuOpen(false)}
          className="rounded-md p-1 text-muted-foreground hover:bg-secondary hover:text-foreground lg:hidden"
          aria-label="Menüyü kapat"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Yönetim menüsü">
        {groups.map((group) => (
          <div key={group.label} className="mb-6">
            <p className="px-2 font-mono text-[10px] text-muted-foreground">{group.label}</p>
            <ul className="mt-2 space-y-0.5">
              {group.items.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors",
                        active
                          ? "bg-secondary text-foreground"
                          : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
                      )}
                      aria-current={active ? "page" : undefined}
                    >
                      <item.icon className="h-4 w-4" strokeWidth={1.5} />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-border p-3">
        <div className="flex items-center gap-3 rounded-md border border-border bg-background px-3 py-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary font-mono text-[11px] text-foreground">
            {initials(user.name)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm text-foreground">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>
        </div>
        <div className="mt-2 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
            Siteye dön
          </Link>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 px-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
            Çıkış
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 border-r border-border bg-card lg:block">
        {sidebar}
      </aside>

      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/60"
            aria-label="Menüyü kapat"
            onClick={() => setMenuOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-64 border-r border-border bg-card">
            {sidebar}
          </aside>
        </div>
      )}

      <div className="lg:pl-60">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-border bg-background px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon-sm"
              className="lg:hidden"
              onClick={() => setMenuOpen(true)}
              aria-label="Menüyü aç"
            >
              <Menu className="h-4 w-4" />
            </Button>
            <div>
              <p className="font-mono text-[10px] text-muted-foreground">YÖNETİM</p>
              <p className="text-sm font-medium text-foreground">
                {titles[pathname] ?? "OyunKöşe"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="hidden items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground sm:inline-flex"
            >
              <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
              Siteyi aç
            </Link>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary font-mono text-[11px] text-foreground">
              {initials(user.name)}
            </span>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
