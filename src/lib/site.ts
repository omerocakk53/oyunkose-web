export const site = {
  name: "OyunKöşe",
  tagline: "Kısa molalarda oynanan oyunlar",
  description:
    "İndirme ve üyelik olmadan oynanan kısa tarayıcı oyunları. Klasik, arcade, zeka ve hız kategorilerinde ücretsiz oyunlar.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://oyunkose.example",
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "iletisim@oyunkose.example",
  analyticsId: process.env.NEXT_PUBLIC_GA4_ID ?? "",
  adsenseClient: process.env.NEXT_PUBLIC_ADSENSE_CLIENT ?? "",
  firm: {
    name: "eyecatchingprograming yazılım hizmetleri",
    shortName: "eyecatching_programing",
    instagramHandle: "eyecatching_programing",
    instagramUrl: "https://www.instagram.com/eyecatching_programing/",
    whatsapp: "+905319915684",
    whatsappDisplay: "+90 531 991 56 84",
    whatsappUrl: "https://wa.me/905319915684",
  },
};
