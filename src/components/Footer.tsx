import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { CornerMark } from "./CornerMark";
import { Separator } from "./ui/separator";
import { categories } from "@/data/games";
import { site } from "@/lib/site";

const siteLinks = [
  { href: "/oyunlar", label: "Tüm oyunlar" },
  { href: "/kategoriler", label: "Kategoriler" },
  { href: "/liderlik", label: "Liderlik" },
  { href: "/ara", label: "Arama" },
];

const legalLinks = [
  { href: "/hakkimizda", label: "Hakkımızda" },
  { href: "/gizlilik", label: "Gizlilik ve çerezler" },
  { href: "/iletisim", label: "İletişim" },
  { href: "/admin", label: "Yönetim" },
];

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.75" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Footer({ siteName }: { siteName: string }) {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto max-w-content px-6 py-12">
        <div className="grid gap-10 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div className="max-w-sm">
            <Link href="/" className="flex items-center gap-2.5">
              <CornerMark className="h-6 w-6 text-primary" />
              <span className="font-display text-lg font-medium tracking-tight">{siteName}</span>
            </Link>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">
              Kısa molalarda oynanan, indirme ve üyelik istemeyen tarayıcı oyunları.
              Skorlar cihazında kalır.
            </p>
            <p className="mt-4 text-xs text-muted-foreground">
              Tasarım yönü:{" "}
              <a
                href="https://github.com/heydamir/unslop"
                className="text-foreground/70 underline-offset-4 hover:text-primary hover:underline"
                target="_blank"
                rel="noreferrer"
              >
                unslop
              </a>{" "}
              (CC BY 4.0).
            </p>
          </div>

          <div>
            <h3 className="text-xs font-medium text-foreground">Oyunlar</h3>
            <ul className="mt-3 space-y-2">
              {categories.map((category) => (
                <li key={category.slug}>
                  <Link
                    href={`/kategori/${category.slug}`}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-medium text-foreground">Site</h3>
            <ul className="mt-3 space-y-2">
              {siteLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-medium text-foreground">Kurumsal</h3>
            <ul className="mt-3 space-y-2">
              {legalLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col gap-4 rounded-lg border border-border bg-card px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-mono text-[10px] text-muted-foreground">TASARIM VE GELİŞTİRME</p>
            <p className="mt-1 text-sm text-foreground">{site.firm.name}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {siteName}&apos;yi tasarlayıp geliştirdik. Proje ve iş birliği için ulaşabilirsin.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href={site.firm.instagramUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={`${site.firm.shortName} Instagram`}
              className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <InstagramIcon className="h-3.5 w-3.5" />@{site.firm.instagramHandle}
            </a>
            <a
              href={site.firm.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={`${site.firm.name} WhatsApp`}
              className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.5} />
              WhatsApp · {site.firm.whatsappDisplay}
            </a>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {siteName}. Oyunlar özgün olarak geliştirilir.</p>
          <p>Reklamlar içerikten sonra yüklenir. Gizlilik sayfasında ayrıntılar var.</p>
        </div>
      </div>
    </footer>
  );
}
