# Oyun kaynakları ve lisanslar

OyunKöşe kataloğu iki grup oyundan oluşur:

1. **Özgün OyunKöşe oyunları** — bu proje için yazılmış Canvas 2D oyunları.
2. **Açık kaynak oyunlar** — MIT lisanslı projelerden uyarlanmış oyunlar. Her oyunun kendi klasöründe `LICENSE` ve `ATTRIBUTION.md` dosyası bulunur.

## Açık kaynak oyunlar

| OyunKöşe adı | Klasör | Özgün proje | Geliştirici | Lisans | Kaynak |
| --- | --- | --- | --- | --- | --- |
| Blok Düşürme | `public/games/blok-dusurme/` | javascript-tetris | Jake Gordon | MIT | https://github.com/jakesgordon/javascript-tetris |
| Mini Platform | `public/games/mini-platform/` | javascript-tiny-platformer | Jake Gordon | MIT | https://github.com/jakesgordon/javascript-tiny-platformer |
| Satranç | `public/games/satranc/` | JavaScript Chess | Kaj Björklund | MIT | https://github.com/kbjorklu/chess |
| Dörtlü | `public/games/dortlu/` | c4 — Connect Four | Kenrick (kenrick95) | MIT | https://github.com/kenrick95/c4 |
| Zombi Sürüşü | `public/games/zombi-surusu/` | earn-to-die — Evac Run | Gabriel Pawlowsky | MIT | https://github.com/gabpaw987/earn-to-die (`e0fa2c0`) |

### Zombi Sürüşü üçüncü taraf kütüphaneleri

| Kütüphane | Sürüm | Lisans | Kaynak |
| --- | --- | --- | --- |
| Phaser | 3.90.0 | MIT | https://phaser.io/ |
| Matter.js (Phaser içinde) | Phaser ile birlikte | MIT | https://brm.io/matter-js/ |

Zombi Sürüşü, Phaser 3 + TypeScript + Vite ile yazılmış açık kaynak bir fizik oyunudan uyarlanmıştır. Upstream deposunda kök `LICENSE` dosyası yoktur; `README.md` ve `package.json` MIT lisansını bildirir. Tam lisans metni ve değişiklik listesi `public/games/zombi-surusu/LICENSE` ile `ATTRIBUTION.md` içindedir.

### Satranç üçüncü taraf kütüphaneleri

| Kütüphane | Sürüm | Lisans | Kaynak |
| --- | --- | --- | --- |
| jQuery | 1.9.0 | MIT | https://jquery.org/license/ |
| jQuery UI | 1.10.0 | MIT | https://jqueryui.com/license/ |
| jQuery UI Touch Punch | 0.2.2 | MIT | https://github.com/furf/jquery-ui-touch-punch |

Kütüphaneler CDN yerine `public/games/satranc/vendor/` altında yerel olarak sunulur. Tam lisans metni `vendor/LICENSE.txt` içindedir.

## Ortak uyarlama notları

Tüm açık kaynak oyunlarda:

- Arayüz metinleri Türkçeleştirildi.
- OyunKöşe sıcak koyu paleti uygulandı. Canvas tabanlı oyunlar ortak `_shared/arcade.css` stillerini kullanır; Phaser tabanlı Zombi Sürüşü kendi yükleme ekranını ve HUD paletini kullanır.
- Mobil dokunmatik kontroller eklendi veya düzenlendi.
- Skor köprüsü eklendi:

```js
parent.postMessage({ type: "oyunkose:score", value }, "*");
```

- Reklam, üyelik, ödeme veya online sunucu bağımlılığı eklenmedi.

Her oyunun ayrıntılı değişiklik listesi kendi `ATTRIBUTION.md` dosyasındadır.

## Lisans politikası

- Yalnızca MIT, BSD, Apache-2.0, CC0 veya Unlicense gibi izin verici lisanslar kullanılır.
- GPL/AGPL kodlar bu depoya dahil edilmez.
- Lisansı belirsiz (`NOASSERTION`) veya yalnızca özgün projeye özel varlık lisansı olan projeler kullanılmaz.
- Ticari marka riski taşıyan isimler ve mekanikler yeniden adlandırılır. Örneğin Tetris türevi oyun **Blok Düşürme** adıyla yayınlanır.
- Başka oyun portallarından (Poki, CrazyGames, Y8 vb.) izinsiz oyun veya varlık kopyalanmaz.
- Müzik, sprite veya font lisansı belirsiz üçüncü taraf varlıklar kopyalanmaz.

## Özgün oyunlar

Aşağıdaki oyunlar bu proje için yazılmıştır ve üçüncü taraf oyun kodu içermez:

XOX, Hafıza Kartları, Yılan, 2048 Lite, Refleks Testi, Taş Kağıt Makas, Pong, Breakout, Simon, Mayın Tarlası, Kaydırma Bulmacası, Matematik Sprint, Gök Taşı, Kule, Zıp ve Meyve Sepeti.
