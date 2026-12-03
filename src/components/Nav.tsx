import Link from "next/link";
import { CornerMark } from "./CornerMark";
import { MobileNav } from "./MobileNav";
import { RandomGameButton } from "./RandomGameButton";
import { Search } from "lucide-react";

const links = [
  { href: "/oyunlar", label: "Oyunlar" },
  { href: "/kategoriler", label: "Kategoriler" },
  { href: "/liderlik", label: "Liderlik" },
  { href: "/hakkimizda", label: "Hakkında" },
];

export function Nav({ siteName }: { siteName: string }) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex h-16 max-w-content items-center gap-6 px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5"
          aria-label={`${siteName} ana sayfa`}
        >
          <CornerMark className="h-6 w-6 text-primary" />
          <span className="font-display text-lg font-medium tracking-tight">{siteName}</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Ana menü">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <Link
            href="/ara"
            aria-label="Oyun ara"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <Search className="h-4 w-4" strokeWidth={1.5} />
          </Link>
          <RandomGameButton />
          <MobileNav links={links} />
        </div>
      </div>
    </header>
  );
}
