import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Coffee,
  HardDrive,
  MousePointerClick,
  Trophy,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Cabinet } from "@/components/Cabinet";
import { GameCard } from "@/components/GameCard";
import { GameIcon } from "@/components/GameIcon";
import { LeaderboardPreview } from "@/components/LeaderboardPreview";
import { SectionHeading } from "@/components/SectionHeading";
import { RandomGameButton } from "@/components/RandomGameButton";
import { getCatalog } from "@/lib/catalog";
import { metadataFor } from "@/lib/seo";
import { getSiteSettings } from "@/lib/settings";
import { site } from "@/lib/site";

const steps = [
  {
    icon: Coffee,
    title: "Bir oyun seç",
    text: "Kategorilere göz at ya da rastgele düğmesine bas. Hepsi tarayıcıda açılır.",
  },
  {
    icon: MousePointerClick,
    title: "Bir tur at",
    text: "Klip yok, bekleme yok. Oyun ekranı açılır ve doğrudan başlarsın.",
  },
  {
    icon: HardDrive,
    title: "Skorunu sakla",
    text: "En iyi skorun bu cihazda kalır. İstersen genel tabloya da gönderilir.",
  },
];

export async function generateMetadata(): Promise<Metadata> {
  return metadataFor("/", {
    title: site.tagline,
    description: site.description,
  });
}

export default async function HomePage() {
  const [{ games, categories }, settings] = await Promise.all([
    getCatalog(),
    getSiteSettings(),
  ]);
  const showcase = [
    ...games.filter((game) => game.featured),
    ...games.filter((game) => !game.featured),
  ].slice(0, 5);
  const lead = showcase[0];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: settings.siteName,
    url: settings.siteUrl,
    inLanguage: "tr-TR",
    description: site.description,
    potentialAction: {
      "@type": "SearchAction",
      target: `${settings.siteUrl}/ara?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
    creator: {
      "@type": "Organization",
      name: site.firm.name,
      url: site.firm.instagramUrl,
      sameAs: [site.firm.instagramUrl],
      contactPoint: {
        "@type": "ContactPoint",
        telephone: site.firm.whatsapp,
        contactType: "customer service",
        availableLanguage: "Turkish",
      },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="mx-auto max-w-content px-6 pb-20 pt-16 sm:pt-20 lg:pb-28 lg:pt-28">
        <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="animate-fade-up">
            <p className="inline-flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              {games.length} oyun · {categories.length} kategori · üyelik yok
            </p>

            <h1 className="mt-6 max-w-xl text-4xl font-medium leading-[1.06] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Kısa bir mola.
              <br />
              Tek tıkla oyun.
            </h1>

            <p className="mt-6 max-w-md text-base leading-7 text-muted-foreground">
              İndirme yok, üyelik yok. Klasik, arcade ve zeka oyunlarından birini seç;
              bir tur at, skorunu cihazında sakla.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {lead ? (
                <Button size="lg" className="pixel-btn gap-2" asChild>
                  <Link href={`/oyun/${lead.slug}`}>
                    {lead.title} ile başla
                    <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                  </Link>
                </Button>
              ) : (
                <Button size="lg" className="pixel-btn gap-2" asChild>
                  <Link href="/oyunlar">
                    Oyunlara göz at
                    <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                  </Link>
                </Button>
              )}
              <Button size="lg" variant="secondary" asChild>
                <Link href="/oyunlar">Tüm oyunlar</Link>
              </Button>
            </div>

            <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-border pt-5">
              <div>
                <dt className="font-mono text-[10px] text-muted-foreground">OYUN</dt>
                <dd className="mt-1 font-mono text-lg tabular text-foreground">
                  {games.length}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] text-muted-foreground">KATEGORİ</dt>
                <dd className="mt-1 font-mono text-lg tabular text-foreground">
                  {categories.length}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] text-muted-foreground">ÜYELİK</dt>
                <dd className="mt-1 font-mono text-lg tabular text-primary">YOK</dd>
              </div>
            </dl>
          </div>

          <div className="animate-fade-up [animation-delay:120ms]">
            <Cabinet />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-content px-6 py-16">
        <SectionHeading
          title="Öne çıkanlar"
          description="Kısa bir molada oynanacak, ilk turda anlaşılan oyunlar."
          href="/oyunlar"
          linkLabel="Tüm oyunlar"
        />

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {showcase[0] ? (
            <div
              className={
                showcase.length === 1
                  ? "sm:col-span-2 lg:col-span-3"
                  : "sm:col-span-2 lg:col-span-2 lg:row-span-2"
              }
            >
              <GameCard game={showcase[0]} featured />
            </div>
          ) : null}
          {showcase.slice(1).map((game) => (
            <GameCard key={game.slug} game={game} />
          ))}
        </div>
      </section>

      <section id="kategoriler" className="border-y border-border bg-card/40">
        <div className="mx-auto max-w-content px-6 py-16">
          <SectionHeading
            title="Kategoriler"
            description="Ne kadar zamanın olduğuna göre seç. Hepsi tek ekranda oynanır."
          />

          <div className="mt-8 grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => {
              const count = games.filter((game) =>
                game.categories.includes(category.slug),
              ).length;

              return (
                <Link
                  key={category.slug}
                  href={`/kategori/${category.slug}`}
                  className="group flex items-start gap-4 bg-background p-5 transition-colors hover:bg-secondary/50"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border bg-card text-muted-foreground">
                    <GameIcon name={category.icon} className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-3">
                      <span className="text-sm font-medium text-foreground">{category.name}</span>
                      <span className="font-mono text-[10px] tabular text-muted-foreground">
                        {String(count).padStart(2, "0")}
                      </span>
                    </span>
                    <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                      {category.description}
                    </span>
                  </span>
                  <ArrowUpRight
                    className="mt-1 h-3.5 w-3.5 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
                    strokeWidth={1.5}
                  />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-content px-6 py-16">
        <SectionHeading
          title="Nasıl çalışır"
          description="Üç adım, tek ekran. Kayıt formu yok."
        />

        <div className="mt-8 grid gap-px overflow-hidden rounded-lg border border-border bg-border md:grid-cols-3">
          {steps.map((step, index) => (
            <div key={step.title} className="bg-background p-6">
              <div className="flex items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-md border border-border bg-card text-muted-foreground">
                  <step.icon className="h-4 w-4" strokeWidth={1.5} />
                </span>
                <span className="font-mono text-[10px] tabular text-muted-foreground">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
              <h3 className="mt-5 text-base font-medium text-foreground">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-content px-6 py-16">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <div>
            <SectionHeading
              title="Skorlar"
              description="En iyi skorlar cihazında kalır. Genel tablo ise API'den canlı gelir."
            />
            <p className="mt-4 max-w-sm text-sm leading-6 text-muted-foreground">
              Her oyun tur sonunda skorunu bildirir. Senin cihazındaki rekor ayrı
              tutulur; genel tabloya göndermek zorunlu değildir.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button variant="secondary" asChild>
                <Link href="/liderlik">
                  <Trophy className="h-4 w-4" strokeWidth={1.5} />
                  Liderlik tablosu
                </Link>
              </Button>
              <RandomGameButton label="Rastgele oyna" slugs={games.map((game) => game.slug)} />
            </div>
          </div>

          <LeaderboardPreview />
        </div>
      </section>

      <section className="mx-auto max-w-content px-6 pb-20">
        <div className="flex flex-col items-start justify-between gap-6 rounded-lg border border-border bg-card p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-medium text-foreground">Bir tur daha?</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Oyun seçmekle uğraşma; katalogdan rastgele birini aç.
            </p>
          </div>
          <RandomGameButton label="Rastgele oyun" slugs={games.map((game) => game.slug)} />
        </div>
      </section>
    </>
  );
}
