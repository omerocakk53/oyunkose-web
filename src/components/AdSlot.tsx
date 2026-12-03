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

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

let placementsPromise: Promise<AdPlacement[]> | null = null;

function loadPlacements(): Promise<AdPlacement[]> {
  if (!placementsPromise) {
    placementsPromise = fetch(`${site.apiUrl}/api/v1/ads`, { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("ads");
        return response.json() as Promise<{ items?: AdPlacement[] }>;
      })
      .then((data) => data.items ?? [])
      .catch(() => []);
  }

  return placementsPromise;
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

  useEffect(() => {
    if (!site.adsenseClient) return;

    let alive = true;
    loadPlacements().then((items) => {
      if (alive) setData(items.find((item) => item.key === placement) ?? null);
    });

    return () => {
      alive = false;
    };
  }, [placement]);

  useEffect(() => {
    if (!site.adsenseClient || !data?.slotId || data.provider !== "ADSENSE") return;

    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
    } catch {
      // The page never depends on ad rendering.
    }
  }, [data]);

  if (!site.adsenseClient || !data?.slotId || data.provider !== "ADSENSE") return null;

  return (
    <div className={cn("min-h-[90px] w-full", className)} data-ad-placement={placement}>
      <ins
        className="adsbygoogle block"
        data-ad-client={site.adsenseClient}
        data-ad-slot={data.slotId}
        data-ad-format={data.format || format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
