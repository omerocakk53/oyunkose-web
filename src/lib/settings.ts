import { cache } from "react";
import { site } from "./site";

export type SiteSettings = {
  siteName: string;
  siteUrl: string;
  contactEmail: string;
  analyticsId: string;
  adsenseClient: string;
  h5Enabled: boolean;
  maintenance: boolean;
};

type ApiSetting = {
  key: string;
  value: string;
};

type SettingsResponse = {
  items?: ApiSetting[];
};

const fallback: SiteSettings = {
  siteName: site.name,
  siteUrl: site.url,
  contactEmail: site.email,
  analyticsId: site.analyticsId,
  adsenseClient: site.adsenseClient,
  h5Enabled: false,
  maintenance: false,
};

function normalizeSiteUrl(value: string | undefined, fallbackUrl: string) {
  if (!value?.trim()) return fallbackUrl;

  try {
    const url = new URL(value.trim());
    url.pathname = url.pathname.replace(/\/+$/, "");
    return url.toString().replace(/\/$/, "");
  } catch {
    return fallbackUrl;
  }
}

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  try {
    const response = await fetch(`${site.apiUrl}/api/v1/settings`, {
      next: { revalidate: 60 },
    });
    if (!response.ok) return fallback;

    const data = (await response.json()) as SettingsResponse;
    const values = new Map((data.items ?? []).map((item) => [item.key, item.value]));

    return {
      siteName: values.get("site_name")?.trim() || fallback.siteName,
      siteUrl: normalizeSiteUrl(values.get("site_url"), fallback.siteUrl),
      contactEmail: values.get("contact_email")?.trim() || fallback.contactEmail,
      analyticsId: values.get("analytics_ga4_id")?.trim() || fallback.analyticsId,
      adsenseClient: values.get("adsense_client_id")?.trim() || fallback.adsenseClient,
      h5Enabled: values.get("h5_enabled") === "true",
      maintenance: values.get("maintenance") === "true",
    };
  } catch {
    return fallback;
  }
});
