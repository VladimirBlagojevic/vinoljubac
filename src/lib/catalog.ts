import { fold } from "@/lib/format";
import type { Wine } from "@/data/wines";
import type { SalonEvent } from "@/data/events";
import { capitalizeGrapeList } from "@/lib/grapes";
import type { RotationId } from "@/data/rotations";
import { isTasted, wineHaystack, type TastingNote } from "@/lib/tasting";

export type Rotations = Record<RotationId, string[][]>;

export type ViewMode = "all" | "untasted" | "notes";

export type GroupMode = "brochure" | "country" | "grape";

export type Filters = {
  query: string;
  countries: string[];
  view: ViewMode;
  group: GroupMode;
  version: RotationId | null;
  round: number | null;
};

export const EMPTY_FILTERS: Filters = {
  query: "",
  countries: [],
  view: "all",
  group: "brochure",
  version: null,
  round: null,
};

export type WineGroup = {
  id: string;
  title: string;
  wines: Wine[];
};

function grapeNames(wine: Wine): string[] {
  if (!wine.grape) return [];
  return capitalizeGrapeList(wine.grape)
    .split(", ")
    .filter(Boolean);
}

function includesAny(selected: string[], value: string): boolean {
  return selected.length === 0 || selected.includes(value);
}

export function wineMatches(
  wine: Wine,
  filters: Filters,
  notes: Record<string, TastingNote>,
  rotations: Rotations,
): boolean {
  const tasted = isTasted(notes[wine.id]);
  if (filters.view === "untasted" && tasted) return false;
  if (filters.view === "notes" && !tasted) return false;

  const tokens = fold(filters.query).split(/\s+/).filter(Boolean);
  if (tokens.length > 0) {
    const haystack = wineHaystack(wine);
    if (!tokens.every((token) => haystack.includes(token))) return false;
  }

  if (!includesAny(filters.countries, wine.country)) return false;
  if (filters.version && filters.round) {
    const ids = rotations[filters.version][filters.round - 1];
    if (!ids?.includes(wine.id)) return false;
  }
  return true;
}

function isRotation(mode: GroupMode | RotationId): mode is RotationId {
  return mode === "v1" || mode === "v2" || mode === "v3";
}

export function groupWines(
  list: Wine[],
  mode: GroupMode | RotationId,
  rotations: Rotations,
  round: number | null = null,
): WineGroup[] {
  if (isRotation(mode)) {
    const byId = new Map(list.map((wine) => [wine.id, wine]));
    const rounds = rotations[mode]
      .map((ids, index) => ({
        id: `krug-${index + 1}`,
        title: `Krug ${index + 1}`,
        wines: ids.flatMap((id) => {
          const wine = byId.get(id);
          return wine ? [wine] : [];
        }),
      }))
      .filter((group) => group.wines.length > 0);
    if (round == null) return rounds;
    return rounds.filter((group) => group.id === `krug-${round}`);
  }

  if (mode === "brochure") {
    return [
      {
        id: "brochure",
        title: "Redosled po brošuri",
        wines: [...list].sort((a, b) => a.order - b.order),
      },
    ];
  }

  if (mode === "grape") {
    const buckets = new Map<string, Wine[]>();
    for (const wine of list) {
      for (const grape of grapeNames(wine)) {
        const current = buckets.get(grape);
        if (current) current.push(wine);
        else buckets.set(grape, [wine]);
      }
    }
    return [...buckets.entries()]
      .sort((a, b) => a[0].localeCompare(b[0], "sr"))
      .map(([title, items]) => ({ id: title, title, wines: items }));
  }

  const buckets = new Map<string, Wine[]>();
  for (const wine of list) {
    const key = wine.country;
    const current = buckets.get(key);
    if (current) current.push(wine);
    else buckets.set(key, [wine]);
  }

  return [...buckets.entries()]
    .sort((a, b) => a[0].localeCompare(b[0], "sr"))
    .map(([title, items]) => ({ id: title, title, wines: items }));
}

const LIST_VIEWS: ViewMode[] = ["all", "untasted", "notes"];
const LIST_VERSIONS: RotationId[] = ["v1", "v2", "v3"];

export function listFilterKey(eventId: string): string {
  return `vinoljubac-list-filters-${eventId}`;
}

export function readListFilters(event: SalonEvent): Filters {
  if (typeof localStorage === "undefined") return EMPTY_FILTERS;
  try {
    const legacy = event.id === "put-oko-sveta-vol-3" ? localStorage.getItem("vinoljubac-list-filters") : null;
    const raw = localStorage.getItem(listFilterKey(event.id)) ?? legacy ?? sessionStorage.getItem(listFilterKey(event.id));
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
    let version: RotationId | null = LIST_VERSIONS.includes(record.version as RotationId)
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
        ? record.countries.filter((item): item is string => event.countries.includes(item))
        : [],
      view: LIST_VIEWS.includes(record.view as ViewMode) ? (record.view as ViewMode) : "all",
      group,
      version,
      round: version
        ? typeof record.round === "number" && record.round >= 1 && record.round <= 6
          ? record.round
          : 1
        : null,
    };
  } catch {
    return EMPTY_FILTERS;
  }
}

export function orderedWines(
  wines: Wine[],
  filters: Filters,
  notes: Record<string, TastingNote>,
  rotations: Rotations,
): Wine[] {
  const visible = wines.filter((wine) => wineMatches(wine, filters, notes, rotations));
  const groups = groupWines(visible, filters.version ?? filters.group, rotations, filters.round);
  const seen = new Set<string>();
  const list: Wine[] = [];
  for (const group of groups) {
    for (const wine of group.wines) {
      if (seen.has(wine.id)) continue;
      seen.add(wine.id);
      list.push(wine);
    }
  }
  return list;
}

export function filtersAreNarrow(filters: Filters): boolean {
  return (
    filters.query.trim().length > 0 ||
    filters.countries.length > 0 ||
    filters.view !== "all"
  );
}
