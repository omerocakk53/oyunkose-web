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
