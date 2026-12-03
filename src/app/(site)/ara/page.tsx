import type { Metadata } from "next";
import Link from "next/link";
import { GameCard } from "@/components/GameCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getCatalog, searchCatalog } from "@/lib/catalog";
import { metadataFor } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return metadataFor("/ara", {
    title: "Arama",
    description: "OyunKöşe kataloğunda oyun ara.",
    noindex: true,
  });
}

export default async function SearchPage({ searchParams }: { searchParams: { q?: string } }) {
  const { games, categories } = await getCatalog();
  const query = searchParams.q?.trim() ?? "";
  const results = searchCatalog(games, query);

  return (
    <div className="mx-auto max-w-content px-6 py-14">
      <p className="font-mono text-[10px] text-muted-foreground">ARAMA</p>
      <h1 className="mt-3 text-3xl font-medium tracking-tight sm:text-4xl">Oyun ara</h1>
      <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
        Oyun adı, kategori veya etiket yaz. Sonuçlar için Enter'a bas.
      </p>

      <form action="/ara" className="mt-6 flex w-full max-w-lg gap-2">
        <Input
          name="q"
          defaultValue={query}
          placeholder="Örn. yılan, hafıza, arcade"
          aria-label="Oyun ara"
          autoFocus
        />
        <Button type="submit" variant="secondary">
          Ara
        </Button>
      </form>

      <p className="mt-6 font-mono text-[10px] text-muted-foreground">
        {query ? `"${query}" · ${results.length} SONUÇ` : `TÜM OYUNLAR · ${results.length}`}
      </p>

      {results.length > 0 ? (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((game) => (
            <GameCard key={game.slug} game={game} />
          ))}
        </div>
      ) : (
        <div className="mt-4 rounded-lg border border-border bg-card px-6 py-16 text-center">
          <p className="text-sm text-muted-foreground">
            Bu aramaya uygun oyun yok. Bir kategori deneyebilirsin.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {categories.map((category) => (
              <Link
                key={category.slug}
                href={`/kategori/${category.slug}`}
                className="rounded-md border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                {category.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
