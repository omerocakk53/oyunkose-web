import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { AdSenseScript } from "@/components/AdSenseScript";
import { AnalyticsScript } from "@/components/AnalyticsScript";
import { MaintenanceScreen } from "@/components/MaintenanceScreen";
import { getSiteSettings } from "@/lib/settings";

export const revalidate = 60;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings();

  if (settings.maintenance) {
    return <MaintenanceScreen siteName={settings.siteName} />;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <AdSenseScript client={settings.adsenseClient} />
      <AnalyticsScript measurementId={settings.analyticsId} />
      <a href="#main" className="skip-link">
        İçeriğe geç
      </a>
      <Nav siteName={settings.siteName} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer siteName={settings.siteName} />
    </div>
  );
}
