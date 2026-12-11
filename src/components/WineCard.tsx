import { useState } from "react";
import { Link } from "react-router-dom";

import type { Wine } from "@/data/wines";
import { formatPrice } from "@/lib/format";
import { capitalizeGrapeList } from "@/lib/grapes";
import { TypeMarks } from "@/components/TypeMarks";
import { ScoreField } from "@/components/ScoreField";
import { isTasted, type TastingNote } from "@/lib/tasting";

export function WineCard({
  wine,
  note,
  onScore,
}: {
  wine: Wine;
  note: TastingNote | undefined;
  onScore: (score: string) => void;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const tasted = isTasted(note);
  const hasNote = Boolean(note?.note.trim());
  const hasImpression = Boolean(note && (note.liked || note.again));

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card text-foreground shadow-sm">
      <Link
        to={`/vino/${wine.id}`}
        className="focus-visible:ring-3 focus-visible:ring-ring"
      >
        <div className="flex h-56 items-center justify-center bg-[#14120f] sm:h-64">
          {!wine.image || imageFailed ? (
            <p className="px-4 text-center text-base text-white">
              {wine.image ? "Slika nije učitana" : "Nema fotografije boce"}
            </p>
          ) : (
            <img
              src={wine.image}
              alt={`${wine.name}, ${wine.producer}`}
              width={300}
              height={300}
              loading={wine.order < 4 ? "eager" : "lazy"}
              className="h-full w-full object-contain"
              onError={() => setImageFailed(true)}
            />
          )}
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-baseline gap-2">
            <Link
              to={`/vino/${wine.id}`}
              className="min-w-0 text-xs font-medium text-muted-foreground focus-visible:ring-3 focus-visible:ring-ring"
            >
              {wine.flag} {wine.country}
            </Link>
            {wine.stand ? (
              <span className="shrink-0 text-sm text-muted-foreground">{wine.stand}</span>
            ) : null}
          </div>
          <ScoreField roomy value={note?.score ?? ""} name={wine.name} onChange={onScore} />
        </div>
        <Link
          to={`/vino/${wine.id}`}
          className="flex flex-1 flex-col gap-2 focus-visible:ring-3 focus-visible:ring-ring"
        >
          <h2 className="text-xl leading-tight font-semibold tracking-tight">{wine.name}</h2>
        </Link>
        <Link
          to={`/vino/${wine.id}`}
          className="truncate text-base leading-snug focus-visible:ring-3 focus-visible:ring-ring"
        >
          {wine.producer}
        </Link>
        <Link
          to={`/vino/${wine.id}`}
          className="flex flex-col gap-2 focus-visible:ring-3 focus-visible:ring-ring"
        >
          {wine.vintage ? (
            <p className="text-sm leading-snug text-muted-foreground">Berba {wine.vintage}</p>
          ) : null}
          {wine.grape ? <p className="text-sm leading-snug">{capitalizeGrapeList(wine.grape)}</p> : null}
          <TypeMarks wine={wine} />
        </Link>
        {tasted ? (
          <p className="flex flex-wrap gap-2 text-sm font-semibold">
            {hasImpression ? (
              <span className="rounded-full bg-secondary px-3 py-1">Utisak</span>
            ) : null}
            {hasNote ? (
              <span className="rounded-full bg-secondary px-3 py-1">Beleška</span>
            ) : null}
          </p>
        ) : null}
        {wine.priceRsd != null || wine.vivinoUrl ? (
          <div className="mt-auto flex items-baseline justify-between gap-3">
            {wine.priceRsd != null ? (
              <Link
                to={`/vino/${wine.id}`}
                className="text-base font-semibold focus-visible:ring-3 focus-visible:ring-ring"
              >
                {formatPrice(wine.priceRsd)}
              </Link>
            ) : (
              <span />
            )}
            {wine.vivinoUrl ? (
              <a
                href={wine.vivinoUrl}
                target="_blank"
                rel="noreferrer"
                className="shrink-0 py-1 text-xs text-muted-foreground underline decoration-foreground/30 underline-offset-2"
              >
                {wine.linkLabel ?? "Vivino"}
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
    </article>
  );
}
