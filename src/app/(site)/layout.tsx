import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { AdSenseScript } from "@/components/AdSenseScript";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <AdSenseScript />
      <a href="#main" className="skip-link">
        İçeriğe geç
      </a>
      <Nav />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}
