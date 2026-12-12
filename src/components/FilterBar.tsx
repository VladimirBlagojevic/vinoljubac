import { Settings } from "lucide-react";
import { Download } from "lucide-react";
import { ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";
import { useSyncExternalStore } from "react";

import { Input } from "./ui/input";
import { Button, buttonVariants } from "./ui/button";
import { SheetContent, SheetFooter, SheetHeader } from "./ui/sheet";
import { Sheet, SheetClose, SheetTitle, SheetTrigger } from "./ui/sheet";

import { cn } from "@/lib/utils";
import type { SalonEvent } from "@/data/events";
import type { RotationId } from "@/data/rotations";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { PastSalonBanner } from "@/components/PastSalonBanner";
import type { Filters, GroupMode, ViewMode } from "@/lib/catalog";
import { ScoreScaleSwitcher } from "@/components/ScoreScaleSwitcher";

const VIEW_OPTIONS: { id: ViewMode; label: string }[] = [
  { id: "all", label: "Sva vina" },
  { id: "untasted", label: "Samo neprobana" },
  { id: "notes", label: "Moje beleške" },
];

const VERSION_OPTIONS: { id: RotationId; label: string }[] = [
  { id: "v1", label: "Verzija 1" },
  { id: "v2", label: "Verzija 2" },
  { id: "v3", label: "Verzija 3" },
];

const GROUP_OPTIONS: { id: GroupMode; label: string }[] = [
  { id: "brochure", label: "Redosled po brošuri" },
  { id: "country", label: "Po zemlji" },
  { id: "grape", label: "Po sorti" },
];

function SalonMenu({
  event,
  events,
  onSelect,
}: {
  event: SalonEvent;
  events: SalonEvent[];
  onSelect: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    function onKey(keyEvent: KeyboardEvent) {
      if (keyEvent.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="relative min-w-0 flex-1">
      <h1 className="text-xl leading-tight font-semibold tracking-tight">
        <button
          type="button"
          aria-expanded={open}
          aria-haspopup="menu"
          className="inline-flex max-w-full items-start gap-1 rounded-md text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          onClick={() => setOpen((value) => !value)}
        >
          <span>{event.name}</span>
          <ChevronDown
            aria-hidden="true"
            className={cn("mt-1 size-4 shrink-0 transition-transform", open && "rotate-180")}
          />
        </button>
      </h1>
      {open ? (
        <>
          <button
            type="button"
            aria-label="Zatvori listu salona"
            className="fixed inset-0 z-30 cursor-default"
            onClick={() => setOpen(false)}
          />
            <div
              role="menu"
              aria-label="Saloni"
              className="absolute top-full left-0 z-40 mt-1 w-72 max-w-[calc(100vw-2rem)] rounded-xl border border-border bg-popover p-1 shadow-md"
            >
              {events.map((item) => {
                const selected = item.id === event.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={selected}
                    className={cn(
                      "flex w-full items-baseline justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm",
                      selected ? "bg-foreground/5 font-medium text-foreground" : "text-muted-foreground",
                    )}
                    onClick={() => {
                      onSelect(item.id);
                      setOpen(false);
                    }}
                  >
                    <span>{item.name}</span>
                    <span className="shrink-0 text-xs">{item.status === "current" ? "trenutni" : "prošli"}</span>
                  </button>
                );
              })}
            </div>
        </>
      ) : null}
    </div>
  );
}

function useDesktop() {
  return useSyncExternalStore(subscribeDesktop, desktopMatches, () => false);
}

function subscribeDesktop(onChange: () => void) {
  const query = window.matchMedia("(min-width: 1024px)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function desktopMatches() {
  return window.matchMedia("(min-width: 1024px)").matches;
}

function toggleValue<T extends string>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

function activeFilterCount(filters: Filters): number {
  let count = filters.countries.length;
  if (filters.view !== "all") count += 1;
  if (filters.version) count += 1;
  else if (filters.group !== "brochure") count += 1;
  if (filters.round) count += 1;
  return count;
}

export function FilterBar({
  event,
  events,
  onSelectEvent,
  filters,
  countries,
  loggedCount,
  total,
  shown,
  onChange,
  onExport,
  onReset,
  density,
  onDensity,
}: {
  event: SalonEvent;
  events: SalonEvent[];
  onSelectEvent: (id: string) => void;
  filters: Filters;
  countries: string[];
  loggedCount: number;
  total: number;
  shown: number;
  onChange: (filters: Filters) => void;
  onExport: () => void;
  onReset: () => void;
  density: "cards" | "compact";
  onDensity: (density: "cards" | "compact") => void;
}) {
  const activeCount = activeFilterCount(filters);
  const desktop = useDesktop();
  const current = events.find((item) => item.status === "current");

  return (
    <div className="sticky top-0 z-20 border-b border-border bg-background">
      <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-2">
        <div className="flex items-start justify-between gap-3">
          <SalonMenu event={event} events={events} onSelect={onSelectEvent} />
          <p className="shrink-0 text-right text-sm leading-tight font-semibold">
            <span className="block text-lg">
              {loggedCount} od {total}
            </span>
            zabeleženo
          </p>
        </div>
        <p className="text-sm font-medium text-muted-foreground">
          {event.dateLabel} ·{" "}
          <a
            href={event.placeUrl}
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-2"
          >
            {event.place}
          </a>
          {" "}· {event.hours}
        </p>
        {event.status === "past" && current ? (
          <PastSalonBanner
            eventName={event.name}
            currentName={current.name}
            onReturn={() => onSelectEvent(current.id)}
          />
        ) : null}
        <div
          className="h-1.5 overflow-hidden rounded-full bg-foreground/15"
          aria-hidden="true"
        >
          <div
            className="h-full bg-primary"
            style={{ width: `${total === 0 ? 0 : (loggedCount / total) * 100}%` }}
          />
        </div>
        <div className="flex items-center gap-2">
          <Input
            value={filters.query}
            onChange={(event) => onChange({ ...filters, query: event.target.value })}
            placeholder="Naziv, proizvođač, sorta..."
            aria-label="Pretraga vina"
            type="search"
            className="h-11"
          />
          <Sheet>
            <SheetTrigger
              className={cn(
                buttonVariants({ variant: activeCount > 0 ? "default" : "outline" }),
                "shrink-0",
              )}
              aria-label={
                activeCount > 0 ? `Filteri, ${activeCount} aktivno` : "Filteri"
              }
            >
              Filteri
              {activeCount > 0 ? (
                <span className="ml-1 inline-flex min-w-6 items-center justify-center rounded-full bg-primary-foreground px-1.5 text-sm font-semibold text-primary">
                  {activeCount}
                </span>
              ) : null}
            </SheetTrigger>
            <SheetContent
              side={desktop ? "right" : "bottom"}
              className={
                desktop
                  ? "h-full w-full gap-0 overflow-hidden p-0 text-base data-[side=right]:w-full data-[side=right]:max-w-md data-[side=right]:sm:max-w-md"
                  : "max-h-[80vh] gap-0 overflow-hidden rounded-t-2xl p-0 text-base"
              }
            >
              <SheetHeader className="border-b border-border pr-12">
                <SheetTitle className="text-xl">Filteri</SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-5 overflow-y-auto px-4 py-4">
                <FilterControls
                  filters={filters}
                  countries={countries}
                  guide={event.guide}
                  onChange={onChange}
                />
              </div>
              <SheetFooter className="border-t border-border">
                {activeCount > 0 ? (
                  <Button type="button" variant="outline" onClick={onReset}>
                    Poništi filtere
                  </Button>
                ) : null}
                <SheetClose render={<Button type="button" className="w-full" />}>
                  Prikaži {wineWord(shown)}
                </SheetClose>
              </SheetFooter>
            </SheetContent>
          </Sheet>
          <SettingsMenu onExport={onExport} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-medium text-muted-foreground" aria-live="polite">
            Prikazano {wineWord(shown)}
          </p>
          <div className="flex items-center gap-1 text-sm" role="group" aria-label="Prikaz liste">
            <button
              type="button"
              aria-pressed={density === "cards"}
              className={cn(
                "px-1 py-0.5",
                density === "cards" ? "font-semibold text-foreground" : "text-muted-foreground",
              )}
              onClick={() => onDensity("cards")}
            >
              Kartice
            </button>
            <span className="text-muted-foreground" aria-hidden="true">
              /
            </span>
            <button
              type="button"
              aria-pressed={density === "compact"}
              className={cn(
                "px-1 py-0.5",
                density === "compact" ? "font-semibold text-foreground" : "text-muted-foreground",
              )}
              onClick={() => onDensity("compact")}
            >
              Sažeto
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function SettingsMenu({ onExport }: { onExport: () => void }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    function onKey(keyEvent: KeyboardEvent) {
      if (keyEvent.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        aria-label="Podešavanja"
        aria-expanded={open}
        aria-haspopup="dialog"
        className={cn(buttonVariants({ variant: "outline" }), "size-11 shrink-0 px-0")}
        onClick={() => setOpen((value) => !value)}
      >
        <Settings aria-hidden="true" />
      </button>
      {open ? (
        <>
          <button
            type="button"
            aria-label="Zatvori podešavanja"
            className="fixed inset-0 z-30 cursor-default"
            onClick={() => setOpen(false)}
          />
          <div
            role="dialog"
            aria-label="Podešavanja"
            className="absolute top-full right-0 z-40 mt-1 flex w-72 max-w-[calc(100vw-2rem)] flex-col gap-4 rounded-xl border border-border bg-popover p-3 shadow-md"
          >
            <ThemeSwitcher />
            <ScoreScaleSwitcher />
            <Button type="button" variant="outline" onClick={onExport}>
              <Download aria-hidden="true" />
              Preuzmi beleške
            </Button>
            <p className="text-sm leading-snug text-muted-foreground">
              Beleške i ocene ostaju samo na ovom telefonu.
            </p>
          </div>
        </>
      ) : null}
    </div>
  );
}

function FilterControls({
  filters,
  countries,
  guide,
  onChange,
}: {
  filters: Filters;
  countries: string[];
  guide: string;
  onChange: (filters: Filters) => void;
}) {
  return (
    <>
      <section className="flex flex-col gap-2">
        <h2 className="text-base font-semibold">Verzija</h2>
        <p className="text-sm leading-snug text-muted-foreground">{guide}</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Verzija">
          {VERSION_OPTIONS.map((option) => (
            <Button
              key={option.id}
              type="button"
              variant={filters.version === option.id ? "default" : "outline"}
              aria-pressed={filters.version === option.id}
              onClick={() =>
                onChange({
                  ...filters,
                  version: filters.version === option.id ? null : option.id,
                  round: null,
                })
              }
            >
              {option.label}
            </Button>
          ))}
        </div>
        {filters.version ? (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Krug">
            {[1, 2, 3, 4, 5, 6].map((round) => (
              <Button
                key={round}
                type="button"
                variant={filters.round === round ? "default" : "outline"}
                aria-pressed={filters.round === round}
                onClick={() =>
                  onChange({
                    ...filters,
                    round: filters.round === round ? null : round,
                  })
                }
              >
                Krug {round}
              </Button>
            ))}
          </div>
        ) : null}
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="text-base font-semibold">Lista</h2>
        <div className="flex flex-wrap gap-2">
          {VIEW_OPTIONS.map((option) => (
            <Button
              key={option.id}
              type="button"
              variant={filters.view === option.id ? "default" : "outline"}
              aria-pressed={filters.view === option.id}
              className="shrink-0"
              onClick={() => onChange({ ...filters, view: option.id })}
            >
              {option.label}
            </Button>
          ))}
        </div>
      </section>
      <ChipSection
        legend="Zemlja"
        options={countries}
        selected={filters.countries}
        onToggle={(value) =>
          onChange({ ...filters, countries: toggleValue(filters.countries, value) })
        }
      />
      <section className="flex flex-col gap-2">
        <h2 className="text-base font-semibold">Grupisanje</h2>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Grupisanje">
          {GROUP_OPTIONS.map((option) => {
            const selected = filters.version == null && filters.group === option.id;
            return (
              <Button
                key={option.id}
                type="button"
                variant={selected ? "default" : "outline"}
                aria-pressed={selected}
                onClick={() =>
                  onChange({ ...filters, group: option.id, version: null, round: null })
                }
              >
                {option.label}
              </Button>
            );
          })}
        </div>
      </section>
    </>
  );
}

function wineWord(count: number): string {
  const lastTwo = count % 100;
  if (count % 10 === 1 && lastTwo !== 11) return `${count} vino`;
  return `${count} vina`;
}

function ChipSection({
  legend,
  options,
  selected,
  onToggle,
}: {
  legend: string;
  options: string[];
  selected: string[];
  onToggle: (value: string) => void;
}) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-base font-semibold">{legend}</h2>
      <ChipRow legend={legend} options={options} selected={selected} onToggle={onToggle} />
    </section>
  );
}

function ChipRow({
  legend,
  options,
  selected,
  onToggle,
}: {
  legend: string;
  options: string[];
  selected: string[];
  onToggle: (value: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={legend}>
      {options.map((option) => {
        const active = selected.includes(option);
        return (
          <Button
            key={option}
            type="button"
            variant={active ? "default" : "outline"}
            aria-pressed={active}
            className="shrink-0"
            onClick={() => onToggle(option)}
          >
            {option}
          </Button>
        );
      })}
    </div>
  );
}
