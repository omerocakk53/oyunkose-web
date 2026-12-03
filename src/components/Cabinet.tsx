import { cn } from "@/lib/utils";

const snake = new Set([62, 63, 64, 65, 66]);
const head = 66;
const food = 41;
const cells = Array.from({ length: 108 }, (_, index) => index);

export function Cabinet() {
  return (
    <div className="relative mx-auto w-full max-w-[420px]">
      <div className="pixel-panel rounded-xl bg-[#241f1a] p-3">
        <div className="rounded-lg border border-border bg-[#1b1815] px-4 py-3">
          <div className="flex items-center justify-between">
            <span className="font-display text-sm font-medium tracking-tight text-foreground">
              OyunKöşe
            </span>
            <span className="font-pixel text-[7px] text-primary">1 JETON</span>
          </div>
          <div className="mt-2 h-1 w-full bg-primary/70" />
        </div>

        <div className="mt-3 rounded-lg border border-border bg-[#0f0d0b] p-2">
          <div className="relative aspect-[4/3] overflow-hidden rounded-sm border border-border bg-[#0b0a08]">
            <div className="absolute inset-0 screen-grid opacity-30" aria-hidden="true" />
            <div className="absolute inset-0 scanlines opacity-60" aria-hidden="true" />

            <div className="relative grid h-full w-full grid-cols-12 grid-rows-9 gap-px p-3">
              {cells.map((cell) => (
                <div
                  key={cell}
                  className={cn(
                    "rounded-[1px]",
                    cell === head && "bg-primary",
                    snake.has(cell) && cell !== head && "bg-primary/50",
                    cell === food && "bg-foreground",
                  )}
                />
              ))}
            </div>

            <div className="absolute bottom-2 left-3 flex items-center gap-2 font-pixel text-[7px] text-muted-foreground">
              <span>SKOR</span>
              <span className="font-mono text-[10px] tabular text-foreground">0240</span>
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between rounded-lg border border-border bg-[#1b1815] px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="relative h-7 w-7 rounded-full border border-border bg-[#2e2822]">
              <div className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#4a4035]" />
            </div>
            <div className="flex gap-2">
              <span className="h-3 w-3 rounded-full bg-primary" />
              <span className="h-3 w-3 rounded-full bg-[#4a4035]" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-pixel text-[7px] text-muted-foreground">CREDIT</span>
            <span className="font-mono text-xs tabular text-foreground">01</span>
          </div>
        </div>
      </div>

      <div className="mt-2 flex items-center justify-between px-2 font-mono text-[10px] text-muted-foreground">
        <span>YILAN · ARCADE</span>
        <span className="text-primary">1 JETON</span>
      </div>
    </div>
  );
}
