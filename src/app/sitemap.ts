import type { MetadataRoute } from "next";
import { getCatalog } from "@/lib/catalog";
import { getSiteSettings } from "@/lib/settings";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ games, categories }, settings] = await Promise.all([
    getCatalog(),
    getSiteSettings(),
  ]);
  const base = settings.siteUrl;
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: base, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${base}/oyunlar`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/kategoriler`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/liderlik`, lastModified: now, changeFrequency: "hourly", priority: 0.7 },
    { url: `${base}/hakkimizda`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${base}/gizlilik`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/iletisim`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = categories.map((category) => ({
    url: `${base}/kategori/${category.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const gameRoutes: MetadataRoute.Sitemap = games.map((game) => ({
    url: `${base}/oyun/${game.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...categoryRoutes, ...gameRoutes];
}
