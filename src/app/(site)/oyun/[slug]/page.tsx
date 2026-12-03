import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock, Gamepad2, Keyboard, ShieldCheck, Smartphone } from "lucide-react";
import { AdSlot } from "@/components/AdSlot";
import { GameFrame } from "@/components/GameFrame";
import { GameIcon } from "@/components/GameIcon";
import { Badge } from "@/components/ui/badge";
import { categoryName } from "@/data/games";
import { getCatalog, relatedGamesFrom } from "@/lib/catalog";
import { metadataFor } from "@/lib/seo";
import { getSiteSettings } from "@/lib/settings";

export async function generateStaticParams() {
  const { games } = await getCatalog();
  return games.map((game) => ({ slug: game.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const { games } = await getCatalog();
  const game = games.find((item) => item.slug === params.slug);
  if (!game) return { title: "Oyun bulunamadı" };

  return metadataFor(`/oyun/${game.slug}`, {
    title: game.title,
    description: game.description,
    canonical: `/oyun/${game.slug}`,
  });
}

export default async function GamePage({ params }: { params: { slug: string } }) {
  const [{ games }, settings] = await Promise.all([getCatalog(), getSiteSettings()]);
  const game = games.find((item) => item.slug === params.slug);
  if (!game || !game.published) notFound();

  const related = relatedGamesFrom(game, games);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "VideoGame",
    name: game.title,
    description: game.description,
    url: `${settings.siteUrl}/oyun/${game.slug}`,
    genre: game.categories.map(categoryName),
    gamePlatform: "Web browser",
    applicationCategory: "Game",
    operatingSystem: "Any",
    inLanguage: "tr-TR",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "TRY",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="mx-auto max-w-content px-6 py-10">
        <nav className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-foreground">
            Ana sayfa
          </Link>
          <span>/</span>
          <Link href="/oyunlar" className="hover:text-foreground">
            Oyunlar
          </Link>
          <span>/</span>
          <span className="text-foreground">{game.title}</span>
        </nav>

        <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap gap-2">
              {game.categories.map((category) => (
                <Link
                  key={category}
                  href={`/kategori/${category}`}
                  className="rounded-md border border-border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  {categoryName(category)}
                </Link>
              ))}
            </div>
            <h1 className="mt-3 text-3xl font-medium tracking-tight sm:text-4xl">{game.title}</h1>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">{game.tagline}</p>
          </div>

          <div className="flex items-center gap-3 font-mono text-[10px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" strokeWidth={1.5} />
              {game.difficulty}
            </span>
            <span className="text-border">·</span>
            <span className="inline-flex items-center gap-1.5">
              {game.orientation === "portrait" ? (
                <Smartphone className="h-3.5 w-3.5" strokeWidth={1.5} />
              ) : (
                <Gamepad2 className="h-3.5 w-3.5" strokeWidth={1.5} />
              )}
              {game.orientation === "portrait" ? "dikey" : "yatay"}
            </span>
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div>
            <GameFrame
              slug={game.slug}
              title={game.title}
              src={game.embedPath}
              orientation={game.orientation}
            />

            <AdSlot placement="game_below" className="mt-6" />

            <div className="mt-10 space-y-8">
              <section>
                <h2 className="text-lg font-medium text-foreground">Hakkında</h2>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">{game.description}</p>
              </section>

              <section>
                <h2 className="text-lg font-medium text-foreground">Nasıl oynanır</h2>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">{game.howToPlay}</p>
              </section>

              <section>
                <h2 className="text-lg font-medium text-foreground">İpuçları</h2>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">{game.tips}</p>
              </section>
            </div>
          </div>

          <aside className="space-y-6">
            <div className="rounded-lg border border-border bg-card p-5">
              <h2 className="text-sm font-medium text-foreground">Oyun bilgisi</h2>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-muted-foreground">Zorluk</dt>
                  <dd className="text-foreground">{game.difficulty}</dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-muted-foreground">Yön</dt>
                  <dd className="text-foreground">
                    {game.orientation === "portrait" ? "Dikey" : "Yatay"}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-muted-foreground">Kategori</dt>
                  <dd className="text-right text-foreground">
                    {game.categories.map(categoryName).join(", ")}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 border-t border-border pt-4">
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Keyboard className="h-3.5 w-3.5" strokeWidth={1.5} />
                  Kontroller
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {game.controls.map((control) => (
                    <Badge key={control} variant="outline">
                      {control}
                    </Badge>
                  ))}
                </div>
              </div>

              <p className="mt-5 flex items-start gap-2 border-t border-border pt-4 text-xs leading-5 text-muted-foreground">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                Bu oyun OyunKöşe için özgün olarak geliştirildi; üçüncü taraf lisansı yok.
              </p>
            </div>

            {related.length > 0 && (
              <div className="rounded-lg border border-border bg-card p-5">
                <h2 className="text-sm font-medium text-foreground">Benzer oyunlar</h2>
                <div className="mt-4 space-y-3">
                  {related.map((item) => (
                    <Link
                      key={item.slug}
                      href={`/oyun/${item.slug}`}
                      className="group flex items-center gap-3"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-background text-muted-foreground">
                        <GameIcon name={item.icon} className="h-3.5 w-3.5" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm text-foreground group-hover:text-primary">
                          {item.title}
                        </span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {item.tagline}
                        </span>
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <AdSlot placement="game_sidebar" />
          </aside>
        </div>
      </div>
    </>
  );
}
