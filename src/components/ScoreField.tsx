import { useSyncExternalStore } from "react";

import { cn } from "@/lib/utils";
import { getScoreScale, subscribeScoreScale, SCORE_SCALES } from "@/lib/score-scale";

export function ScoreField({
  value,
  onChange,
  name,
  roomy = false,
}: {
  value: string;
  onChange: (value: string) => void;
  name?: string;
  roomy?: boolean;
}) {
  const scale = useSyncExternalStore(subscribeScoreScale, getScoreScale, () => SCORE_SCALES[0]);
  const filled = value.trim().length > 0;
  const prompt = roomy && !filled;
  const wide = scale.max > 5;

  return (
    <label className={cn("flex shrink-0 items-center", roomy ? "h-8" : "h-6", prompt ? "" : roomy ? "gap-2" : "gap-1.5")}>
      {prompt ? null : (
        <span
          className={cn(
            "leading-none font-medium text-muted-foreground",
            roomy ? "text-sm" : "text-xs",
          )}
        >
          Ocena
        </span>
      )}
      <input
        value={value}
        inputMode={scale.decimals === 0 ? "numeric" : "decimal"}
        placeholder={prompt ? "Unesi ocenu" : "–"}
        aria-label={name ? `Ocena: ${name}` : "Ocena"}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          "rounded-full border text-center leading-none outline-none",
          "placeholder:text-muted-foreground/70",
          "focus-visible:ring-2 focus-visible:ring-ring/60",
          prompt
            ? "h-8 w-[7.75rem] px-3 text-sm"
            : cn(
                "px-0.5 tabular-nums focus:placeholder:text-transparent",
                roomy ? (wide ? "h-8 w-14 text-sm" : "h-8 w-12 text-sm") : wide ? "h-6 w-11 text-xs" : "h-6 w-9 text-xs",
              ),
          filled
            ? "border-foreground/30 bg-foreground/10 text-foreground"
            : "border-dashed border-foreground/30 bg-background text-foreground",
        )}
      />
    </label>
  );
}
