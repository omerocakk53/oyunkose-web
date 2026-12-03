import Script from "next/script";
import { site } from "@/lib/site";

export function AdSenseScript() {
  if (!site.adsenseClient) return null;

  return (
    <Script
      async
      strategy="afterInteractive"
      crossOrigin="anonymous"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
        site.adsenseClient,
      )}`}
    />
  );
}
