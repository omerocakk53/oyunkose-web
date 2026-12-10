# Oyun Kaynakları

Tüm oyunlar OyunKöşe için özgün olarak geliştirilir. Web'den çekilen/eski oyunlar ve üçüncü taraf oyun dosyaları kaldırılmıştır.

## Aktif oyunlar

| Oyun | Slug | Kaynak | Lisans |
| --- | --- | --- | --- |
| Makasçı | `makasci` | OyunKöşe özgün yapım | OyunKöşe / tüm hakları saklıdır |
| Derin Maden | `derin-maden` | OyunKöşe özgün yapım | OyunKöşe / tüm hakları saklıdır |
| Küp Birleştir | `kup-birlestir` | OyunKöşe özgün yapım | OyunKöşe / tüm hakları saklıdır |
| Tuğla Kır | `tugla-kir` | OyunKöşe özgün yapım | OyunKöşe / tüm hakları saklıdır |
| Devre Yılanı | `devre-yilan` | OyunKöşe özgün yapım | OyunKöşe / tüm hakları saklıdır |
| Kule Yığ | `kule-yig` | OyunKöşe özgün yapım | OyunKöşe / tüm hakları saklıdır |
| Mayın Tarlası | `mayin-tarlasi` | OyunKöşe özgün yapım | OyunKöşe / tüm hakları saklıdır |

Oyunların kodu, piksel görselleri ve sesleri canvas/Web Audio API ile çalışma anında üretilir; harici oyun varlığı kullanılmaz. Ortak arayüz katmanı `public/games/_shared/shell.css` ve `shell.js` altında yer alır; her oyun kendi bağımsız `game.js` motorunu kullanır. Arayüzde kullanılan **Press Start 2P** yazı tipi Google Fonts üzerinden SIL Open Font License (OFL) ile sunulur; yazı tipi dosyası depoya dahil edilmez.

Derin Maden'in tasarımına yön veren forum ve geliştirici günlüğü okumaları, oyun kodundan bağımsız olarak [`mining-game-research.md`](mining-game-research.md) içinde kaynaklarıyla belgelenmiştir.

## Yeni oyun kuralları

- Oyun kodu ve görselleri özgün olmalı; başka portal veya depodan oyun dosyası kopyalanmamalı.
- Zorunlu hâllerde yalnızca MIT, BSD, Apache-2.0, CC0 veya Unlicense gibi izin verici lisanslar kullanılmalı.
- GPL/AGPL, belirsiz lisanslı veya yalnızca asıl projeye özel varlıklar kullanılmamalı.
- Ticari marka içeren isim ve mekanikler yeniden markalanmalı.
- Her oyun için kaynak ve atıf notu bu dosyaya eklenmeli; gerekiyorsa oyun klasörüne `LICENSE` / `ATTRIBUTION.md` konmalı.
- Oyunlar AdSense uyumlu, aile dostu ve reklamla finanse edilebilir olmalı; ödeme/kumar/18+ içerik barındırmamalı.
