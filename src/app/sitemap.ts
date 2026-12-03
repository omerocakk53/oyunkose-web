import type { MetadataRoute } from "next";
import { categories, publishedGames } from "@/data/games";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: site.url, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${site.url}/oyunlar`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${site.url}/kategoriler`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${site.url}/liderlik`, lastModified: now, changeFrequency: "hourly", priority: 0.7 },
    { url: `${site.url}/hakkimizda`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${site.url}/gizlilik`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${site.url}/iletisim`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = categories.map((category) => ({
    url: `${site.url}/kategori/${category.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const gameRoutes: MetadataRoute.Sitemap = publishedGames.map((game) => ({
    url: `${site.url}/oyun/${game.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...categoryRoutes, ...gameRoutes];
}
