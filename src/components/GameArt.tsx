import { GameIcon } from "./GameIcon";
import { cn } from "@/lib/utils";
import type { Game } from "@/data/games";

export function GameArt({
  game,
  className,
  compact = false,
}: {
  game: Game;
  className?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-md border border-border bg-[hsl(30_14%_5%)]",
        className,
      )}
    >
      <div className="absolute inset-0 screen-grid opacity-30" aria-hidden="true" />
      <div className="absolute inset-0 scanlines opacity-70" aria-hidden="true" />
      <div
        className={cn(
          "relative flex h-full flex-col justify-between",
          compact ? "p-3" : "p-4",
        )}
      >
        <div className="flex items-center justify-between font-mono text-[10px] text-muted-foreground">
          <span>{game.difficulty}</span>
          <span>{game.orientation === "portrait" ? "9:16" : "16:9"}</span>
        </div>

        <div className="flex items-center justify-center">
          <GameIcon
            name={game.icon}
            className={cn("text-foreground/75", compact ? "h-8 w-8" : "h-11 w-11")}
          />
        </div>

        <div className="min-w-0">
          <div
            className={cn(
              "truncate font-display font-medium text-foreground",
              compact ? "text-sm" : "text-base",
            )}
          >
            {game.title}
          </div>
          {!compact && (
            <div className="truncate text-xs text-muted-foreground">{game.tagline}</div>
          )}
        </div>
      </div>
    </div>
  );
}
