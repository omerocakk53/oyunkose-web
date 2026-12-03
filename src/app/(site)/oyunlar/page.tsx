import type { Metadata } from "next";
import Link from "next/link";
import { GameCard } from "@/components/GameCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getCatalog } from "@/lib/catalog";
import { metadataFor } from "@/lib/seo";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  return metadataFor("/oyunlar", {
    title: "Tüm oyunlar",
    description:
      "OyunKöşe kataloğundaki tüm ücretsiz tarayıcı oyunları. Klasik, arcade, zeka, hız ve bulmaca kategorileri.",
  });
}

export default async function GamesPage({
  searchParams,
}: {
  searchParams: { kategori?: string };
}) {
  const { games, categories } = await getCatalog();
  const active = searchParams.kategori
    ? categories.find((category) => category.slug === searchParams.kategori)
    : undefined;
  const list = active
    ? games.filter((game) => game.categories.includes(active.slug))
    : games;

  return (
    <div className="mx-auto max-w-content px-6 py-14">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="font-mono text-[10px] text-muted-foreground">
            KATALOG · {String(list.length).padStart(2, "0")} OYUN
          </p>
          <h1 className="mt-3 text-3xl font-medium tracking-tight sm:text-4xl">
            {active ? active.name : "Tüm oyunlar"}
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            {active
              ? active.description
              : "Kısa molalarda oynanan, indirme istemeyen oyunlar. Bir kategori seç veya doğrudan bir oyuna gir."}
          </p>
        </div>

        <form action="/ara" className="flex w-full max-w-xs gap-2">
          <Input name="q" placeholder="Oyun ara" aria-label="Oyun ara" />
          <Button type="submit" variant="secondary">
            Ara
          </Button>
        </form>
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        <Link
          href="/oyunlar"
          className={cn(
            "rounded-md border px-3 py-1.5 text-xs transition-colors",
            !active
              ? "border-primary/40 bg-primary/10 text-primary"
              : "border-border text-muted-foreground hover:bg-secondary hover:text-foreground",
          )}
        >
          Tümü
        </Link>
        {categories.map((category) => (
          <Link
            key={category.slug}
            href={`/oyunlar?kategori=${category.slug}`}
            className={cn(
              "rounded-md border px-3 py-1.5 text-xs transition-colors",
              active?.slug === category.slug
                ? "border-primary/40 bg-primary/10 text-primary"
                : "border-border text-muted-foreground hover:bg-secondary hover:text-foreground",
            )}
          >
            {category.name}
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((game) => (
          <GameCard key={game.slug} game={game} />
        ))}
      </div>
    </div>
  );
}
