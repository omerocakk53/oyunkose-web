# OyunKöşe — Web

<p align="center">
  <img src="docs/banner.svg" alt="OyunKöşe — kısa molalarda oynanan oyunlar" width="100%" />
</p>

<p align="center">
  <a href="https://nextjs.org/"><img alt="Next.js 14" src="https://img.shields.io/badge/Next.js-14-0f0d0b?style=for-the-badge&logo=nextdotjs&logoColor=e8a33d" /></a>
  <a href="https://www.typescriptlang.org/"><img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-0f0d0b?style=for-the-badge&logo=typescript&logoColor=e8a33d" /></a>
  <a href="https://tailwindcss.com/"><img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind-3-0f0d0b?style=for-the-badge&logo=tailwindcss&logoColor=e8a33d" /></a>
  <a href="https://ui.shadcn.com/"><img alt="shadcn/ui" src="https://img.shields.io/badge/shadcn%2Fui-panel-0f0d0b?style=for-the-badge&logo=shadcnui&logoColor=e8a33d" /></a>
</p>

OyunKöşe, indirme ve üyelik gerektirmeyen kısa tarayıcı oyunları için hazırlanmış bir oyun portalıdır. Halka açık yüzeyde sıcak, koyu bir “mahalle atari salonu” estetiği; yönetim panelinde ise sakin, nötr bir shadcn/ui arayüzü kullanır.

Bu depo yalnızca **web** uygulamasını içerir. Katalog, skor, SEO ve analitik servisi ayrı depodadır: [`oyunkose-api`](https://github.com/omerocakk53/oyunkose-api).

## Ekran görüntüleri

| Ana sayfa | Oyun sayfası |
| --- | --- |
| ![Ana sayfa](docs/home.png) | ![Yılan oyun sayfası](docs/game.png) |

| Yönetim paneli |
| --- |
| ![Genel bakış](docs/admin.png) |

## Öne çıkanlar

- **21 oyun**: 16 özgün OyunKöşe oyunu ve 5 MIT lisanslı açık kaynak uyarlama (Blok Düşürme, Mini Platform, Satranç, Dörtlü, Zombi Sürüşü).
- **Tek akışta oyun**: oyun sayfası, iframe içinde çalışır; skorlar `postMessage` köprüsüyle ana sayfaya ve API'ye taşınır.
- **Halka açık 8-bit katman**: piksel tipografi, sınırlı amber vurgu, düşük yarıçaplı yüzeyler ve hareketsiz (gereksiz animasyonsuz) bir düzen.
- **Yönetim paneli**: oyun ve kategori CRUD, skor moderasyonu, SEO kayıtları, yönlendirmeler, trafik panosu, reklam yerleşimleri, site ayarları ve denetim kaydı.
- **AdSense'e hazır yapı**: reklam yuvaları içerikten sonra yüklenir; politikaya aykırı içerik yoktur; reklamlar varsayılan olarak kapalıdır. Panelde etkinleştirilen AdSense yerleşimleri `/api/v1/ads` üzerinden okunur.
- **SEO**: sayfa bazlı meta yönetimi, kanonik adresler, `sitemap.xml`, `robots.txt`, JSON-LD ve `noindex` desteği.
- **Kurumsal iz**: footer ve hakkımızda bölümünde **eyecatchingprograming yazılım hizmetleri** imzası, Instagram ve WhatsApp bağlantıları bulunur.

## Teknoloji

| Katman | Seçim |
| --- | --- |
| Uygulama | Next.js 14 App Router |
| Dil | TypeScript |
| Stil | Tailwind CSS + shadcn/ui |
| Grafikler | Recharts |
| İkonlar | lucide-react + özgün SVG |
| Veri | Katalog: `oyunkose-api` + yerel fallback; skor/liderlik: API |
| Oyunlar | Bağımsız HTML5 + Canvas 2D |

## Mimari

```mermaid
flowchart LR
  P[Oyuncu] --> W[Next.js web]
  A[Yönetici] --> W
  W -->|REST / JWT| API[Fastify API]
  API --> DB[(SQLite dev<br/>PostgreSQL prod)]
  W -->|iframe| G[Özgün HTML5 oyunları]
  G -->|postMessage: skor| W
  W -->|skor gönderimi| API
  W -->|SEO / reklam / trafik| API
```

### Skor köprüsü

Her oyun bağımsız bir HTML dosyasıdır. Oyun bittiğinde şu mesajı gönderir:

```js
parent.postMessage({ type: "oyunkose:score", value: 240 }, "*");
```

`GameFrame` bu mesajı dinler, en iyi skoru cihazda saklar ve skoru anonim olarak API'ye gönderir. Skor gönderimi başarısız olsa bile oyun deneyimi kesilmez.

### Katalog akışı

`src/lib/catalog.ts`, oyun ve kategori listesini `GET /api/v1/games` ve `GET /api/v1/categories` uçlarından 60 saniyelik revalidation ile okur. API kapalıysa veya yanıt vermezse `src/data/games.ts` içindeki yerel katalog devreye girer; böylece site katalogsuz kalmaz.

Yönetim panelinden yapılan oyun ve kategori değişiklikleri API veritabanına yazılır; API destekli katalog sayfalarına en geç bir sonraki revalidation penceresinde yansır. Tamamen statik dağıtım tercih edilirse yayın öncesi yeni bir build alınmalıdır.

### Meta, ayarlar ve yönlendirmeler

`src/lib/seo.ts`, `/api/v1/seo` ucundan path bazlı başlık, açıklama, OG görseli ve `noindex` kayıtlarını okur. Sayfa metadata'sı bu kayıtlarla üretilir; kayıt yoksa sayfanın yerel başlığı ve açıklaması kullanılır. `src/middleware.ts` aynı uçtaki 301/302 yönlendirmelerini uygular.

`src/lib/settings.ts`, `/api/v1/settings` ucundan site adı, kanonik site adresi, iletişim e-postası, GA4 kimliği ve AdSense yayıncı kimliğini okur. Ortam değişkenleri yalnızca API'de ilgili kayıt boşsa fallback olarak devreye girer. GA4 ve AdSense script'leri kimlik dolduğunda yüklenir; boşsa hiçbir üçüncü taraf isteği yapılmaz.

## Sayfalar

| Rota | Açıklama |
| --- | --- |
| `/` | Ana sayfa, öne çıkan oyunlar ve vitrin |
| `/oyunlar` | Tüm oyunlar, arama ve filtreleme |
| `/kategoriler` | Kategori listesi |
| `/kategori/[slug]` | Kategoriye ait oyunlar |
| `/oyun/[slug]` | Oyun detayı ve iframe |
| `/liderlik` | Liderlik tablosu |
| `/ara` | Arama sonuçları |
| `/hakkimizda` | Ekip ve yazılım firması bilgisi |
| `/gizlilik` | Gizlilik, çerez ve reklam metni |
| `/iletisim` | İletişim kanalları |
| `/admin/login` | Yönetim girişi |
| `/admin` | Genel bakış |
| `/admin/oyunlar` | Oyun yönetimi |
| `/admin/kategoriler` | Kategori yönetimi |
| `/admin/skorlar` | Skor moderasyonu |
| `/admin/seo` | Meta ve yönlendirme yönetimi |
| `/admin/trafik` | Trafik ve oyun performansı |
| `/admin/reklamlar` | Reklam yerleşimleri |
| `/admin/ayarlar` | Site ayarları |
| `/admin/denetim` | Denetim kaydı |

## Kurulum

### Gereksinimler

- Node.js 20+
- Çalışan [`oyunkose-api`](https://github.com/omerocakk53/oyunkose-api) (`http://localhost:4000`)

### Adımlar

```bash
git clone https://github.com/omerocakk53/oyunkose-web.git
cd oyunkose-web
npm install
cp .env.example .env.local
npm run dev
```

Web uygulaması `http://localhost:3000` adresinde açılır.

### Ortam değişkenleri

| Değişken | Varsayılan | Açıklama |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://oyunkose.example` | Kanonik üretim adresi |
| `NEXT_PUBLIC_API_URL` | `http://localhost:4000` | API taban adresi |
| `NEXT_PUBLIC_CONTACT_EMAIL` | `iletisim@oyunkose.example` | İletişim adresi |
| `NEXT_PUBLIC_GA4_ID` | boş | GA4 ölçüm kimliği; paneldeki değer yoksa fallback |
| `NEXT_PUBLIC_ADSENSE_CLIENT` | boş | AdSense yayıncı kimliği; paneldeki değer yoksa fallback |

## Yönetim paneli

Panel, API'nin JWT erişim/yenileme belirteçlerini kullanır. Geliştirme seed'inden gelen varsayılan hesap:

```text
E-posta: admin@oyunkose.local
Şifre:   oyunkose-dev
```

> Bu bilgiler yalnızca yerel geliştirme içindir. Üretime almadan önce `oyunkose-api` tarafında `ADMIN_EMAIL`, `ADMIN_PASSWORD` ve `JWT_SECRET` değerlerini değiştirin.

Panel modülleri:

- **Oyunlar**: yayın durumu, öne çıkarma, kategori, zorluk, yön, gömme yolu ve metin yönetimi.
- **Kategoriler**: sıralama, slug, açıklama ve oyun sayısı.
- **Skorlar**: oyun bazlı filtreleme ve moderasyon.
- **SEO**: path bazlı başlık/açıklama/OG görseli, `noindex` ve 301/302 yönlendirmeler.
- **Trafik**: günlük görüntüleme, oturum, reklam gösterimi, gelir ve oyun performansı.
- **Reklamlar**: AdSense/H5/ev içi yerleşimler; slot kimliği boşsa yuva basılmaz.
- **Ayarlar**: site adı, iletişim, GA4 ve AdSense kimlikleri.
- **Denetim**: kim, ne zaman, hangi kaydı değiştirdi.

## Tasarım yönü

Halka açık yüzey “mahalle atari salonu” fikrine dayanır: sıcak koyu nötrler, tek amber vurgu (`#e8a33d`), düşük yarıçaplı yüzeyler, mono skorlar ve yalnızca küçük ASCII/piksel etiketlerde kullanılan Press Start 2P. Büyük gradyanlar, neon parlamalar, stok illüstrasyonlar ve gereksiz animasyonlar kullanılmaz. Yönetim paneli aynı markanın nötr, okunaklı ve yoğun veri odaklı yüzüdür.

Tasarım ilkeleri [`heydamir/unslop`](https://github.com/heydamir/unslop) yaklaşımından ilham alır. Arayüz ve özgün oyunlar bu proje için yazılmıştır; açık kaynak uyarlamaların kaynak ve lisansları [`docs/game-sources.md`](docs/game-sources.md) içinde belgelenmiştir.

## Oyunlar

| Oyun | Kategori | Zorluk | Yön |
| --- | --- | --- | --- |
| XOX | Klasik, Strateji | Kolay | 9:16 |
| Hafıza Kartları | Zeka, Bulmaca | Kolay | 9:16 |
| Yılan | Arcade, Klasik | Orta | 16:9 |
| 2048 Lite | Zeka, Bulmaca | Orta | 9:16 |
| Refleks | Hız | Orta | 16:9 |
| Taş-Kâğıt-Makas | Klasik, Hız | Kolay | 16:9 |
| Pong | Arcade, Klasik | Kolay | 16:9 |
| Breakout | Arcade | Orta | 16:9 |
| Simon | Zeka, Hız | Orta | 16:9 |
| Mayın Tarlası | Zeka, Strateji | Zor | 16:9 |
| Kaydırma Bulmacası | Bulmaca, Zeka | Orta | 9:16 |
| Matematik Sprint | Hız, Zeka | Orta | 16:9 |
| Gök Taşı | Arcade, Hız | Orta | 16:9 |
| Kule | Arcade, Hız | Orta | 9:16 |
| Zıp | Arcade, Hız | Orta | 9:16 |
| Meyve Sepeti | Arcade, Hız | Kolay | 16:9 |
| Blok Düşürme (MIT) | Arcade, Klasik | Orta | 9:16 |
| Mini Platform (MIT) | Arcade, Klasik | Kolay | 16:9 |
| Satranç (MIT) | Strateji, Zeka | Zor | 9:16 |
| Dörtlü (MIT) | Klasik, Strateji | Orta | 16:9 |
| Zombi Sürüşü (MIT) | Arcade, Hız | Orta | 16:9 |

Özgün oyunlar bu proje için yazılmıştır. Açık kaynak uyarlamaların özgün geliştiricileri, kaynak adresleri, lisansları ve yapılan değişiklikler [`docs/game-sources.md`](docs/game-sources.md) ile her oyunun kendi `ATTRIBUTION.md` dosyasında yer alır. Tüm üçüncü taraf kodlar MIT lisansı altındadır; lisansı belirsiz veya kısıtlı varlıklar kullanılmaz.

## Üretim

```bash
npm run build
npm run start
```

Yayın öncesi kontrol listesi:

1. `NEXT_PUBLIC_SITE_URL` gerçek alan adına ayarlanmalı.
2. `NEXT_PUBLIC_API_URL` HTTPS API adresine ayarlanmalı.
3. `NEXT_PUBLIC_ADSENSE_CLIENT` ve paneldeki slot kimlikleri gerçek hesapla doldurulmalı.
4. `ads.txt`, gizlilik politikası, çerez bildirimi ve iletişim bilgileri yayında olmalı.
5. Reklamlar onay öncesi kapalı tutulmalı; onay sonrası kademeli açılmalı.
6. API'de `JWT_SECRET`, admin şifresi ve CORS origin üretim değerleriyle değiştirilmeli.

## Proje yapısı

```text
src/
  app/
    (site)/          → halka açık sayfalar
    admin/           → yönetim paneli
  components/
    admin/           → panel bileşenleri
    ui/              → shadcn/ui bileşenleri
    GameFrame.tsx    → iframe + skor köprüsü
  data/games.ts      → yerel katalog, tipler ve fallback yardımcıları
  lib/
    admin-api.ts     → JWT oturumu ve API istemcisi
    catalog.ts       → API kataloğu + yerel fallback
    seo.ts           → panel meta kayıtları + sayfa metadata'sı
    settings.ts      → API site ayarları + ortam fallback'i
    site.ts          → marka, firma ve ortam yapılandırması
  middleware.ts      → panel yönlendirmelerini uygular
public/
  games/<slug>/      → bağımsız oyun dosyaları
  games/_shared/     → ortak arcade stilleri
docs/                → banner ve ekran görüntüleri
```

## Lisans ve sahiplik

OyunKöşe'nin adı, tasarımı, oyunları ve kaynak kodu **eyecatchingprograming yazılım hizmetleri** tarafından geliştirilmiştir. Depo, inceleme ve iş birliği amacıyla herkese açıktır; yeniden dağıtım veya ticari kullanım için yazılı izin gerekir.

---

<p align="center">
  Tasarım ve geliştirme: <strong>eyecatchingprograming yazılım hizmetleri</strong><br />
  <a href="https://www.instagram.com/eyecatching_programing/">Instagram</a> ·
  <a href="https://wa.me/905319915684">WhatsApp · +90 531 991 56 84</a>
</p>
