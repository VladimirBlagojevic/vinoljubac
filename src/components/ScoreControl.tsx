import { cn } from "@/lib/utils";

/** A complete score, or the digit before a trailing decimal while typing. */
function sliderAmount(value: string): number | null {
  const source = value.endsWith(".") ? value.slice(0, -1) : value;
  if (!source) return null;
  const amount = Number(source);
  if (!Number.isFinite(amount) || amount < 1 || amount > 5) return null;
  return amount;
}

export function ScoreControl({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const amount = sliderAmount(value);
  const filled = amount !== null;
  const position = filled ? amount : 1;
  const fill = filled ? `${((amount - 1) / 4) * 100}%` : "0%";

  return (
    <div className="flex h-14 items-center gap-3 rounded-full border border-border bg-card pr-1.5 pl-4 focus-within:ring-2 focus-within:ring-ring/60">
      <span className="shrink-0 text-sm font-medium text-muted-foreground">Ocena</span>
      <input
        type="range"
        min={1}
        max={5}
        step={0.1}
        value={position}
        data-empty={filled ? undefined : "true"}
        aria-label="Klizač ocene"
        aria-valuetext={filled ? amount.toFixed(1) : "prazno"}
        onChange={(event) => onChange(Number(event.target.value).toFixed(1))}
        className="score-slider min-w-0 flex-1"
        style={{ ["--fill" as string]: fill }}
      />
      <input
        value={value}
        inputMode="decimal"
        placeholder="–"
        aria-label="Ocena"
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          "h-11 w-16 shrink-0 rounded-full border text-center text-lg leading-none font-semibold tabular-nums outline-none",
          "placeholder:text-muted-foreground/70 focus:placeholder:text-transparent",
          value.trim()
            ? "border-foreground/30 bg-foreground/10 text-foreground"
            : "border-dashed border-foreground/30 bg-background text-foreground",
        )}
      />
    </div>
  );
}
