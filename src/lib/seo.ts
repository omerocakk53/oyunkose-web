import { cache } from "react";
import type { Metadata } from "next";
import { getSiteSettings } from "./settings";
import { site } from "./site";

export type SeoPage = {
  path: string;
  title: string;
  description: string;
  ogImage: string | null;
  noindex: boolean;
};

export type SeoRedirect = {
  from: string;
  to: string;
  statusCode: number;
};

type SeoResponse = {
  pages?: SeoPage[];
  redirects?: SeoRedirect[];
};

const emptySeo: SeoResponse = { pages: [], redirects: [] };

async function fetchSeoData(): Promise<SeoResponse> {
  try {
    const response = await fetch(`${site.apiUrl}/api/v1/seo`, {
      next: { revalidate: 60 },
    });
    if (!response.ok) return emptySeo;

    const data = (await response.json()) as SeoResponse;
    return {
      pages: data.pages ?? [],
      redirects: data.redirects ?? [],
    };
  } catch {
    return emptySeo;
  }
}

export const getSeoData = cache(fetchSeoData);

export async function getSeoPage(path: string) {
  const data = await getSeoData();
  return data.pages?.find((page) => page.path === path);
}

type MetadataFallback = {
  title: string;
  description: string;
  canonical?: string;
  noindex?: boolean;
  ogImage?: string | null;
};

export async function metadataFor(path: string, fallback: MetadataFallback): Promise<Metadata> {
  const [seo, settings] = await Promise.all([getSeoPage(path), getSiteSettings()]);
  const canonical = fallback.canonical ?? path;
  const title = seo?.title ?? fallback.title;
  const fullTitle = seo ? title : `${title} | ${settings.siteName}`;
  const description = seo?.description ?? fallback.description;
  const noindex = seo?.noindex ?? fallback.noindex ?? false;
  const image = seo?.ogImage ?? fallback.ogImage ?? undefined;

  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical },
    robots: noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      title: fullTitle,
      description,
      type: "website",
      locale: "tr_TR",
      siteName: settings.siteName,
      url: `${settings.siteUrl}${canonical === "/" ? "" : canonical}`,
      ...(image ? { images: [image] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      ...(image ? { images: [image] } : {}),
    },
  };
}
