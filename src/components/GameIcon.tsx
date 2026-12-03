import {
  Blocks,
  Bomb,
  Brain,
  Circle,
  Gauge,
  Gamepad2,
  Grid2X2,
  Grid3X3,
  Hand,
  Layers,
  Move,
  Palette,
  Puzzle,
  Route,
  Sigma,
  Target,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const iconMap: Record<string, LucideIcon> = {
  Blocks,
  Bomb,
  Brain,
  Circle,
  Gauge,
  Gamepad2,
  Grid2X2,
  Grid3X3,
  Hand,
  Layers,
  Move,
  Palette,
  Puzzle,
  Route,
  Sigma,
  Target,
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
