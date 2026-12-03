import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Press_Start_2P, Space_Grotesk } from "next/font/google";
import "./globals.css";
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

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "OyunKöşe — Kısa molalarda oynanan oyunlar",
    template: "%s | OyunKöşe",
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
    title: "OyunKöşe — Kısa molalarda oynanan oyunlar",
    description: site.description,
    type: "website",
    locale: "tr_TR",
    siteName: site.name,
    url: site.url,
  },
  twitter: {
    card: "summary_large_image",
    title: "OyunKöşe — Kısa molalarda oynanan oyunlar",
    description: site.description,
  },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#141210",
  width: "device-width",
  initialScale: 1,
};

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
