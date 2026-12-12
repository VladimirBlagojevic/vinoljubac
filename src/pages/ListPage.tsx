import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { isTasted } from "@/lib/tasting";
import { useTasting } from "@/tasting-context";
import { RoundRow } from "@/components/RoundRow";
import { WineCard } from "@/components/WineCard";
import { FilterBar } from "@/components/FilterBar";
import { clearReturnToCurrentSalon, useEvent } from "@/event-context";
import { EMPTY_FILTERS, filtersAreNarrow, groupWines, listFilterKey, readListFilters, wineMatches, type Filters } from "@/lib/catalog";

const SCROLL_KEY = "vinoljubac-list-scroll";
const DENSITY_KEY = "vinoljubac-list-density";

type Density = "cards" | "compact";

function readDensity(): Density {
  if (typeof localStorage === "undefined") return "cards";
  return localStorage.getItem(DENSITY_KEY) === "compact" ? "compact" : "cards";
}

export function ListPage() {
  const { event, events, selectEvent } = useEvent();
  const tasting = useTasting();
  const [filters, setFilters] = useState<Filters>(() => readListFilters(event));
  const [density, setDensity] = useState<Density>(readDensity);

  function chooseDensity(next: Density) {
    setDensity(next);
    localStorage.setItem(DENSITY_KEY, next);
  }

  useEffect(() => {
    clearReturnToCurrentSalon();
  }, []);

  useEffect(() => {
    localStorage.setItem(listFilterKey(event.id), JSON.stringify(filters));
  }, [event.id, filters]);

  useEffect(() => {
    const raw = sessionStorage.getItem(SCROLL_KEY);
    if (!raw) return;
    sessionStorage.removeItem(SCROLL_KEY);
    const y = Number(raw);
    if (!Number.isFinite(y)) return;
    requestAnimationFrame(() => window.scrollTo(0, y));
  }, []);

  const visible = useMemo(
    () => event.wines.filter((wine) => wineMatches(wine, filters, tasting.notes, event.rotations)),
    [event.rotations, event.wines, filters, tasting.notes],
  );
  const groups = useMemo(
    () => groupWines(visible, filters.version ?? filters.group, event.rotations, filters.round),
    [event.rotations, filters.group, filters.round, filters.version, visible],
  );

  const roundWines = useMemo(() => {
    if (!filters.version || !filters.round) return null;
    const ids = event.rotations[filters.version][filters.round - 1] ?? [];
    const byId = new Map(event.wines.map((wine) => [wine.id, wine]));
    return ids.flatMap((id) => {
      const wine = byId.get(id);
      return wine ? [wine] : [];
    });
  }, [event.rotations, event.wines, filters.round, filters.version]);
  const loggedCount = roundWines
    ? roundWines.filter((wine) => isTasted(tasting.notes[wine.id])).length
    : tasting.loggedCount;
  const total = roundWines ? roundWines.length : event.wines.length;

  const emptyMessage = emptyCopy(filters, loggedCount, total);
  let rowNumber = 0;

  return (
    <div className="min-h-svh" onClick={rememberScrollFromLink}>
      <FilterBar
        event={event}
        events={events}
        onSelectEvent={selectEvent}
        filters={filters}
        countries={event.countries}
        loggedCount={loggedCount}
        total={total}
        shown={visible.length}
        onChange={setFilters}
        onExport={tasting.exportNotes}
        onReset={() => setFilters({ ...EMPTY_FILTERS, group: filters.group })}
        density={density}
        onDensity={chooseDensity}
      />
      <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-4 pb-12">
        {visible.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card px-5 py-8">
            <p className="text-xl leading-snug font-semibold">{emptyMessage}</p>
            {filtersAreNarrow(filters) ? (
              <button
                type="button"
                className="mt-4 text-lg font-semibold underline"
                onClick={() => setFilters({ ...EMPTY_FILTERS, group: filters.group })}
              >
                Poništi filtere
              </button>
            ) : null}
          </div>
        ) : (
          groups.map((group) => (
            <section key={group.id} className="flex flex-col gap-3">
              <RoundHeading
                title={group.title}
                count={group.wines.length}
                round={roundIndex(group.id)}
                lastRound={filters.version ? event.rotations[filters.version].length : 0}
                onRound={(round) => setFilters({ ...filters, round })}
              />
              <ul className={density === "compact" ? "flex flex-col gap-2" : "grid grid-cols-1 gap-3 lg:grid-cols-3"}>
                {group.wines.map((wine) => {
                  rowNumber += 1;
                  const number = rowNumber;
                  return (
                  <li key={`${group.id}-${wine.id}`}>
                    {density === "compact" ? (
                      <RoundRow
                        wine={wine}
                        number={number}
                        score={tasting.notes[wine.id]?.score ?? ""}
                        onScore={(score) => tasting.setScore(wine.id, score)}
                      />
                    ) : (
                      <WineCard
                        wine={wine}
                        note={tasting.notes[wine.id]}
                        onScore={(score) => tasting.setScore(wine.id, score)}
                      />
                    )}
                  </li>
                  );
                })}
              </ul>
            </section>
          ))
        )}
      </main>
    </div>
  );
}

function roundIndex(id: string): number | null {
  const match = /^krug-(\d+)$/.exec(id);
  if (!match) return null;
  const round = Number(match[1]);
  return Number.isInteger(round) ? round : null;
}

function RoundHeading({
  title,
  count,
  round,
  lastRound,
  onRound,
}: {
  title: string;
  count: number;
  round: number | null;
  lastRound: number;
  onRound: (round: number) => void;
}) {
  if (round == null) {
    return (
      <h2 className="text-xl font-semibold">
        {title}
        <span className="text-base font-medium text-muted-foreground"> · {count}</span>
      </h2>
    );
  }

  const atStart = round <= 1;
  const atEnd = round >= lastRound;

  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        aria-label="Prethodni krug"
        disabled={atStart}
        className={`flex size-7 items-center justify-center ${atStart ? "text-muted-foreground/25" : "text-muted-foreground/70"}`}
        onClick={() => onRound(round - 1)}
      >
        <ChevronLeft aria-hidden="true" className="size-4" />
      </button>
      <h2 className="text-xl font-semibold">{title}</h2>
      {atEnd ? null : (
        <button
          type="button"
          aria-label="Sledeći krug"
          className="flex size-7 items-center justify-center text-muted-foreground/70"
          onClick={() => onRound(round + 1)}
        >
          <ChevronRight aria-hidden="true" className="size-4" />
        </button>
      )}
    </div>
  );
}

function rememberScrollFromLink(event: { target: EventTarget | null }) {
  const target = event.target;
  if (!(target instanceof Element) || !target.closest("a")) return;
  sessionStorage.setItem(SCROLL_KEY, String(window.scrollY));
}

function emptyCopy(filters: Filters, loggedCount: number, total: number): string {
  if (filters.view === "notes" && loggedCount === 0) {
    return "Još nema beleški. Otvori vino i zapiši utisak ili kratku rečenicu.";
  }
  if (filters.view === "untasted" && loggedCount === total && !filtersAreNarrow({ ...filters, view: "all" })) {
    return "Sva vina su zabeležena. Ostaje još samo čaša.";
  }
  if (filters.view === "notes") {
    return "Nijedna beleška ne prolazi ovaj izbor.";
  }
  if (filters.view === "untasted") {
    return "Nema neprobanih vina za ovaj izbor.";
  }
  return "Nijedno vino ne prolazi ovaj izbor. Promeni pretragu ili poništi filtere.";
}
