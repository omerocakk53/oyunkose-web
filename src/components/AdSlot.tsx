"use client";

import { useEffect, useState } from "react";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

type AdPlacement = {
  key: string;
  label: string;
  provider: string;
  slotId: string | null;
  format: string;
};

type PublicSetting = {
  key: string;
  value: string;
};

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

let adsPromise: Promise<{ placements: AdPlacement[]; clientId: string }> | null = null;

function loadAdsData() {
  if (!adsPromise) {
    adsPromise = Promise.all([
      fetch(`${site.apiUrl}/api/v1/ads`, { cache: "no-store" })
        .then((response) => (response.ok ? response.json() : { items: [] }))
        .then((data: { items?: AdPlacement[] }) => data.items ?? [])
        .catch(() => []),
      fetch(`${site.apiUrl}/api/v1/settings`, { cache: "no-store" })
        .then((response) => (response.ok ? response.json() : { items: [] }))
        .then((data: { items?: PublicSetting[] }) => data.items ?? [])
        .catch(() => []),
    ]).then(([placements, settings]) => {
      const clientId =
        settings.find((setting) => setting.key === "adsense_client_id")?.value.trim() ||
        site.adsenseClient;

      return { placements, clientId };
    });
  }

  return adsPromise;
}

export function AdSlot({
  placement,
  className,
  format = "auto",
}: {
  placement: string;
  className?: string;
  format?: string;
}) {
  const [data, setData] = useState<AdPlacement | null>(null);
  const [clientId, setClientId] = useState(site.adsenseClient);

  useEffect(() => {
    let alive = true;
    loadAdsData().then((result) => {
      if (!alive) return;
      setClientId(result.clientId);
      setData(result.placements.find((item) => item.key === placement) ?? null);
    });

    return () => {
      alive = false;
    };
  }, [placement]);

  useEffect(() => {
    if (!clientId || !data?.slotId || data.provider !== "ADSENSE") return;

    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
    } catch {
      // The page never depends on ad rendering.
    }
  }, [clientId, data]);

  if (!clientId || !data?.slotId || data.provider !== "ADSENSE") return null;

  return (
    <div className={cn("min-h-[90px] w-full", className)} data-ad-placement={placement}>
      <ins
        className="adsbygoogle block"
        data-ad-client={clientId}
        data-ad-slot={data.slotId}
        data-ad-format={data.format || format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
