import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function SiteNotFound() {
  return (
    <div className="mx-auto max-w-content px-6 py-24">
      <p className="font-mono text-[10px] text-muted-foreground">404 · BULUNAMADI</p>
      <h1 className="mt-3 text-3xl font-medium tracking-tight sm:text-4xl">Bu köşe boş.</h1>
      <p className="mt-3 max-w-md text-sm leading-7 text-muted-foreground">
        Aradığın sayfa taşınmış veya hiç var olmamış olabilir. Kataloğa dönüp
        oyunlardan birini deneyebilirsin.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/oyunlar">Oyunlara dön</Link>
        </Button>
        <Button variant="secondary" asChild>
          <Link href="/">Ana sayfa</Link>
        </Button>
      </div>
    </div>
  );
}
