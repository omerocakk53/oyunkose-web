import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Coffee, ShieldCheck } from "lucide-react";
import { metadataFor } from "@/lib/seo";
import { site } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  return metadataFor("/hakkimizda", {
    title: "Hakkımızda",
    description:
      "OyunKöşe nedir, oyunlar nasıl üretilir, reklam ve bağımsızlık yaklaşımı nedir?",
  });
}

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-content px-6 py-14">
      <p className="font-mono text-[10px] text-muted-foreground">OYUNKÖŞE · HAKKINDA</p>
      <h1 className="mt-3 max-w-2xl text-3xl font-medium tracking-tight sm:text-4xl">
        Kısa molalar için küçük, dürüst bir oyun köşesi.
      </h1>
      <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
        OyunKöşe, tarayıcıda açılan kısa oyunlardan oluşan bağımsız bir projedir.
        İndirme, üyelik veya ödeme yoktur. Oyunlar reklam geliriyle finanse edilir;
        reklamlar içerikten sonra ve ölçülü biçimde yerleştirilir.
      </p>

      <div className="mt-12 grid gap-px overflow-hidden rounded-lg border border-border bg-border md:grid-cols-3">
        {[
          {
            icon: Coffee,
            title: "Kısa turlar",
            text: "Her oyun tek ekranda, birkaç dakikada anlaşılacak şekilde tasarlanır. Uzun eğitimler ve zorunlu kayıt yok.",
          },
          {
            icon: BookOpen,
            title: "Özgün oyunlar",
            text: "Katalogdaki oyunlar OyunKöşe için sıfırdan geliştirilir. Üçüncü taraf oyun kullanıldığında lisans ve atıf açıkça belirtilir.",
          },
          {
            icon: ShieldCheck,
            title: "Temiz reklam",
            text: "Yetişkin içerik, korsan oyun ve lisanssız kumar yoktur. Reklamlar içerik politikalarına uygun yerleşimlerde çalışır.",
          },
        ].map((item) => (
          <div key={item.title} className="bg-background p-6">
            <item.icon className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
            <h2 className="mt-4 text-base font-medium text-foreground">{item.title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.text}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <h2 className="text-xl font-medium text-foreground">Tasarım yaklaşımı</h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            Arayüz, atari salonu dünyasından geliyor: sıcak koyu yüzeyler, tek bir
            amber vurgu, mono skor haneleri ve sert kenarlı piksel çerçeveler.
            Ekranı dolduran gradyanlar, glow'lar ve emoji etiketler bilinçli olarak
            kullanılmaz.
          </p>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            Tasarım yönü, Damir Sokolovsky'nin{" "}
            <a
              href="https://github.com/heydamir/unslop"
              target="_blank"
              rel="noreferrer"
              className="text-foreground underline underline-offset-4 hover:text-primary"
            >
              unslop
            </a>{" "}
            yaklaşımından (CC BY 4.0) ve 8bitcn/ui'nin piksel bileşen fikirlerinden
            yararlanır. Halka açık yüzeylerde 8-bit katman, yönetim panelinde sade
            shadcn/ui kullanılır.
          </p>
        </div>

        <div className="rounded-lg border border-border bg-card p-6">
          <h2 className="text-base font-medium text-foreground">Kısa künye</h2>
          <dl className="mt-4 divide-y divide-border text-sm">
            <div className="flex items-start justify-between gap-4 py-3">
              <dt className="text-muted-foreground">Proje</dt>
              <dd className="text-right text-foreground">Bağımsız oyun portalı</dd>
            </div>
            <div className="flex items-start justify-between gap-4 py-3">
              <dt className="text-muted-foreground">Dil</dt>
              <dd className="text-right text-foreground">Türkçe</dd>
            </div>
            <div className="flex items-start justify-between gap-4 py-3">
              <dt className="text-muted-foreground">Gelir modeli</dt>
              <dd className="text-right text-foreground">Görüntülü reklam</dd>
            </div>
            <div className="flex items-start justify-between gap-4 py-3">
              <dt className="text-muted-foreground">Hesap</dt>
              <dd className="text-right text-foreground">Gerekmez</dd>
            </div>
            <div className="flex items-start justify-between gap-4 py-3">
              <dt className="text-muted-foreground">Skorlar</dt>
              <dd className="text-right text-foreground">Cihazda + genel tablo</dd>
            </div>
          </dl>

          <Link
            href="/iletisim"
            className="mt-4 inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
          >
            İletişime geç
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </Link>
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-4 rounded-lg border border-border bg-card px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono text-[10px] text-muted-foreground">YAPIM</p>
          <p className="mt-1 text-sm text-foreground">{site.firm.name}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            OyunKöşe'nin tasarımı, arayüzü ve oyunları bu ekip tarafından geliştirildi.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 text-sm">
          <a
            href={site.firm.instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="text-primary hover:underline"
          >
            Instagram
          </a>
          <a
            href={site.firm.whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="text-muted-foreground hover:text-foreground hover:underline"
          >
            WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
