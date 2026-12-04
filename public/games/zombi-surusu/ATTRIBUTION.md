# Zombi Sürüşü — kaynak ve lisans bilgisi

OyunKöşe'de **Zombi Sürüşü** adıyla yayınlanan oyun, aşağıdaki açık kaynak projeden uyarlanmıştır.

| Alan | Bilgi |
| --- | --- |
| Özgün proje | `gabpaw987/earn-to-die` — “Earn to Die — Evac Run” |
| Kaynak | https://github.com/gabpaw987/earn-to-die |
| Uyarlanan sürüm | `e0fa2c0c7b981e1b7e516bebe0b7dfe7566e9a81` (2026-06-14) |
| Lisans | MIT |
| Geliştirici | Gabriel Pawlowsky |
| Teknoloji | Phaser 3, TypeScript, Vite, Matter.js |

## Lisans notu

Özgün depoda kök dizinde `LICENSE` dosyası bulunmuyor. Projenin `README.md` ve
`package.json` dosyaları oyunu açıkça **MIT** olarak lisanslıyor. Bu klasördeki
`LICENSE` dosyası, upstream bildirimindeki telif sahibi korunarak standart MIT
metnini içerir. Uyarlama ve Türkçeleştirme değişiklikleri de aynı MIT lisansı
altında paylaşılır.

## OyunKöşe'de yapılan değişiklikler

- “EARN TO DIE” ve “EVAC RUN” adları kaldırıldı; oyun **Zombi Sürüşü / Kıyamet Yolu** olarak yeniden markalandı.
- Menü, garaj, HUD, duraklatma, sonuç ekranı ve bölüm adları Türkçeleştirildi.
- Dokunmatik gaz, fren, ateş ve nitro düğmeleri eklendi; dokunmatik cihazlarda HUD sadeleştirildi.
- Oyun içi duraklatma düğmesi eklendi.
- Koşu sonunda mesafe, OyunKöşe skor köprüsüne gönderiliyor:

  ```js
  parent.postMessage({ type: "oyunkose:score", value }, "*");
  ```

- Yerel kayıt anahtarı `oyunkose:zombi-surusu:v1` olarak değiştirildi.
- OyunKöşe yükleme ekranı, koyu/amber palet ve hafif tarama çizgisi katmanı eklendi.
- Büyük sprite dosyaları 256 px’e ölçeklendi; kaynak haritası üretimi kapatıldı.
- Reklam, üyelik, ödeme, harici sunucu veya ticari oyun varlığı eklenmedi.

## Üçüncü taraf bileşenler

Dağıtılan paket Phaser ve Phaser içindeki Matter.js fizik motorunu içerir.

| Bileşen | Sürüm | Lisans | Telif |
| --- | --- | --- | --- |
| Phaser | 3.90.0 | MIT | Copyright (c) 2013–2025 Richard Davey, Photon Storm Ltd. |
| Matter.js (Phaser içinde) | Phaser ile birlikte | MIT | Copyright (c) 2014 Liam Brummitt |

MIT lisansının tam metni bu klasördeki `LICENSE` dosyasındadır. Yukarıdaki
telif bildirimleri, MIT lisansının “telif ve izin bildirimi tüm kopyalara
eklenmelidir” koşulu için korunmuştur.

## Marka notu

Bu oyun, “Earn to Die” türünden ilham alan bağımsız bir uygulamadır. OyunKöşe,
Not Doppler veya “Earn to Die” markasının sahipleriyle bağlantılı değildir.
Görünen arayüzde ticari marka adı kullanılmaz ve ticari oyundan hiçbir görsel
veya ses varlığı alınmamıştır. Upstream projedeki görseller yapay zekâ ile
üretilmiş özgün dosyalardır.
