import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Press_Start_2P, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { getSiteSettings } from "@/lib/settings";
import { site } from "@/lib/site";

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-sans",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin", "latin-ext"],
  variable: "--font-display",
  display: "swap",
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin", "latin-ext"],
  variable: "--font-mono",
  display: "swap",
});

const pressStart = Press_Start_2P({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-pixel",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#141210",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const title = `${settings.siteName} — ${site.tagline}`;

  return {
    metadataBase: new URL(settings.siteUrl),
    title: {
      default: title,
      template: `%s | ${settings.siteName}`,
    },
    description: site.description,
    keywords: [
      "oyun",
      "tarayıcı oyunları",
      "ücretsiz oyun",
      "html5 oyun",
      "online oyun",
      "zeka oyunları",
      "arcade oyunları",
      "kısa oyun",
    ],
    openGraph: {
      title,
      description: site.description,
      type: "website",
      locale: "tr_TR",
      siteName: settings.siteName,
      url: settings.siteUrl,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: site.description,
    },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="tr"
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetBrainsMono.variable} ${pressStart.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
