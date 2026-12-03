import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { GameIcon } from "@/components/GameIcon";
import { getCatalog } from "@/lib/catalog";
import { metadataFor } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return metadataFor("/kategoriler", {
    title: "Kategoriler",
    description:
      "OyunKöşe kategorileri: klasik, arcade, zeka, hız, bulmaca ve strateji. Oyunları türüne göre keşfet.",
  });
}

export default async function CategoriesPage() {
  const { games, categories } = await getCatalog();

  return (
    <div className="mx-auto max-w-content px-6 py-14">
      <p className="font-mono text-[10px] text-muted-foreground">KEŞİF · KATEGORİLER</p>
      <h1 className="mt-3 text-3xl font-medium tracking-tight sm:text-4xl">Kategoriler</h1>
      <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
        Ne kadar zamanın olduğuna göre seç. Her kategori kısa turlu oyunlardan oluşur.
      </p>

      <div className="mt-8 grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2">
        {categories.map((category) => {
          const list = games.filter((game) => game.categories.includes(category.slug));
          return (
            <Link
              key={category.slug}
              href={`/kategori/${category.slug}`}
              className="group flex flex-col justify-between gap-6 bg-background p-6 transition-colors hover:bg-secondary/50"
            >
              <div className="flex items-start justify-between gap-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-md border border-border bg-card text-muted-foreground">
                  <GameIcon name={category.icon} className="h-4 w-4" />
                </span>
                <span className="font-mono text-[10px] tabular text-muted-foreground">
                  {String(list.length).padStart(2, "0")} OYUN
                </span>
              </div>

              <div>
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-lg font-medium text-foreground">{category.name}</h2>
                  <ArrowUpRight
                    className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-primary"
                    strokeWidth={1.5}
                  />
                </div>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  {category.description}
                </p>
                <p className="mt-4 truncate text-xs text-muted-foreground">
                  {list.map((game) => game.title).join(" · ")}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
