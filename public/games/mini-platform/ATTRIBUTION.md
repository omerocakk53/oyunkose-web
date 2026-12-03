# Mini Platform — kaynak ve lisans

- Özgün proje: **javascript-tiny-platformer**
- Geliştirici: Jake Gordon
- Kaynak: https://github.com/jakesgordon/javascript-tiny-platformer
- Lisans: MIT (bkz. `LICENSE`)
- Kullanılan sürüm: `.oss-cache` üzerinden alınan güncel `main`

## Yapılan değişiklikler

- Oyun adı ve tüm arayüz metinleri Türkçeleştirildi.
- OyunKöşe sıcak paleti, HUD ve ortak arcade stilleri uygulandı.
- Başlangıç/bitiş katmanı, skor, can ve süre sistemi eklendi.
- Altın toplama ve canavar temizleme hedefleri skora bağlandı.
- Mobil için sol/sağ/zıpla düğmeleri eklendi.
- Skor köprüsü eklendi: `parent.postMessage({ type: "oyunkose:score", value }, "*")`.
- FPS ölçer bağımlılığı kaldırıldı.
- Orijinal oyunun haritası (`level.json`) MIT lisansı kapsamında kullanıldı; ek görsel varlık kullanılmadı.
