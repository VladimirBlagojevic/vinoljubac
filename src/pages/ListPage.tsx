import { useEffect, useMemo, useState } from "react";

import { useTasting } from "@/tasting-context";
import { countries, wines } from "@/data/wines";
import { RoundRow } from "@/components/RoundRow";
import { WineCard } from "@/components/WineCard";
import { FilterBar } from "@/components/FilterBar";
import type { RotationId } from "@/data/rotations";
import { EMPTY_FILTERS, filtersAreNarrow, groupWines, wineMatches, type Filters, type GroupMode, type ViewMode } from "@/lib/catalog";

const FILTER_KEY = "vinoljubac-list-filters";
const SCROLL_KEY = "vinoljubac-list-scroll";
const DENSITY_KEY = "vinoljubac-list-density";

type Density = "cards" | "compact";

function readDensity(): Density {
  if (typeof localStorage === "undefined") return "cards";
  return localStorage.getItem(DENSITY_KEY) === "compact" ? "compact" : "cards";
}

const VIEWS: ViewMode[] = ["all", "untasted", "notes"];
const VERSIONS: RotationId[] = ["v1", "v2", "v3"];

function readFilters(): Filters {
  if (typeof localStorage === "undefined") return EMPTY_FILTERS;
  try {
    const raw = localStorage.getItem(FILTER_KEY) ?? sessionStorage.getItem(FILTER_KEY);
    if (!raw) return EMPTY_FILTERS;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return EMPTY_FILTERS;
    const record = parsed as {
      query?: unknown;
      countries?: unknown;
      view?: unknown;
      group?: unknown;
      version?: unknown;
      round?: unknown;
    };
    const storedGroup = typeof record.group === "string" ? record.group : "";
    let version: RotationId | null = VERSIONS.includes(record.version as RotationId)
      ? (record.version as RotationId)
      : null;
    let group: GroupMode = "brochure";
    if (storedGroup === "v1" || storedGroup === "v2" || storedGroup === "v3") {
      version = version ?? storedGroup;
    } else if (storedGroup === "country" || storedGroup === "grape" || storedGroup === "brochure") {
      group = storedGroup;
    }
    return {
      query: typeof record.query === "string" ? record.query : "",
      countries: Array.isArray(record.countries)
        ? record.countries.filter((item): item is string => countries.includes(item))
        : [],
      view: VIEWS.includes(record.view as ViewMode) ? (record.view as ViewMode) : "all",
      group,
      version,
      round: version && typeof record.round === "number" && record.round >= 1 && record.round <= 6
        ? record.round
        : null,
    };
  } catch {
    return EMPTY_FILTERS;
  }
}

export function ListPage() {
  const tasting = useTasting();
  const [filters, setFilters] = useState<Filters>(readFilters);
  const [density, setDensity] = useState<Density>(readDensity);

  function chooseDensity(next: Density) {
    setDensity(next);
    localStorage.setItem(DENSITY_KEY, next);
  }

  useEffect(() => {
    localStorage.setItem(FILTER_KEY, JSON.stringify(filters));
  }, [filters]);

  useEffect(() => {
    const raw = sessionStorage.getItem(SCROLL_KEY);
    if (!raw) return;
    sessionStorage.removeItem(SCROLL_KEY);
    const y = Number(raw);
    if (!Number.isFinite(y)) return;
    requestAnimationFrame(() => window.scrollTo(0, y));
  }, []);

  const visible = useMemo(
    () => wines.filter((wine) => wineMatches(wine, filters, tasting.notes)),
    [filters, tasting.notes],
  );
  const groups = useMemo(
    () => groupWines(visible, filters.version ?? filters.group, filters.round),
    [filters.group, filters.round, filters.version, visible],
  );

  const emptyMessage = emptyCopy(filters, tasting.loggedCount);
  let rowNumber = 0;

  return (
    <div className="min-h-svh" onClick={rememberScrollFromLink}>
      <FilterBar
        filters={filters}
        countries={countries}
        loggedCount={tasting.loggedCount}
        total={wines.length}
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
              <h2 className="text-xl font-semibold">
                {group.title}
                <span className="text-base font-medium text-muted-foreground">
                  {" "}
                  · {group.wines.length}
                </span>
              </h2>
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
        <p className="text-sm text-muted-foreground">
          Utisci i beleške ostaju samo na ovom telefonu. Preuzmi ih kao tekst ako želiš
          kopiju van pregledača.
        </p>
      </main>
    </div>
  );
}

function rememberScrollFromLink(event: { target: EventTarget | null }) {
  const target = event.target;
  if (!(target instanceof Element) || !target.closest("a")) return;
  sessionStorage.setItem(SCROLL_KEY, String(window.scrollY));
}

function emptyCopy(filters: Filters, loggedCount: number): string {
  if (filters.view === "notes" && loggedCount === 0) {
    return "Još nema beleški. Otvori vino i zapiši utisak ili kratku rečenicu.";
  }
  if (filters.view === "untasted" && loggedCount === wines.length && !filtersAreNarrow({ ...filters, view: "all" })) {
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
