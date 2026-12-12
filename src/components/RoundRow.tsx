import { Link } from "react-router-dom";

import type { Wine } from "@/data/wines";
import { ScoreField } from "@/components/ScoreField";

export function RoundRow({
  wine,
  number,
  score,
  onScore,
}: {
  wine: Wine;
  number: number;
  score: string;
  onScore: (score: string) => void;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-3 py-2">
      <Link
        to={`/vino/${wine.id}`}
        className="grid min-w-0 flex-1 grid-cols-[auto_minmax(0,1fr)] gap-x-1.5 focus-visible:ring-3 focus-visible:ring-ring"
      >
        <span className="text-sm leading-tight text-muted-foreground tabular-nums">{number}</span>
        <span className="flex min-w-0 items-baseline gap-1.5">
          <span className="min-w-0 truncate text-base leading-tight font-semibold">{wine.name}</span>
          {wine.stand ? (
            <span className="shrink-0 text-sm leading-tight text-muted-foreground">{wine.stand}</span>
          ) : null}
        </span>
        <span />
        <span className="flex min-w-0 items-center gap-1 text-sm leading-tight text-muted-foreground">
          <span className="shrink-0 text-xs leading-none" aria-hidden="true">
            {wine.flag}
          </span>
          <span className="truncate">{wine.producer}</span>
        </span>
      </Link>
      <ScoreField value={score} name={wine.name} onChange={onScore} />
    </div>
  );
}
