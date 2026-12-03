import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";
import { metadataFor } from "@/lib/seo";
import { getSiteSettings } from "@/lib/settings";

export async function generateMetadata(): Promise<Metadata> {
  return metadataFor("/iletisim", {
    title: "İletişim",
    description: "OyunKöşe ile iletişim: geri bildirim, hata bildirimi ve iş birliği.",
  });
}

export default async function ContactPage() {
  const settings = await getSiteSettings();

  return (
    <div className="mx-auto max-w-content px-6 py-14">
      <p className="font-mono text-[10px] text-muted-foreground">İLETİŞİM</p>
      <h1 className="mt-3 text-3xl font-medium tracking-tight sm:text-4xl">Bir şey mi var?</h1>
      <p className="mt-3 max-w-xl text-sm leading-7 text-muted-foreground">
        Oyun önerisi, hata bildirimi veya iş birliği için yaz. Reklam ve gizlilik
        talepleri de bu adrese gelir.
      </p>

      <div className="mt-10 grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <div className="rounded-lg border border-border bg-card p-5">
            <Mail className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
            <h2 className="mt-4 text-sm font-medium text-foreground">Doğrudan e-posta</h2>
            <a
              href={`mailto:${settings.contactEmail}`}
              className="mt-1 block text-sm text-primary hover:underline"
            >
              {settings.contactEmail}
            </a>
            <p className="mt-4 text-xs leading-5 text-muted-foreground">
              Yanıt süresi genellikle 2–3 iş günüdür. Hata bildirirken tarayıcı,
              cihaz ve oyun adını eklemen çözümü hızlandırır.
            </p>
          </div>

          <div className="mt-4 rounded-lg border border-border bg-card p-5">
            <h2 className="text-sm font-medium text-foreground">Neleri bildirebilirsin</h2>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>Bir oyun açılmıyorsa veya skor göndermiyorsa</li>
              <li>Mobilde taşma, kırılma veya dokunma sorunu varsa</li>
              <li>Bir reklam uygunsuz içerik gösteriyorsa</li>
              <li>Yeni oyun veya kategori önerin varsa</li>
            </ul>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-6">
          <h2 className="text-base font-medium text-foreground">Mesaj bırak</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Form, e-posta uygulamanı açar. Bilgiler sunucuya gönderilmez.
          </p>
          <div className="mt-6">
            <ContactForm email={settings.contactEmail} />
          </div>
        </div>
      </div>
    </div>
  );
}
