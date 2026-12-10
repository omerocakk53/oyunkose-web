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
    slug: "makasci",
    title: "Makasçı",
    tagline: "Ray makasını çevir, hızlanan treni kurtar",
    description:
      "Retro bir gece hattında hızlanan treni yönet. Önüne çıkan enkazdan kaçmak için makasları zamanında çevir, kömür ve altın topla, son saniye manevralarıyla kombo yap.",
    howToPlay:
      "Sol ve sağ ok tuşları veya A / D ile treni komşu raya geçir. Dokunmatikte ekranın soluna ya da sağına dokun. Engellere çarpmadan ilerle; kömür +10, altın +50 puan verir.",
    tips:
      "Altın ve kömür genelde güvenli raydadır; onları takip et. Engelin hemen önünde yaptığın manevra 'Makas' bonusu kazandırır. Kombo süresi dolmadan yeni bir toplama yap.",
    embedPath: "/games/makasci/index.html",
    icon: "Route",
    difficulty: "orta",
    orientation: "landscape",
    featured: true,
    published: true,
    controls: ["Ok tuşları", "A / D", "Dokunmatik"],
    tags: ["retro", "tren", "ray", "refleks", "arcade", "skor"],
    categories: ["arcade", "hiz"],
  },
  {
    slug: "derin-maden",
    title: "Derin Maden",
    tagline: "Aşağı kaz, fenerini koru ve 144 metre derindeki ana damarı kır",
    description:
      "Fenerinin ışığında cevher damarlarını kaz, 144 metre derindeki ana damarı bul. Aynı madeni art arda topladığında damar zinciri büyür; yağ bidonları ve sandıklarla yükseltmeleri aç. Fener sönerse maden karanlığa gömülür.",
    howToPlay:
      "Ok tuşları veya W A S D ile madene doğru ilerle; dokunmatikte yön tuşlarını ya da ekranı kaydırmayı kullan. Taşa doğru basılı tutunca matkap açar. Cevherleri topla, altın ve elmaslar için derine in. Yağ bidonları feneri doldurur, sandıklar matkap ve damar bonusu verir.",
    tips:
      "Aynı cevheri art arda kazmak DAMAR zincirini ve puan çarpanını büyütür; farklı cevhere geçmeden önce çevreni tara. Fenerin azsa lav ve gaz ceplerinden uzak dur. Her 12 metrede derinlik çarpanı artar; cesur ama planlı in.",
    embedPath: "/games/derin-maden/index.html",
    icon: "Pickaxe",
    difficulty: "orta",
    orientation: "landscape",
    featured: true,
    published: true,
    controls: ["Ok tuşları", "W A S D", "Dokunmatik", "Kaydırma"],
    tags: ["maden", "kazı", "cevher", "altın", "derinlik", "retro", "arcade", "skor"],
    categories: ["arcade", "zeka"],
  },
  {
    slug: "kup-birlestir",
    title: "Küp Birleştir",
    tagline: "Aynı sayılı küpleri buluştur, tahtayı büyüt",
    description:
      "4x4 tahtada 2'lik küplerle başla. Aynı sayıları birleştirerek 4, 8, 16… ve 2048'e ulaş. Her hamlede yeni küp gelir; tahta dolmadan en yüksek sayıyı kur.",
    howToPlay:
      "Ok tuşları veya W A S D ile tahtayı kaydır; dokunmatikte tahtayı parmağınla sürükle. Aynı sayılı iki küp birleşir ve puan kazandırır. Her hamleden sonra rastgele bir 2 veya 4 küpü belirir.",
    tips:
      "Köşeleri boş tut ve büyük küpü tek yönde biriktir. Hamle yapmadan önce kaydırmanın tüm satırı nasıl etkileyeceğini düşün. 2048'i kurmak ekstra puan getirir.",
    embedPath: "/games/kup-birlestir/index.html",
    icon: "Blocks",
    difficulty: "orta",
    orientation: "landscape",
    featured: false,
    published: true,
    controls: ["Ok tuşları", "W A S D", "Dokunmatik"],
    tags: ["2048", "birleştirme", "bulmaca", "zeka", "retro", "skor"],
    categories: ["zeka", "bulmaca"],
  },
  {
    slug: "tugla-kir",
    title: "Tuğla Kır",
    tagline: "Raket sende, tuğlalar neon. Duvara çarptır, hattı temizle",
    description:
      "Neon bir duvara dizilmiş tuğlaları top ve raketle kır. Canlarını koru, güç kapsüllerini yakala, kombo yaparak yüksek skora ulaş. Her temizlenen bölüm hızı artırır.",
    howToPlay:
      "Fare veya parmakla raketi kaydır; ok tuşları ya da A / D de çalışır. Topa raketle vur, tuğlaları kır. Top düşerse bir can gider; 3 canın var. Bölümü temizleyince bir sonraki seviyeye geçersin.",
    tips:
      "Topu raketin kenarıyla değil ortasıyla karşıla; açıyı kontrol et. Güç kapsülleri geniş raket veya üç top verir. Tuğlaları seri kırınca kombo çarpanı artar.",
    embedPath: "/games/tugla-kir/index.html",
    icon: "Layers",
    difficulty: "kolay",
    orientation: "landscape",
    featured: false,
    published: true,
    controls: ["Fare", "Dokunmatik", "Ok tuşları", "A / D"],
    tags: ["breakout", "tuğla", "neon", "arcade", "refleks", "skor"],
    categories: ["arcade", "hiz"],
  },
  {
    slug: "devre-yilan",
    title: "Devre Yılanı",
    tagline: "Devre kartında çip topla; duvara ve kendine çarpma",
    description:
      "Devre kartındaki yılanı büyüt, çipleri topla ve kendi izinden uzak dur. Altın çipler daha çok puan verir; hızlı toplamalar kombo yapar. Her 5 çipte hız artar.",
    howToPlay:
      "Ok tuşları veya W A S D ile yılanın yönünü değiştir; dokunmatikte ekranı kaydır. Çipleri topla, duvarlara ve kendi gövdene çarpmadan ilerle. Altın çip +50, normal çip +10 puan verir.",
    tips:
      "Kuyruğunu takip ederek güvenli bir döngü kur. Kombo süresi dolmadan yeni çip topla. Hız her 5 çipte arttığı için erken oyunda alanı geniş kullan.",
    embedPath: "/games/devre-yilan/index.html",
    icon: "Orbit",
    difficulty: "orta",
    orientation: "landscape",
    featured: false,
    published: true,
    controls: ["Ok tuşları", "W A S D", "Dokunmatik"],
    tags: ["yılan", "snake", "devre", "arcade", "refleks", "skor"],
    categories: ["arcade", "hiz"],
  },
  {
    slug: "kule-yig",
    title: "Kule Yığ",
    tagline: "Hareket eden blokları tam üst üste bırak, gökyüzüne yüksel",
    description:
      "Şehir siluetinin önünde hareket eden blokları tam üst üste bırakarak kuleyi büyüt. Her isabetli bırakış kat ekler; mükemmel hizalama kombo ve ekstra puan kazandırır. Kaçırırsan kule devrilir.",
    howToPlay:
      "Blok hareket ederken boşluk tuşuna, Enter'a veya ekrana dokunarak bırak. Blok alttaki katın üzerine ne kadar iyi oturursa o kadar yüksek puan alırsın. Tam hizalama kombo başlatır.",
    tips:
      "Bloğun hızını izle; merkeze yaklaşırken bırak. Mükemmel bırakışlar seri hâlinde kombo çarpanını büyütür. Kamera yükseldikçe ritmi korumak için erken bırakmayı dene.",
    embedPath: "/games/kule-yig/index.html",
    icon: "TowerControl",
    difficulty: "kolay",
    orientation: "landscape",
    featured: false,
    published: true,
    controls: ["Boşluk", "Enter", "Dokunmatik"],
    tags: ["kule", "yığma", "denge", "arcade", "refleks", "skor"],
    categories: ["arcade", "hiz"],
  },
  {
    slug: "mayin-tarlasi",
    title: "Mayın Tarlası",
    tagline: "Tarlayı tara, mayınları işaretle, güvenli kareleri aç",
    description:
      "9x9 tarlada 10 mayın saklı. Sayıları okuyarak mayınlı kareleri işaretle, güvenli kareleri aç ve tarlayı temizle. İlk karen her zaman güvenli; hızlı bitir, yüksek puan al.",
    howToPlay:
      "Güvenli kareyi açmak için dokun veya tıkla. Mayın işaretlemek için bayrak düğmesini açıp karelere dokun; masaüstünde sağ tık da bayrak koyar. Sayılar komşu karelerdeki mayın sayısını gösterir.",
    tips:
      "Önce sıfır komşulu kareleri açarak geniş alanlar aç. Sayıları birleştirerek mayın konumlarını daralt. Bayrakları yanlış koyarsan tarla temizlenmez; emin olmadan işaretleme.",
    embedPath: "/games/mayin-tarlasi/index.html",
    icon: "Bomb",
    difficulty: "orta",
    orientation: "landscape",
    featured: false,
    published: true,
    controls: ["Dokun / tıkla", "Sağ tık", "Bayrak düğmesi", "F"],
    tags: ["mayın", "minesweeper", "mantık", "zeka", "klasik", "skor"],
    categories: ["zeka", "klasik"],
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
  if (publishedGames.length === 0) return undefined;
  return publishedGames[Math.floor(Math.random() * publishedGames.length)];
}
