export type CategorySlug =
  | "klasik"
  | "arcade"
  | "zeka"
  | "hiz"
  | "bulmaca"
  | "strateji";

export type Category = {
  slug: CategorySlug;
  name: string;
  description: string;
  icon: string;
};

export type Game = {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  howToPlay: string;
  tips: string;
  embedPath: string;
  icon: string;
  difficulty: "kolay" | "orta" | "zor";
  orientation: "landscape" | "portrait";
  featured: boolean;
  published: boolean;
  controls: string[];
  tags: string[];
  categories: CategorySlug[];
};

export const categories: Category[] = [
  {
    slug: "klasik",
    name: "Klasik",
    description: "Herkesin bildiği, sade ve hızlı başlayan oyunlar.",
    icon: "Gamepad2",
  },
  {
    slug: "arcade",
    name: "Arcade",
    description: "Skor odaklı, kısa turlu, refleks isteyen oyunlar.",
    icon: "Gauge",
  },
  {
    slug: "zeka",
    name: "Zeka",
    description: "Planlama, hafıza ve mantık gerektiren oyunlar.",
    icon: "Brain",
  },
  {
    slug: "hiz",
    name: "Hız",
    description: "Zaman baskısı altında hızlı karar verme.",
    icon: "Zap",
  },
  {
    slug: "bulmaca",
    name: "Bulmaca",
    description: "Eşleştirme, sıralama ve çözüm odaklı oyunlar.",
    icon: "Puzzle",
  },
  {
    slug: "strateji",
    name: "Strateji",
    description: "Hamle seçimi ve rakibe göre karar verme.",
    icon: "Target",
  },
];

export const games: Game[] = [
  {
    slug: "xox",
    title: "XOX",
    tagline: "Klasik üç taş oyunu, sıra tabanlı",
    description:
      "Üç taş oyununun sade bir sürümü. Bilgisayara karşı oynuyorsun; üç kareyi aynı hizaya getiren turu kazanır.",
    howToPlay:
      "Boş bir kareye tıkla ve X koy. Bilgisayar O koyar. Yatay, dikey veya çapraz üç kareyi ilk tamamlayan turu alır.",
    tips:
      "Merkez karesi en güçlü hamledir. Rakibin iki kareyi tamamlamasına izin vermeden köşeleri kontrol et.",
    embedPath: "/games/xox/index.html",
    icon: "Grid3x3",
    difficulty: "kolay",
    orientation: "landscape",
    featured: true,
    published: true,
    controls: ["Fare", "Dokunmatik"],
    tags: ["sıra tabanlı", "2 oyunculu değil", "hızlı"],
    categories: ["klasik", "zeka"],
  },
  {
    slug: "hafiza",
    title: "Hafıza Kartları",
    tagline: "Eşleri bul, hamle sayısını düşür",
    description:
      "On altı karttan oluşan tahtada aynı simgeleri eşleştir. Amaç en az hamleyle tüm çiftleri açmak.",
    howToPlay:
      "Bir karta tıkla, ardından ikinci kartı aç. Aynı simge ise çift kapanır; farklıysa kartlar geri döner.",
    tips:
      "İlk turda açtığın kartların yerini not et. Köşeleri ve kenarları önce taramak ezberi kolaylaştırır.",
    embedPath: "/games/hafiza/index.html",
    icon: "Layers",
    difficulty: "kolay",
    orientation: "portrait",
    featured: true,
    published: true,
    controls: ["Fare", "Dokunmatik"],
    tags: ["hafıza", "eşleştirme", "sakin"],
    categories: ["zeka", "bulmaca"],
  },
  {
    slug: "yilan",
    title: "Yılan",
    tagline: "Büyü, yem topla, kendine çarpma",
    description:
      "Yılanı yön tuşlarıyla hareket ettir, kırmızı yemi topla ve duvarlara ya da kendine çarpmadan büyü.",
    howToPlay:
      "Ok tuşlarını veya ekrandaki yön düğmelerini kullan. Her yem yılanı büyütür ve hızı artırır.",
    tips:
      "Yemi alırken dönüş yönünü önceden planla. Hız arttıkça kısa ve güvenli rotalar daha değerli olur.",
    embedPath: "/games/yilan/index.html",
    icon: "Route",
    difficulty: "orta",
    orientation: "landscape",
    featured: true,
    published: true,
    controls: ["Ok tuşları", "Dokunmatik"],
    tags: ["skor", "refleks", "arcade"],
    categories: ["arcade", "klasik"],
  },
  {
    slug: "2048-lite",
    title: "2048 Lite",
    tagline: "Birleştir, büyüt, 2048'e ulaş",
    description:
      "Dört çarpı dört tahtada aynı sayıları birleştirerek daha büyük sayılar üret. Hedef 2048 karesi.",
    howToPlay:
      "Ok tuşlarıyla veya kaydırarak tüm tahtayı hareket ettir. Aynı sayılar birleşir ve toplamları yazılır.",
    tips:
      "Büyük sayıyı bir köşede tut. Yeni kareler geldikçe tahtayı mümkün olduğunca sıralı bırak.",
    embedPath: "/games/2048-lite/index.html",
    icon: "Grid2x2",
    difficulty: "orta",
    orientation: "portrait",
    featured: true,
    published: true,
    controls: ["Ok tuşları", "Kaydırma"],
    tags: ["sayı", "birleştirme", "bulmaca"],
    categories: ["zeka", "bulmaca"],
  },
  {
    slug: "refleks",
    title: "Refleks Testi",
    tagline: "Yeşili yakala, süreyi düşür",
    description:
      "Beş turda ekranın yeşile dönmesini bekle ve olabildiğince hızlı tıkla. Sonuç milisaniye cinsinden ölçülür.",
    howToPlay:
      "Alana tıkla ve bekle. Ekran yeşile döndüğünde hemen tıkla. Erken tıklarsan tur sayılmaz.",
    tips:
      "Sabit bir noktaya odaklan ve tıklama parmağını hazır tut. İlk turdaki gecikme alışmayla azalır.",
    embedPath: "/games/refleks/index.html",
    icon: "Zap",
    difficulty: "kolay",
    orientation: "landscape",
    featured: true,
    published: true,
    controls: ["Fare", "Dokunmatik"],
    tags: ["refleks", "süre", "test"],
    categories: ["hiz", "arcade"],
  },
  {
    slug: "tas-kagit-makas",
    title: "Taş Kağıt Makas",
    tagline: "İlk üç turu kazanan maçı alır",
    description:
      "Bilgisayara karşı klasik taş kağıt makas. Üç tur kazanan maçı alır; her turda seçimini yap.",
    howToPlay:
      "Taş, kağıt veya makas düğmelerinden birine tıkla. Taş makası, makas kağıdı, kağıt taşı yener.",
    tips:
      "Rakibin önceki seçimlerini izle. Çok tekrar eden bir seçime karşı onu yenen hamleyi dene.",
    embedPath: "/games/tas-kagit-makas/index.html",
    icon: "Hand",
    difficulty: "kolay",
    orientation: "landscape",
    featured: false,
    published: true,
    controls: ["Fare", "Dokunmatik"],
    tags: ["şans", "hızlı", "klasik"],
    categories: ["klasik", "strateji"],
  },
  {
    slug: "pong",
    title: "Pong",
    tagline: "Raketi kontrol et, topu kaçırma",
    description:
      "İki raket ve tek top. Bilgisayarın raketine karşı oynuyorsun; topu kaçıran puan kaybeder.",
    howToPlay:
      "Fareyi veya parmağını ekranda hareket ettir. Raket topu karşılamak için hizalanır.",
    tips:
      "Topun geldiği yönü değil, gideceği yönü takip et. Raketi merkeze yakın tutmak dönüşleri kolaylaştırır.",
    embedPath: "/games/pong/index.html",
    icon: "Circle",
    difficulty: "kolay",
    orientation: "landscape",
    featured: false,
    published: true,
    controls: ["Fare", "Dokunmatik"],
    tags: ["klasik", "arcade", "iki raket"],
    categories: ["arcade", "klasik"],
  },
  {
    slug: "breakout",
    title: "Breakout",
    tagline: "Tuğlaları kır, topu canlı tut",
    description:
      "Alt raketle topu sektir, üstteki tuğlaları temizle. Top düşerse can azalır.",
    howToPlay:
      "Fareyi veya parmağını hareket ettirerek raketi kontrol et. Top raketten seker ve tuğlaları kırar.",
    tips:
      "Topun açısını raketin kenarıyla değiştir. Son tuğlalar için dar açı yerine düz sektirmeyi dene.",
    embedPath: "/games/breakout/index.html",
    icon: "Blocks",
    difficulty: "orta",
    orientation: "landscape",
    featured: false,
    published: true,
    controls: ["Fare", "Dokunmatik"],
    tags: ["tuğla", "skor", "arcade"],
    categories: ["arcade", "hiz"],
  },
  {
    slug: "simon",
    title: "Simon",
    tagline: "Renk dizisini hatırla ve tekrarla",
    description:
      "Dört renkli düğme sırayla yanar. Diziyi doğru sırayla tekrarla; her turda dizi bir adım uzar.",
    howToPlay:
      "Diziyi izle. Sıra bitince aynı renklere aynı sırayla tıkla. Hatalı tıklama oyunu bitirir.",
    tips:
      "Renkleri tek tek değil, küçük gruplar halinde ezberle. Ritmi takip etmek uzun dizilerde yardımcı olur.",
    embedPath: "/games/simon/index.html",
    icon: "Palette",
    difficulty: "orta",
    orientation: "portrait",
    featured: false,
    published: true,
    controls: ["Fare", "Dokunmatik"],
    tags: ["hafıza", "renk", "ritim"],
    categories: ["zeka", "hiz"],
  },
  {
    slug: "mayin",
    title: "Mayın Tarlası",
    tagline: "Mayınları işaretle, güvenli kareleri aç",
    description:
      "Dokuz çarpı dokuz tahtada mayınları bul. Açtığın karelerdeki sayılar komşu mayın sayısını gösterir.",
    howToPlay:
      "Bir kareye tıkla ve aç. Mayın olduğunu düşündüğün kareye sağ tıkla veya uzun bas ve işaretle.",
    tips:
      "İlk hamleyi kenardan yap. Bir sayı kadar komşu işaretlediysen kalan komşuları güvenle açabilirsin.",
    embedPath: "/games/mayin/index.html",
    icon: "Bomb",
    difficulty: "zor",
    orientation: "portrait",
    featured: true,
    published: true,
    controls: ["Fare", "Sağ tık", "Dokunmatik"],
    tags: ["mantık", "mayın", "bulmaca"],
    categories: ["zeka", "bulmaca"],
  },
  {
    slug: "kaydirma",
    title: "Kaydırma Bulmacası",
    tagline: "Karışık kareleri sıraya diz",
    description:
      "Boş kareyi kullanarak numaralı kareleri kaydır ve tahtayı birden on beşe kadar sırala.",
    howToPlay:
      "Boş karenin yanındaki bir kareye tıkla veya ok tuşlarıyla kaydır. Tüm sayıları doğru sıraya getir.",
    tips:
      "Son satırı en son çöz. Üst iki satırı tamamladıktan sonra alt satırı birlikte hareket ettir.",
    embedPath: "/games/kaydirma/index.html",
    icon: "Move",
    difficulty: "orta",
    orientation: "portrait",
    featured: false,
    published: true,
    controls: ["Fare", "Dokunmatik"],
    tags: ["sayı", "sıralama", "sakin"],
    categories: ["zeka", "bulmaca"],
  },
  {
    slug: "matematik",
    title: "Matematik Sprint",
    tagline: "60 saniyede en çok doğru cevabı ver",
    description:
      "Toplama, çıkarma ve çarpma sorularını hızlı yanıtla. Süre bitene kadar doğru sayını artır.",
    howToPlay:
      "Ekrandaki işlemin sonucunu dört seçenekten birine tıkla. Doğru cevap puan kazandırır, yanlış cevap süre kaybettirir.",
    tips:
      "Önce kolay işlemleri seç, zor olanları sona bırak. Yanlış cevap vermek yerine emin olduğun seçeneği işaretle.",
    embedPath: "/games/matematik/index.html",
    icon: "Sigma",
    difficulty: "kolay",
    orientation: "landscape",
    featured: false,
    published: true,
    controls: ["Fare", "Dokunmatik"],
    tags: ["matematik", "süre", "skor"],
    categories: ["zeka", "hiz"],
  },
  {
    slug: "blok-dusurme",
    title: "Blok Düşürme",
    tagline: "Blokları döndür, satırları tamamla",
    description:
      "Farklı şekillerdeki blokları düşürerek yatay satırları tamamla. Her temizlenen satır skoru artırır ve düşme hızı yükselir.",
    howToPlay:
      "Ok tuşlarıyla veya ekrandaki düğmelerle blokları sağa sola kaydır, yukarı tuşuyla döndür. Satırı tamamladığında satır temizlenir.",
    tips:
      "Tahta yükselmeden düz bir zemin bırak. Uzun parçayı dikey kullanmak için boşluk planla; tek karelik boşlukları erken kapat.",
    embedPath: "/games/blok-dusurme/index.html",
    icon: "Blocks",
    difficulty: "orta",
    orientation: "portrait",
    featured: true,
    published: true,
    controls: ["Ok tuşları", "Dokunmatik"],
    tags: ["blok", "satır", "skor", "klasik"],
    categories: ["arcade", "klasik"],
  },
  {
    slug: "mini-platform",
    title: "Mini Platform",
    tagline: "Altınları topla, canavarları temizle",
    description:
      "Küçük bir platform bölümünde altınları topla ve canavarların üstüne atla. Üç canın var; tüm hedefleri temizlersen bölüm biter.",
    howToPlay:
      "Sol ve sağ tuşlarıyla hareket et, boşluk tuşuyla zıpla. Canavarların üstüne inerek onları etkisiz hale getir, altınları topla.",
    tips:
      "Zıplarken yönünü havada değiştirebilirsin. Canavara yandan değil, üstten inmeye dikkat et; zamanı verimli kullan.",
    embedPath: "/games/mini-platform/index.html",
    icon: "Footprints",
    difficulty: "kolay",
    orientation: "landscape",
    featured: false,
    published: true,
    controls: ["Ok tuşları", "Boşluk", "Dokunmatik"],
    tags: ["platform", "altın", "zıplama", "arcade"],
    categories: ["arcade", "klasik"],
  },
  {
    slug: "satranc",
    title: "Satranç",
    tagline: "Beyaz taşlarla bilgisayara karşı oyna",
    description:
      "Klasik satranç kurallarıyla bilgisayara karşı oyna. Taşları sürükle veya hamle listesini kullan; şah mat yaparsan 1000 puan kazanırsın.",
    howToPlay:
      "Beyaz taşlar sende. Bir taşı sürükleyip geçerli kareye bırak veya sağdaki hamle listesinden seç. Rakip bilgisayar siyah taşları oynar.",
    tips:
      "Merkezi kontrol et ve şahını erken koru. Taş değişimlerinde maddi dengeyi koru; mat arayışı için ağır taşları koordine et.",
    embedPath: "/games/satranc/index.html",
    icon: "Crown",
    difficulty: "zor",
    orientation: "portrait",
    featured: true,
    published: true,
    controls: ["Fare", "Dokunmatik"],
    tags: ["satranç", "strateji", "sıra tabanlı", "zeka"],
    categories: ["strateji", "zeka"],
  },
  {
    slug: "dortlu",
    title: "Dörtlü",
    tagline: "Dört taşı yatay, dikey veya çapraz birleştir",
    description:
      "Yedi sütunlu tahtaya sırayla taş bırak. Yatay, dikey veya çapraz dört taşı ilk birleştiren oyunu kazanır.",
    howToPlay:
      "Bir sütuna tıkla veya 1-7 tuşlarıyla taş bırak. Bilgisayara karşı ya da aynı cihazda iki oyuncu olarak oynayabilirsin.",
    tips:
      "Rakibin üçlü kurmasını engelle. Alt sıraları kontrol etmek, çapraz tehditler için alan açar.",
    embedPath: "/games/dortlu/index.html",
    icon: "CircleDot",
    difficulty: "orta",
    orientation: "landscape",
    featured: false,
    published: true,
    controls: ["Fare", "Dokunmatik", "1-7 tuşları"],
    tags: ["dörtlü", "sıra tabanlı", "strateji", "klasik"],
    categories: ["klasik", "strateji"],
  },
  {
    slug: "gok-tasi",
    title: "Gök Taşı",
    tagline: "Gemini sürükle, gök taşlarını parçala",
    description:
      "Alt savunma hattını gök taşlarından koru. Gemini sağa sola sürükle; ateş otomatik, dalgalar hızlanarak gelir.",
    howToPlay:
      "Gemini fareyle, parmağınla veya ok tuşlarıyla hareket ettir. Ateş otomatik. Gök taşı alt hattı geçerse can kaybedersin.",
    tips:
      "Aynı hizadaki taşları vurmak için sabit kal. Can kaybetmemek için ekranın altında değil, biraz yukarıda konumlan.",
    embedPath: "/games/gok-tasi/index.html",
    icon: "Orbit",
    difficulty: "orta",
    orientation: "landscape",
    featured: true,
    published: true,
    controls: ["Fare", "Ok tuşları", "Dokunmatik"],
    tags: ["gök taşı", "savunma", "arcade", "skor"],
    categories: ["arcade", "hiz"],
  },
  {
    slug: "kule",
    title: "Kule",
    tagline: "Kayan bloğu tam üstüne bırak",
    description:
      "Kayan bloğu alttaki kulenin üstüne bırak. Taşan kısım kesilir; blok tam oturursa bonus kazanır, boşluğa düşerse oyun biter.",
    howToPlay:
      "Boşluk tuşuna bas, ekrana dokun veya tıkla. Blok kulenin üstüne denk geldiğinde bırakılır ve kule yükselir.",
    tips:
      "Blok hızlandıkça merkeze odaklan. Mükemmel oturma bonusu için kesilen kenarları değil, bloğun merkezini takip et.",
    embedPath: "/games/kule/index.html",
    icon: "TowerControl",
    difficulty: "orta",
    orientation: "portrait",
    featured: false,
    published: true,
    controls: ["Boşluk", "Fare", "Dokunmatik"],
    tags: ["kule", "denge", "refleks", "skor"],
    categories: ["arcade", "hiz"],
  },
  {
    slug: "zip",
    title: "Zıp",
    tagline: "Küpü zıplat, sütunların arasından geç",
    description:
      "Küpü zıplatarak sütunların arasından geçir. Boşluğa düşmeden ilerle; her geçişte tempo biraz daha artar.",
    howToPlay:
      "Boşluk tuşuna bas, ekrana dokun veya tıkla. Küp zıplar. Sütunlara çarpmadan boşluklardan geçmeye çalış.",
    tips:
      "Zıplama anını boşluğun ortasına denk getir. Kısa ve sabit ritim, panik zıplamalarından daha güvenlidir.",
    embedPath: "/games/zip/index.html",
    icon: "ArrowUpFromLine",
    difficulty: "orta",
    orientation: "portrait",
    featured: false,
    published: true,
    controls: ["Boşluk", "Fare", "Dokunmatik"],
    tags: ["zıplama", "engel", "refleks", "skor"],
    categories: ["arcade", "hiz"],
  },
  {
    slug: "meyve-sepeti",
    title: "Meyve Sepeti",
    tagline: "Meyveleri topla, bombalardan kaç",
    description:
      "Sepeti sağa sola sürükle, düşen meyveleri topla. Bombalar can götürür; üç canın var.",
    howToPlay:
      "Sepeti fareyle, parmağınla veya ok tuşlarıyla hareket ettir. Meyveler +10 puan, bombalar bir can götürür.",
    tips:
      "Sepeti ekranın altında tut ve geniş hareketlerden kaçın. Bombaların gölgesine bakarak yönünü erken belirle.",
    embedPath: "/games/meyve-sepeti/index.html",
    icon: "Apple",
    difficulty: "kolay",
    orientation: "landscape",
    featured: false,
    published: true,
    controls: ["Fare", "Ok tuşları", "Dokunmatik"],
    tags: ["meyve", "toplama", "arcade", "skor"],
    categories: ["arcade", "hiz"],
  },
  {
    slug: "zombi-surusu",
    title: "Zombi Sürüşü",
    tagline: "Aracını güçlendir, zombi sürüsünü ez, tahliyeye ulaş",
    description:
      "Yakıtın bitmeden zombi dolu yollardan geç. Kasada biriken parayla motoru, zırhı ve silahı yükselt; 8 bölümde tahliye noktasına ulaş. Fizik tabanlı araç kontrolü ve skor odaklı koşular.",
    howToPlay:
      "Gaz için sağ ok veya D, fren için sol ok veya A. Havadayken yön tuşlarıyla aracı dengede tut. Boşluk ile tavan silahını ateşle, Shift ile nitro kullan. Koşu sonunda mesafen skor olarak gönderilir.",
    tips:
      "Yakıtı yönet; gereksiz hızlanma tüketimi artırır. Zombi sürüsünü yüksek hızda ezmek daha fazla para getirir. Garajda önce motor ve yakıt deposunu yükseltmek ilk bölümlerde en hızlı ilerlemeyi sağlar.",
    embedPath: "/games/zombi-surusu/index.html",
    icon: "Truck",
    difficulty: "orta",
    orientation: "landscape",
    featured: true,
    published: true,
    controls: ["Ok tuşları / WASD", "Boşluk", "Shift", "Dokunmatik"],
    tags: ["zombi", "araba", "fizik", "sürüş", "hız", "skor", "açık kaynak"],
    categories: ["arcade", "hiz"],
  },
];

export const publishedGames = games.filter((game) => game.published);

export function getGame(slug: string) {
  return games.find((game) => game.slug === slug);
}

export function getCategory(slug: string) {
  return categories.find((category) => category.slug === slug);
}

export function categoryName(slug: string) {
  const category = getCategory(slug);
  if (category) return category.name;

  return slug
    .replace(/-/g, " ")
    .replace(/\b\w/g, (letter) => letter.toLocaleUpperCase("tr"));
}

export function getGamesByCategory(slug: string) {
  return publishedGames.filter((game) => game.categories.includes(slug as CategorySlug));
}

export function relatedGames(game: Game, limit = 4) {
  return publishedGames
    .filter((candidate) => candidate.slug !== game.slug)
    .map((candidate) => ({
      game: candidate,
      score: candidate.categories.filter((category) => game.categories.includes(category)).length,
    }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.game);
}

export function searchGames(query: string) {
  const term = query.trim().toLocaleLowerCase("tr");
  if (!term) return publishedGames;

  return publishedGames.filter((game) =>
    [
      game.title,
      game.tagline,
      game.description,
      ...game.tags,
      ...game.categories.map(categoryName),
    ]
      .join(" ")
      .toLocaleLowerCase("tr")
      .includes(term),
  );
}

export function randomGame() {
  return publishedGames[Math.floor(Math.random() * publishedGames.length)];
}
