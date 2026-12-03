import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GameCard } from "@/components/GameCard";
import { getCatalog } from "@/lib/catalog";
import { metadataFor } from "@/lib/seo";
import { cn } from "@/lib/utils";

export async function generateStaticParams() {
  const { categories } = await getCatalog();
  return categories.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const { categories } = await getCatalog();
  const category = categories.find((item) => item.slug === params.slug);
  if (!category) return { title: "Kategori bulunamadı" };

  return metadataFor(`/kategori/${category.slug}`, {
    title: `${category.name} oyunları`,
    description: category.description,
    canonical: `/kategori/${category.slug}`,
  });
}

export default async function CategoryPage({ params }: { params: { slug: string } }) {
  const { games, categories } = await getCatalog();
  const category = categories.find((item) => item.slug === params.slug);
  if (!category) notFound();

  const list = games.filter((game) => game.categories.includes(category.slug));
  const otherCategories = categories.filter((item) => item.slug !== category.slug);

  return (
    <div className="mx-auto max-w-content px-6 py-14">
      <nav className="flex items-center gap-2 text-xs text-muted-foreground" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-foreground">
          Ana sayfa
        </Link>
        <span>/</span>
        <Link href="/kategoriler" className="hover:text-foreground">
          Kategoriler
        </Link>
        <span>/</span>
        <span className="text-foreground">{category.name}</span>
      </nav>

      <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="font-mono text-[10px] text-muted-foreground">
            KATEGORİ · {String(list.length).padStart(2, "0")} OYUN
          </p>
          <h1 className="mt-3 text-3xl font-medium tracking-tight sm:text-4xl">{category.name}</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            {category.description}
          </p>
        </div>
        <Link
          href="/oyunlar"
          className="text-sm text-muted-foreground transition-colors hover:text-primary"
        >
          Tüm kategoriler
        </Link>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((game) => (
          <GameCard key={game.slug} game={game} />
        ))}
      </div>

      <div className="mt-14 border-t border-border pt-6">
        <p className="font-mono text-[10px] text-muted-foreground">DİĞER KATEGORİLER</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {otherCategories.map((item) => (
            <Link
              key={item.slug}
              href={`/kategori/${item.slug}`}
              className={cn(
                "rounded-md border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
              )}
            >
              {item.name}
              <span className="ml-2 font-mono text-[10px] tabular">
                {String(games.filter((game) => game.categories.includes(item.slug)).length).padStart(2, "0")}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
