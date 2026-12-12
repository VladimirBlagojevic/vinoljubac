import { useSyncExternalStore } from "react";

import { cn } from "@/lib/utils";
import { getScoreScale, subscribeScoreScale, SCORE_SCALES } from "@/lib/score-scale";

/** A complete score, or the digits before a trailing decimal while typing. */
function sliderAmount(value: string, min: number, max: number): number | null {
  const source = value.endsWith(".") ? value.slice(0, -1) : value;
  if (!source) return null;
  const amount = Number(source);
  if (!Number.isFinite(amount) || amount < min || amount > max) return null;
  return amount;
}

export function ScoreControl({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const scale = useSyncExternalStore(subscribeScoreScale, getScoreScale, () => SCORE_SCALES[0]);
  const amount = sliderAmount(value, scale.min, scale.max);
  const filled = amount !== null;
  const position = filled ? amount : scale.min;
  const fill = filled ? `${((amount - scale.min) / (scale.max - scale.min)) * 100}%` : "0%";

  return (
    <div className="flex h-14 items-center gap-3 rounded-full border border-border bg-card pr-1.5 pl-4 focus-within:ring-2 focus-within:ring-ring/60">
      <span className="shrink-0 text-sm font-medium text-muted-foreground">Ocena</span>
      <input
        type="range"
        min={scale.min}
        max={scale.max}
        step={scale.decimals === 0 ? 1 : 0.1}
        value={position}
        data-empty={filled ? undefined : "true"}
        aria-label="Klizač ocene"
        aria-valuetext={filled ? (scale.decimals === 0 ? String(amount) : amount.toFixed(1)) : "prazno"}
        onChange={(event) =>
          onChange(
            scale.decimals === 0
              ? String(Math.round(Number(event.target.value)))
              : Number(event.target.value).toFixed(1),
          )
        }
        className="score-slider min-w-0 flex-1"
        style={{ ["--fill" as string]: fill }}
      />
      <input
        value={value}
        inputMode={scale.decimals === 0 ? "numeric" : "decimal"}
        placeholder="–"
        aria-label="Ocena"
        data-score-input=""
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          "h-11 shrink-0 rounded-full border text-center text-lg leading-none font-semibold tabular-nums outline-none",
          scale.max > 5 ? "w-[4.75rem]" : "w-16",
          "placeholder:text-muted-foreground/70 focus:placeholder:text-transparent",
          value.trim()
            ? "border-foreground/30 bg-foreground/10 text-foreground"
            : "border-dashed border-foreground/30 bg-background text-foreground",
        )}
      />
    </div>
  );
}
