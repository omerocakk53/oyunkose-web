# Derin Maden — Oyun Programlama Araştırması

Bu not, **Derin Maden** oyununun tasarımına yön veren forum ve geliştirici günlüğü okumalarının özetidir. Oyun kodu ve bütün görseller OyunKöşe için özgün üretilmiştir; hiçbir oyun dosyası kopyalanmamıştır.

## İncelenen kaynaklar

- [Playdate Developer Forum — "Prototype / mining game"](https://devforum.play.date/t/prototype-mining-game/12977): değerli madenleri kazıp satma ve ekipman yükseltme döngüsünün temel alındığı erken prototip tartışması.
- [Playdate Developer Forum — "In Development: Unnamed Driller Game"](https://devforum.play.date/t/in-development-unnamed-driller-game/10317): daha derine kazma, cevheri satma, yakıt ve yükseltme alma döngüsünün oturumluk ilerleme üzerinden anlatımı.
- [r/gamedev — "How to make my mining game more fun?"](https://old.reddit.com/r/gamedev/comments/1qtr5lq/how_to_make_my_mining_game_more_fun/): maden oyunlarında "bir kat daha in ya da kazancı cebe koy" gerilimi, kısa oturumlar ve tehlike okunabilirliği üzerine tartışma.
- [r/gamedesign — "I have the bones for a mining game"](https://old.reddit.com/r/gamedesign/comments/1n0qjzk/i_have_the_bones_for_a_mining_game_but_im/): kazma-satma-yükseltme çekirdeğinin oyuncuyu bağlayan yönü ve tekrar eden oturumların tasarımı.
- [r/MiningGames — "Deep Miner"](https://old.reddit.com/r/MiningGames/comments/1txygjg/deep_miner_a_2d_mining_sidescroller_dig_sell/): 2D kazı, satış ve yükseltme döngüsünde kısa tur/uzun hedef dengesi.
- [PickaxePioneer — Mining Game Design Lessons](https://github.com/Lost-Rabbit-Digital/PickaxePioneer/blob/main/docs/mining_game_design_lessons.md): Motherload, Super Motherload, Coal LLC ve Galactic Mining Corp karşılaştırması. Özellikle "enerji = oturum sayacı", "derinlik = cevher nadirliği", "art arda aynı cevher = zincir" ve "görev dışı beceri istemeyen tehlike" notları.

## Çıkarılan oyun programlama dersleri

1. **Kısa ve kendi kendini bitiren oturum:** Maden oyunlarında enerji/yakıt, oyuncuya "ne zaman döneceğim?" sorusunu sordurur. Bu, kaybetme korkusunu ve tekrar deneme isteğini birlikte üretir.
2. **Derinlik ödülü kademeli olmalı:** Her katman hem daha değerli cevheri hem de daha yüksek riski getirmeli. Oyuncu ilk dakikada kömür/bakır, sonra gümüş/altın, en sonda elmas ve fosil görmeli.
3. **Zincir mekaniği okunabilir olmalı:** Aynı cevheri art arda kazmak, farklı cevhere geçmekten daha kârlı olmalı. Zemin/taş kazmak zinciri bozmamalı; oyuncu "damarı takip etme" kararı verebilmeli.
4. **Yakıt tek başına baskı kurmalı:** Enerji zaten yüzeye dönme baskısı yaratıyorsa ayrıca çanta dolgunluğu eklemek oyunu boğabilir. Bu yüzden Derin Maden'de çanta yok; yakıt, tehlike ve derinlik çarpanı var.
5. **Yükseltmeler kısa aralıklarla gelmeli:** Oyuncu ilk dakikada bir gelişme görmeli. Derin Maden'de 18/36/54. metre sandıkları matkap hızı, fener deposu ve cevher bonusu verir.
6. **Tehlikeler okunabilir ve adil olmalı:** Lav ve gaz, rastgele ölüm yerine görülebilir kutular olmalı; sonuçları (yakıt kaybı, zincir sıfırlanması) anında ve yazılı olmalı.
7. **Görsel/juice geri bildirimi:** Kazma sırasında çatlak, kıvılcım, ekran sarsıntısı, ses tonu ve puan uçucusu; "kazma" hissini kodun kendisi kadar önemli hâle getirir.
8. **Karanlık bir düşman değil, yönlendirici olmalı:** Fenerin ışık yarıçapı dışındaki blokları karartmak gerilim yaratır; fakat yakındaki cevher ve yağ bidonu okunabilir kalmalı.
9. **Mobil kontrol tek elle oynanabilmeli:** Dokunmatik yön tuşları ve kaydırma, klavye ile aynı "tek adım / kaz" eylemini üretmeli.
10. **Skor kadar derinlik de kaydedilmeli:** Oyuncu yalnızca skorunu değil, en derin noktasını da geliştirmeli. Bu, farklı bir hedefle geri dönmeyi sağlar.

## Derin Maden'e uyarlanan kararlar

- **Hedef:** 144 metre aşağıdaki ana damarı bulmak.
- **Kaynak:** Fener yakıtı; kazma ve zamanla azalır. Yağ bidonları +28 yakıt verir.
- **Risk/ödül:** Derinlik çarpanı her 12 metrede artar; lav/gaz cepleri yakıt yakar.
- **Zincir:** Aynı cevheri 3,4 saniye içinde art arda kazmak `DAMAR x2…x5` çarpanı üretir.
- **Yükseltme:** 18/36/54. metrelerdeki sandıklar matkap hızı, fener deposu ve cevher bonusu açar.
- **Keşif:** Fosil ve elmaslar yalnızca derin katmanlarda; ana damar obsidyenle korunur.
- **Kalıcılık:** En iyi skor ortak oyun kabuğunda, en derin nokta ise `oyunkose:derin-maden:depth` anahtarında saklanır.
- **Kapsam:** Harici görsel/ses yok; bloklar, madenci, fener ışığı, parçacıklar ve sesler canvas/Web Audio API ile üretilir.

## Uygulama notu

Araştırma yalnızca tasarım ve programlama yaklaşımı için kullanıldı. Derin Maden'in kod, isim, arayüz, seviye üretimi, görsel dili ve sesleri özgündür; kaynaklardan hiçbir varlık veya kod kopyalanmadı.
