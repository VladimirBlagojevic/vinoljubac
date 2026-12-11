import { adriaRotations, adriaWines } from "@/data/adria";
import { ROTATIONS, type RotationId } from "@/data/rotations";
import { uniqueInOrder, wines, type Wine } from "@/data/wines";

export type SalonStatus = "current" | "past";

export type SalonEvent = {
  id: string;
  name: string;
  status: SalonStatus;
  dateLabel: string;
  hours: string;
  place: string;
  placeUrl: string;
  wines: Wine[];
  countries: string[];
  rotations: Record<RotationId, string[][]>;
  guide: string;
};

/**
 * Trenutni salon je zapis sa statusom "current".
 * Sledeći salon se dodaje ovako: trenutnom se status promeni u "past",
 * a novi zapis sa statusom "current" ide na početak liste.
 * Beleške ostaju u localStorage pod id-jem salona i ne mešaju se.
 */
export const EVENTS: SalonEvent[] = [
  {
    id: "adria",
    name: "Vinoljubac Adria",
    status: "current",
    dateLabel: "13. decembar 2026.",
    hours: "13–19h",
    place: "Hotel Mona Plaza",
    placeUrl: "https://www.google.com/maps/search/?api=1&query=Hotel+Mona+Plaza+Cara+Uroša+62+Beograd",
    wines: adriaWines,
    countries: uniqueInOrder(adriaWines.map((wine) => wine.country)),
    rotations: adriaRotations,
    guide:
      "Tri rotacije, da ne idete svi istim putem. Svaka ima 6 krugova. Pratite verziju koju ste dobili.",
  },
  {
    id: "put-oko-sveta-vol-3",
    name: "Put oko Sveta, vol. 3",
    status: "past",
    dateLabel: "17. oktobar 2026.",
    hours: "12–18h",
    place: "Fabrika Events",
    placeUrl: "https://maps.app.goo.gl/bxyFcHJ3SH17btK98",
    wines,
    countries: uniqueInOrder(wines.map((wine) => wine.country)),
    rotations: ROTATIONS,
    guide:
      "Tri rotacije, da ne idete svi istim putem. Svaka ima 6 krugova po 7 vina. Pratite verziju koju ste dobili.",
  },
];

export function currentEvent(): SalonEvent {
  const event = EVENTS.find((item) => item.status === "current");
  if (!event) throw new Error("Nema trenutnog salona.");
  return event;
}

export function getEvent(id: string | null | undefined): SalonEvent | undefined {
  if (!id) return undefined;
  return EVENTS.find((event) => event.id === id);
}

export function findWine(id: string | undefined): { event: SalonEvent; wine: Wine } | undefined {
  if (!id) return undefined;
  for (const event of EVENTS) {
    const wine = event.wines.find((item) => item.id === id);
    if (wine) return { event, wine };
  }
  return undefined;
}
