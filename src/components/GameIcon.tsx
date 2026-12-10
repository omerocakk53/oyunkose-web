import {
  Apple,
  ArrowUpFromLine,
  Blocks,
  Bomb,
  Brain,
  Circle,
  CircleDot,
  Crown,
  Footprints,
  Gauge,
  Gamepad2,
  Grid2X2,
  Grid3X3,
  Hand,
  Layers,
  Move,
  Orbit,
  Palette,
  Pickaxe,
  Puzzle,
  Route,
  Sigma,
  Target,
  TowerControl,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const iconMap: Record<string, LucideIcon> = {
  Apple,
  ArrowUpFromLine,
  Blocks,
  Bomb,
  Brain,
  Circle,
  CircleDot,
  Crown,
  Footprints,
  Gauge,
  Gamepad2,
  Grid2X2,
  Grid3X3,
  Hand,
  Layers,
  Move,
  Orbit,
  Palette,
  Pickaxe,
  Puzzle,
  Route,
  Sigma,
  Target,
  TowerControl,
  Zap,
};

export function GameIcon({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const Icon = iconMap[name] ?? Gamepad2;
  return <Icon className={cn("shrink-0", className)} strokeWidth={1.5} aria-hidden="true" />;
}
