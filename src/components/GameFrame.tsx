"use client";

import { useEffect, useRef, useState } from "react";
import { HardDrive, Maximize2, RotateCcw } from "lucide-react";
import { Button } from "./ui/button";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

type GameFrameProps = {
  slug: string;
  title: string;
  src: string;
  orientation: "landscape" | "portrait";
};

function bestKey(slug: string) {
  return `oyunkose:best:${slug}`;
}

export function GameFrame({ slug, title, src, orientation }: GameFrameProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const sessionRef = useRef<string>("");
  const [best, setBest] = useState(0);
  const [last, setLast] = useState<number | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const stored = Number(window.localStorage.getItem(bestKey(slug)) ?? "0");
    if (Number.isFinite(stored)) setBest(stored);

    if (!sessionRef.current) {
      sessionRef.current =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `session-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    }

    fetch(`${site.apiUrl}/api/v1/games/${slug}/play`, { method: "POST" }).catch(() => {
      // The game itself never depends on the API being up.
    });
  }, [slug]);

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin) return;

      const data = event.data as { type?: string; value?: unknown } | null;
      if (!data || data.type !== "oyunkose:score" || typeof data.value !== "number") return;

      const value = Math.max(0, Math.min(1_000_000_000, Math.floor(data.value)));
      setLast(value);
      setBest((previous) => {
        const next = Math.max(previous, value);
        window.localStorage.setItem(bestKey(slug), String(next));
        return next;
      });

      fetch(`${site.apiUrl}/api/v1/scores`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          gameSlug: slug,
          value,
          sessionId: sessionRef.current,
        }),
      }).catch(() => {
        // Local score already saved; global submit is best effort.
      });
    }

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [slug]);

  function reload() {
    setReloadKey((key) => key + 1);
    setLast(null);
  }

  async function fullscreen() {
    try {
      await iframeRef.current?.requestFullscreen();
    } catch {
      // Browsers can refuse fullscreen outside a user gesture.
    }
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] text-muted-foreground">ŞİMDİ OYNANIYOR</span>
          <span className="text-sm text-foreground">{title}</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] text-muted-foreground">
            REKOR{" "}
            <span className="text-foreground tabular">{best ? best.toLocaleString("tr-TR") : "—"}</span>
          </span>
          <span className="font-mono text-[10px] text-muted-foreground">
            SON{" "}
            <span className="text-foreground tabular">
              {last === null ? "—" : last.toLocaleString("tr-TR")}
            </span>
          </span>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={reload}
            aria-label="Oyunu yeniden başlat"
            title="Yeniden başlat"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
          </Button>
          <Button variant="secondary" size="sm" onClick={fullscreen} className="gap-1.5">
            <Maximize2 className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span className="hidden sm:inline">Tam ekran</span>
          </Button>
        </div>
      </div>

      <div className="bg-[#0b0a08] p-2">
        <div
          className={cn(
            "relative mx-auto overflow-hidden rounded-sm border border-border",
            orientation === "portrait"
              ? "aspect-[9/16] max-h-[72vh] w-full max-w-[420px]"
              : "aspect-[16/10] w-full",
          )}
        >
          <iframe
            key={reloadKey}
            ref={iframeRef}
            src={src}
            title={`${title} oyunu`}
            className="absolute inset-0 h-full w-full border-0"
            allow="fullscreen; gamepad"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-2.5 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <HardDrive className="h-3.5 w-3.5" strokeWidth={1.5} />
          Skor bu cihazda saklanır
        </span>
        <span className="font-mono text-[10px]">
          {orientation === "portrait" ? "9:16" : "16:9"}
        </span>
      </div>
    </div>
  );
}
