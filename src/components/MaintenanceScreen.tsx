import Link from "next/link";
import { CornerMark } from "./CornerMark";

export function MaintenanceScreen({ siteName }: { siteName: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="w-full max-w-md border border-border bg-card p-8">
        <div className="flex items-center gap-2.5">
          <CornerMark className="h-6 w-6 text-primary" />
          <span className="font-display text-lg font-medium tracking-tight">{siteName}</span>
        </div>
        <p className="mt-8 font-mono text-[10px] text-muted-foreground">KISA BAKIM</p>
        <h1 className="mt-3 text-2xl font-medium tracking-tight text-foreground">
          Birkaç dakika içinde döneceğiz.
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Oyunlar ve skor tablosu şu anda güncelleniyor. Bu sırada cihazındaki
          rekorlar silinmez.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <a
            href="https://www.instagram.com/eyecatching_programing/"
            target="_blank"
            rel="noreferrer"
            className="rounded-md border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            Instagram
          </a>
          <a
            href="https://wa.me/905319915684"
            target="_blank"
            rel="noreferrer"
            className="rounded-md border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            WhatsApp
          </a>
          <Link
            href="/admin"
            className="rounded-md border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            Yönetim
          </Link>
        </div>
      </div>
    </div>
  );
}
