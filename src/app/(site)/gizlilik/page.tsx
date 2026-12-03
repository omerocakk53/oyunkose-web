import type { Metadata } from "next";
import Link from "next/link";
import { metadataFor } from "@/lib/seo";
import { getSiteSettings } from "@/lib/settings";

export async function generateMetadata(): Promise<Metadata> {
  return metadataFor("/gizlilik", {
    title: "Gizlilik ve çerezler",
    description:
      "OyunKöşe gizlilik politikası: hangi veriler işlenir, çerezler, Google AdSense ve yerel skor saklama.",
  });
}

function getSections(email: string) {
  return [
  {
    title: "Hangi veriler işlenir",
    body: [
      "OyunKöşe hesap açmaz ve ad, e-posta veya telefon gibi kimlik bilgilerini zorunlu tutmaz. Oyun oynamak için kayıt gerekmez.",
      "Bir skor genel tabloya gönderildiğinde skor değeri, oyun kimliği, isteğe bağlı oyuncu adı, oturum kimliği, ülke kodu ve gönderim zamanı saklanır. Sunucu günlükleri, güvenlik ve hata ayıklama amacıyla IP adresi ve tarayıcı bilgisi içerebilir.",
    ],
  },
  {
    title: "Yerel depolama",
    body: [
      "En iyi skorların ve temel oyun tercihlerin tarayıcının localStorage alanında tutulur. Bu veriler cihazından çıkmaz ve tarayıcı verilerini temizlediğinde silinir.",
      "Skorun genel tabloya gönderilmesi zorunlu değildir. API kapalıyken oyunlar ve cihaz rekorları çalışmaya devam eder.",
    ],
  },
  {
    title: "Çerezler ve reklamlar",
    body: [
      "Site, yayına alındığında Google AdSense ve Google H5 Games Ads gibi reklam ortaklarını kullanabilir. Bu ortaklar, reklamların ölçülmesi ve kişiselleştirilmesi için çerez kullanabilir.",
      "Kişiselleştirilmiş reklamlar için gerekli onay yönetimi devreye alınmadan reklam kodları etkinleştirilmez. Google'ın reklam tercihlerini https://adssettings.google.com adresinden yönetebilirsin.",
      "Reklam engelleyici kullanman oyunları etkilemez. Reklam yerleşimleri içerikten sonra yüklenir ve tıklama teşvikı içermez.",
    ],
  },
  {
    title: "Analitik",
    body: [
      "Site, ziyaretleri toplu olarak ölçmek için Google Analytics 4 kullanabilir. Analitik kimliği yapılandırılmadığında analitik çerezi yüklenmez.",
      "Toplu istatistikler; hangi oyunların daha çok oynandığını ve hangi sayfaların yavaş olduğunu anlamak için kullanılır. Bu veriler reklamverenlere satılmaz.",
    ],
  },
  {
    title: "Haklarınız",
    body: [
      "KVKK ve GDPR kapsamında verilerinize erişme, düzeltme ve silme talebinde bulunabilirsin. Genel tabloya gönderdiğin bir skorun kaldırılmasını isteyebilirsin.",
      `Talepler için ${email} adresine yazabilirsin. Yanıt süresi genellikle 30 gün içindedir.`,
    ],
  },
  ];
}

export default async function PrivacyPage() {
  const settings = await getSiteSettings();
  const sections = getSections(settings.contactEmail);

  return (
    <div className="mx-auto max-w-content px-6 py-14">
      <p className="font-mono text-[10px] text-muted-foreground">YASAL · GİZLİLİK</p>
      <h1 className="mt-3 text-3xl font-medium tracking-tight sm:text-4xl">
        Gizlilik ve çerezler
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
        Bu sayfa, OyunKöşe'nin hangi verileri neden işlediğini sade bir dille anlatır.
        Son güncelleme: 4 Aralık 2026.
      </p>

      <div className="mt-10 grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)]">
        <nav className="hidden lg:block" aria-label="İçindekiler">
          <p className="font-mono text-[10px] text-muted-foreground">İÇİNDEKİLER</p>
          <ul className="mt-3 space-y-2">
            {sections.map((section) => (
              <li key={section.title}>
                <a
                  href={`#${section.title.toLocaleLowerCase("tr").replaceAll(" ", "-")}`}
                  className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  {section.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="max-w-2xl space-y-10">
          {sections.map((section) => (
            <section
              key={section.title}
              id={section.title.toLocaleLowerCase("tr").replaceAll(" ", "-")}
            >
              <h2 className="text-lg font-medium text-foreground">{section.title}</h2>
              <div className="mt-2 space-y-3">
                {section.body.map((paragraph) => (
                  <p key={paragraph} className="text-sm leading-7 text-muted-foreground">
                    {paragraph}
                  </p>
                ))}
              </div>
            </section>
          ))}

          <div className="rounded-lg border border-border bg-card p-5">
            <p className="text-sm leading-7 text-muted-foreground">
              Soru veya veri talebin için{" "}
              <Link href="/iletisim" className="text-primary hover:underline">
                iletişim sayfasını
              </Link>{" "}
              kullanabilirsin.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
