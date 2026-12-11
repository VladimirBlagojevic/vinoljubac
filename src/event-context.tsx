import { createContext, useContext, useState, type ReactNode } from "react";

import { EVENTS, currentEvent, getEvent, type SalonEvent } from "@/data/events";

const EVENT_KEY = "vinoljubac-event";

let returningToCurrent = false;

export function markReturnToCurrentSalon() {
  returningToCurrent = true;
}

export function isReturningToCurrentSalon(): boolean {
  return returningToCurrent;
}

export function clearReturnToCurrentSalon() {
  returningToCurrent = false;
}

type EventContextValue = {
  event: SalonEvent;
  events: SalonEvent[];
  selectEvent: (id: string) => void;
};

const EventContext = createContext<EventContextValue | null>(null);

function readEventId(): string {
  if (typeof localStorage === "undefined") return currentEvent().id;
  return getEvent(localStorage.getItem(EVENT_KEY))?.id ?? currentEvent().id;
}

export function useEvent(): EventContextValue {
  const value = useContext(EventContext);
  if (!value) throw new Error("useEvent mora da stoji unutar EventProvider.");
  return value;
}

export function EventProvider({ children }: { children: ReactNode }) {
  const [eventId, setEventId] = useState(readEventId);
  const event = getEvent(eventId) ?? currentEvent();

  function selectEvent(id: string) {
    if (!getEvent(id) || id === eventId) return;
    setEventId(id);
    localStorage.setItem(EVENT_KEY, id);
  }

  return (
    <EventContext.Provider value={{ event, events: EVENTS, selectEvent }}>
      {children}
    </EventContext.Provider>
  );
}
