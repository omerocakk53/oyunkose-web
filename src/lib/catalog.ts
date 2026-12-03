import { cache } from "react";
import {
  categories as fallbackCategories,
  categoryName,
  games as fallbackGames,
  type Category,
  type CategorySlug,
  type Game,
} from "@/data/games";
import { site } from "@/lib/site";

type ApiCategory = {
  slug: string;
  name: string;
  description: string | null;
  icon: string | null;
  order: number;
};

type ApiGame = {
  slug: string;
  title: string;
  tagline: string | null;
  description: string;
  howToPlay: string;
  tips: string | null;
  embedPath: string;
  icon: string | null;
  difficulty: string;
  orientation: string;
  featured: boolean;
  published: boolean;
  categories: { slug: string; name: string; icon: string | null }[];
};

type ListResponse<T> = { items: T[] };

async function getJson<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${site.apiUrl}/api/v1${path}`, {
      next: { revalidate: 60 },
    });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

function toGame(raw: ApiGame): Game {
  const fallback = fallbackGames.find((game) => game.slug === raw.slug);
  const difficulty =
    raw.difficulty === "kolay" || raw.difficulty === "orta" || raw.difficulty === "zor"
      ? raw.difficulty
      : "orta";

  return {
    slug: raw.slug,
    title: raw.title,
    tagline: raw.tagline ?? fallback?.tagline ?? "",
    description: raw.description,
    howToPlay: raw.howToPlay,
    tips: raw.tips ?? fallback?.tips ?? "",
    embedPath: raw.embedPath,
    icon: raw.icon ?? fallback?.icon ?? "Gamepad2",
    difficulty,
    orientation: raw.orientation === "portrait" ? "portrait" : "landscape",
    featured: raw.featured,
    published: raw.published,
    controls: fallback?.controls ?? [],
    tags: fallback?.tags ?? [],
    categories: raw.categories.map((category) => category.slug as CategorySlug),
  };
}

function toCategory(raw: ApiCategory): Category {
  const fallback = fallbackCategories.find((category) => category.slug === raw.slug);

  return {
    slug: raw.slug as CategorySlug,
    name: raw.name,
    description: raw.description ?? fallback?.description ?? "",
    icon: raw.icon ?? fallback?.icon ?? "Gamepad2",
  };
}

export const getCatalog = cache(async () => {
  const [gameData, categoryData] = await Promise.all([
    getJson<ListResponse<ApiGame>>("/games?limit=60&sort=title"),
    getJson<ListResponse<ApiCategory>>("/categories"),
  ]);

  return {
    games: gameData ? gameData.items.map(toGame) : fallbackGames.filter((game) => game.published),
    categories: categoryData
      ? categoryData.items.map(toCategory)
      : fallbackCategories,
  };
});

export function relatedGamesFrom(game: Game, games: Game[], limit = 4) {
  return games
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

export function searchCatalog(games: Game[], query: string) {
  const term = query.trim().toLocaleLowerCase("tr");
  if (!term) return games;

  return games.filter((game) =>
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
