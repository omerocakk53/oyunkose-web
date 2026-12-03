import Link from "next/link";
import { ArrowUpRight, Clock } from "lucide-react";
import { GameArt } from "./GameArt";
import { GameIcon } from "./GameIcon";
import { categoryName, type Game } from "@/data/games";
import { cn } from "@/lib/utils";

export function GameCard({
  game,
  featured = false,
}: {
  game: Game;
  featured?: boolean;
}) {
  return (
    <Link
      href={`/oyun/${game.slug}`}
      className={cn(
        "group flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-colors hover:border-primary/40 hover:bg-secondary/40",
        featured && "sm:flex-row",
      )}
    >
      <GameArt
        game={game}
        className={cn(
          "rounded-none border-0 border-b border-border",
          featured ? "aspect-[16/10] sm:w-1/2 sm:border-b-0 sm:border-r" : "aspect-[16/10]",
        )}
      />

      <div className={cn("flex flex-1 flex-col gap-3 p-4", featured && "sm:justify-center sm:p-6")}>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <GameIcon name={game.icon} className="h-3.5 w-3.5" />
          <span>{game.categories.map(categoryName).join(" · ")}</span>
        </div>

        <div>
          <h3
            className={cn(
              "font-display font-medium text-foreground",
              featured ? "text-xl" : "text-base",
            )}
          >
            {game.title}
          </h3>
          <p
            className={cn(
              "mt-1 text-sm text-muted-foreground",
              featured ? "line-clamp-2" : "line-clamp-1",
            )}
          >
            {game.tagline}
          </p>
        </div>

        <div className="mt-auto flex items-center justify-between text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" strokeWidth={1.5} />
            {game.difficulty}
          </span>
          <span className="inline-flex items-center gap-1 text-foreground/70 transition-colors group-hover:text-primary">
            Oyna
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </span>
        </div>
      </div>
    </Link>
  );
}
