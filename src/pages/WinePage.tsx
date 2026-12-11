import { useEffect, useRef, useState, type Ref } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";

import { Textarea } from "../components/ui/textarea";
import { Button, buttonVariants } from "../components/ui/button";

import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/format";
import { useTasting } from "@/tasting-context";
import { TypeMarks } from "@/components/TypeMarks";
import { isTasted, type Answer } from "@/lib/tasting";
import { currentEvent, findWine } from "@/data/events";
import { ScoreControl } from "@/components/ScoreControl";
import { sortaValue, wineFacts } from "@/lib/wine-facts";
import { orderedWines, readListFilters } from "@/lib/catalog";
import { PastSalonBanner } from "@/components/PastSalonBanner";
import { isReturningToCurrentSalon, markReturnToCurrentSalon, useEvent } from "@/event-context";

export function WinePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { event, selectEvent } = useEvent();
  const found = findWine(id);
  const tasting = useTasting();

  useEffect(() => {
    if (isReturningToCurrentSalon()) return;
    if (found && found.event.id !== event.id) selectEvent(found.event.id);
  }, [event.id, found, selectEvent]);
  const photoRef = useRef<HTMLDivElement>(null);
  const [pastPhotoMiddle, setPastPhotoMiddle] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    setPastPhotoMiddle(false);
    setDetailsOpen(false);
  }, [id]);

  useEffect(() => {
    const node = photoRef.current;
    if (!node) return;
    const update = () => {
      const rect = node.getBoundingClientRect();
      setPastPhotoMiddle(rect.top + rect.height / 2 <= 0);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [id]);

  if (found && found.event.id !== event.id) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-8">
        <p className="text-base text-muted-foreground">Otvaram salon…</p>
      </main>
    );
  }

  const wine = found?.wine;

  if (!wine) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="text-xl font-semibold">Ovo vino nije na listi salona.</h1>
        <Link to="/" className={cn(buttonVariants(), "mt-6")}>
          Nazad na listu
        </Link>
      </main>
    );
  }

  const note = tasting.noteFor(wine.id);
  const tasted = isTasted(note);
  const copy = wineFacts(wine.description);
  const berba = copy.berba ?? (wine.vintage != null ? String(wine.vintage) : null);
  const sorta = sortaValue(wine.grape, copy.sortni);
  const sequence = orderedWines(event.wines, readListFilters(event), tasting.notes, event.rotations);
  const sequenceIndex = sequence.findIndex((item) => item.id === wine.id);
  const previousWine = sequenceIndex > 0 ? sequence[sequenceIndex - 1] : null;
  const nextWine = sequenceIndex >= 0 && sequenceIndex < sequence.length - 1 ? sequence[sequenceIndex + 1] : null;
  const summary = [
    wine.region ? { label: "Region", value: wine.region } : null,
    sorta ? { label: "Sorta", value: sorta } : null,
    berba ? { label: "Berba", value: berba } : null,
    wine.priceRsd != null ? { label: "Cena", value: formatPrice(wine.priceRsd) } : null,
  ].filter((fact) => fact != null);
  const details = [
    copy.alkohol ? { label: "Alkohol", value: copy.alkohol } : null,
    copy.secer ? { label: "Šećer", value: copy.secer } : null,
    copy.kiseline ? { label: "Kiseline", value: copy.kiseline } : null,
    wine.shop ? { label: "Radnja", value: wine.shop } : null,
  ].filter((fact) => fact != null);
  const hasDetails = details.length > 0 || Boolean(copy.odlezavanje) || Boolean(copy.prose);

  return (
    <div className="min-h-svh">
      {pastPhotoMiddle ? (
        <header className="fixed inset-x-0 top-0 z-30 border-b border-border bg-background">
          <div className="mx-auto flex max-w-3xl items-center gap-3 px-3 py-2">
            <Link
              to="/"
              aria-label="Nazad"
              className="flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-background text-foreground"
            >
              <ArrowLeft aria-hidden="true" className="size-5" />
            </Link>
            <div className="min-w-0">
              <p className="truncate text-base leading-tight font-semibold">{wine.name}</p>
              <p className="truncate text-sm leading-tight text-muted-foreground">{wine.producer}</p>
            </div>
          </div>
        </header>
      ) : null}
      <main className="mx-auto grid max-w-3xl gap-6 px-4 py-4 pb-16 md:grid-cols-[280px_1fr]">
        <BottleImage
          photoRef={photoRef}
          src={wine.image}
          alt={`${wine.name}, ${wine.producer}`}
          showBack={!pastPhotoMiddle}
        />
        <div className="flex flex-col gap-5">
          {event.status === "past" ? (
            <PastSalonBanner
              eventName={event.name}
              currentName={currentEvent().name}
              onReturn={() => {
                markReturnToCurrentSalon();
                selectEvent(currentEvent().id);
                navigate("/");
              }}
            />
          ) : null}
          <div className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-base">
                {wine.flag} {wine.country}
                {wine.stand ? (
                  <span className="ml-2 text-base text-muted-foreground">{wine.stand}</span>
                ) : null}
              </p>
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
            <h1 className="text-2xl leading-tight font-semibold tracking-tight">{wine.name}</h1>
            <p className="text-lg">{wine.producer}</p>
            <TypeMarks wine={wine} />
          </div>
          <WineNeighbors previousWine={previousWine} nextWine={nextWine} />
          <FactGrid facts={summary} />
          {hasDetails ? (
            <section className="flex flex-col gap-3">
              <button
                type="button"
                aria-expanded={detailsOpen}
                className="flex w-full items-center justify-between rounded-xl border border-border bg-card px-3 py-3 text-left text-base font-semibold"
                onClick={() => setDetailsOpen((open) => !open)}
              >
                Više o vinu
                <ChevronDown
                  aria-hidden="true"
                  className={cn("size-5 shrink-0 transition-transform", detailsOpen && "rotate-180")}
                />
              </button>
              {detailsOpen ? (
                <div className="flex flex-col gap-3">
                  <FactGrid facts={details} />
                  {copy.odlezavanje ? (
                    <p className="text-base leading-snug">
                      <span className="text-muted-foreground">Odležavanje </span>
                      <span className="font-semibold">{copy.odlezavanje}</span>
                    </p>
                  ) : null}
                  {copy.prose ? (
                    <p className="text-sm leading-relaxed whitespace-pre-line">{copy.prose}</p>
                  ) : null}
                </div>
              ) : null}
            </section>
          ) : null}
          <TriChoice
            label="Svidelo mi se"
            value={note.liked}
            onChange={(liked) => tasting.setLiked(wine.id, liked)}
          />
          <TriChoice
            label="Pio bih ponovo"
            value={note.again}
            onChange={(again) => tasting.setAgain(wine.id, again)}
          />
          <ScoreControl value={note.score} onChange={(score) => tasting.setScore(wine.id, score)} />
          <div className="flex flex-col gap-2">
            <span className="text-base font-semibold">Beleška</span>
            <Textarea
              value={note.note}
              onChange={(event) => tasting.setNote(wine.id, event.target.value)}
              maxLength={500}
            />
          </div>
          <p className="text-sm leading-snug text-muted-foreground">
            {tasted
              ? "Vino je zabeleženo na ovom telefonu."
              : "Čim označiš utisak, ocenu ili upišeš belešku, vino ulazi u probana."}
          </p>
          {tasted ? (
            <Button type="button" variant="outline" className="h-10" onClick={() => tasting.clearNote(wine.id)}>
              Poništi utisak i belešku
            </Button>
          ) : null}
          {wine.vivinoUncertain ? (
            <p className="rounded-xl border border-[#9a3412] bg-[#fde0c2] p-4 text-sm leading-snug text-[#7c2d12]">
              Link je najbliža prava stranica vina na Vivinu. Proveri da li je to baš ovo
              vino pre nego što čitaš ocene.
            </p>
          ) : null}
        </div>
      </main>
    </div>
  );
}

function WineNeighbors({
  previousWine,
  nextWine,
}: {
  previousWine: { id: string; name: string } | null;
  nextWine: { id: string; name: string } | null;
}) {
  if (!previousWine && !nextWine) return null;
  return (
    <nav aria-label="Vina u ovoj listi" className="flex items-center justify-between gap-3 text-sm">
      {previousWine ? (
        <Link
          to={`/vino/${previousWine.id}`}
          className="flex min-w-0 flex-1 items-center gap-1 text-muted-foreground"
        >
          <ChevronLeft aria-hidden="true" className="size-4 shrink-0" />
          <span className="truncate">{previousWine.name}</span>
        </Link>
      ) : (
        <span className="flex-1" />
      )}
      {nextWine ? (
        <Link
          to={`/vino/${nextWine.id}`}
          className="flex min-w-0 flex-1 items-center justify-end gap-1 text-right text-muted-foreground"
        >
          <span className="truncate">{nextWine.name}</span>
          <ChevronRight aria-hidden="true" className="size-4 shrink-0" />
        </Link>
      ) : (
        <span className="flex-1" />
      )}
    </nav>
  );
}

function FactGrid({ facts }: { facts: { label: string; value: string }[] }) {
  if (facts.length === 0) return null;
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-base">
      {facts.map((fact) => (
        <div key={fact.label} className="min-w-0">
          <dt className="text-sm text-muted-foreground">{fact.label}</dt>
          <dd className="font-semibold break-words">{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function TriChoice({
  label,
  value,
  onChange,
}: {
  label: string;
  value: Answer;
  onChange: (value: Answer) => void;
}) {
  const options: { id: "da" | "ne"; text: string }[] = [
    { id: "da", text: "Da" },
    { id: "ne", text: "Ne" },
  ];

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="text-base font-semibold">{label}</legend>
      <div className="grid grid-cols-2 gap-2">
        {options.map((option) => (
          <Button
            key={option.id}
            type="button"
            variant={value === option.id ? "default" : "outline"}
            aria-pressed={value === option.id}
            onClick={() => onChange(value === option.id ? null : option.id)}
          >
            {option.text}
          </Button>
        ))}
      </div>
    </fieldset>
  );
}

function BottleImage({
  src,
  alt,
  showBack,
  photoRef,
}: {
  src: string | null;
  alt: string;
  showBack: boolean;
  photoRef: Ref<HTMLDivElement>;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <div
      ref={photoRef}
      className="relative flex h-72 items-center justify-center overflow-hidden rounded-2xl bg-[#14120f] md:h-[28rem]"
    >
      {showBack ? (
        <Link
          to="/"
          aria-label="Nazad"
          className="absolute top-3 left-3 z-10 flex size-11 items-center justify-center rounded-full border border-border bg-background text-foreground shadow-sm"
        >
          <ArrowLeft aria-hidden="true" className="size-5" />
        </Link>
      ) : null}
      {!src || failed ? (
        <p className="px-4 text-center text-base text-white">
          {src ? "Slika nije učitana" : "Nema fotografije boce"}
        </p>
      ) : (
        <img
          src={src}
          alt={alt}
          width={300}
          height={300}
          className="h-full w-full object-contain"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
