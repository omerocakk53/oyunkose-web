"use client";

import { useRouter } from "next/navigation";
import { Shuffle } from "lucide-react";
import { Button } from "./ui/button";
import { publishedGames } from "@/data/games";

export function RandomGameButton({ label = "Rastgele" }: { label?: string }) {
  const router = useRouter();

  function go() {
    const game = publishedGames[Math.floor(Math.random() * publishedGames.length)];
    router.push(`/oyun/${game.slug}`);
  }

  return (
    <Button variant="secondary" size="sm" onClick={go} className="gap-1.5">
      <Shuffle className="h-3.5 w-3.5" strokeWidth={1.5} />
      <span className="hidden sm:inline">{label}</span>
    </Button>
  );
}
