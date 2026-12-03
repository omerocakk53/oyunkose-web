# Blok Düşürme — kaynak ve lisans

- Özgün proje: **javascript-tetris**
- Geliştirici: Jake Gordon
- Kaynak: https://github.com/jakesgordon/javascript-tetris
- Lisans: MIT (bkz. `LICENSE`)
- Kullanılan sürüm: `.oss-cache` üzerinden alınan güncel `main`

## Yapılan değişiklikler

- Oyun adı ve tüm arayüz metinleri Türkçeleştirildi.
- OyunKöşe sıcak 8-bit paleti ve ortak arcade stilleri uygulandı.
- Başlangıç/bitiş katmanı, skor ve satır/seviye göstergeleri eklendi.
- Mobil için dokunmatik yön ve döndürme düğmeleri eklendi.
- Skor köprüsü eklendi: `parent.postMessage({ type: "oyunkose:score", value }, "*")`.
- FPS ölçer ve hata ayıklama bağımlılıkları kaldırıldı.
- Orijinal oyunun müzik, görsel veya üçüncü taraf varlığı kullanılmadı.
