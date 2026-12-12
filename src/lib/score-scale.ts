import { EVENTS } from "@/data/events";
import { loadNotes, saveNotes } from "@/lib/tasting";

export type ScoreScaleId = "1-5" | "1-10" | "50-100";

export type ScoreScale = {
  id: ScoreScaleId;
  label: string;
  min: number;
  max: number;
  decimals: 0 | 1;
};

export const SCORE_SCALES: ScoreScale[] = [
  { id: "1-5", label: "1–5", min: 1, max: 5, decimals: 1 },
  { id: "1-10", label: "1–10", min: 1, max: 10, decimals: 1 },
  { id: "50-100", label: "50–100", min: 50, max: 100, decimals: 0 },
];

const STORAGE_KEY = "vinoljubac-score-scale";

let current: ScoreScale = readStoredScale();
const listeners = new Set<() => void>();

function scaleById(id: string | null): ScoreScale {
  return SCORE_SCALES.find((scale) => scale.id === id) ?? SCORE_SCALES[0];
}

function readStoredScale(): ScoreScale {
  if (typeof localStorage === "undefined") return SCORE_SCALES[0];
  try {
    return scaleById(localStorage.getItem(STORAGE_KEY));
  } catch {
    return SCORE_SCALES[0];
  }
}

export function getScoreScale(): ScoreScale {
  return current;
}

export function subscribeScoreScale(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Empty, a prefix while typing, or a value inside the active scale. */
export function clampScoreInput(value: string): string | null {
  const scale = current;
  if (value === "") return "";
  if (scale.decimals === 0) return clampWholeScore(value, scale.min, scale.max);
  return clampDecimalScore(value, scale.min, scale.max);
}

export function setScoreScale(id: ScoreScaleId) {
  const next = scaleById(id);
  const previous = current;
  if (previous.id === next.id) return;
  convertAllScores(previous, next);
  current = next;
  try {
    localStorage.setItem(STORAGE_KEY, next.id);
  } catch {
    /* the choice still applies for this visit */
  }
  listeners.forEach((listener) => listener());
}

function convertAllScores(from: ScoreScale, to: ScoreScale) {
  for (const event of EVENTS) {
    const notes = loadNotes(event.id);
    let changed = false;
    for (const note of Object.values(notes)) {
      const score = convertScore(note.score, from, to);
      if (score === note.score) continue;
      note.score = score;
      changed = true;
    }
    if (changed) saveNotes(event.id, notes);
  }
}

function convertScore(value: string, from: ScoreScale, to: ScoreScale): string {
  if (!value.trim()) return value;
  const amount = parseScore(value);
  if (amount === null || amount < from.min || amount > from.max) return value;
  const span = from.max - from.min;
  const ratio = span === 0 ? 0 : (amount - from.min) / span;
  const raw = to.min + ratio * (to.max - to.min);
  return formatScore(raw, to);
}

function parseScore(value: string): number | null {
  const source = value.endsWith(".") ? value.slice(0, -1) : value;
  if (!source || !/^\d+(\.\d+)?$/.test(source)) return null;
  const amount = Number(source);
  return Number.isFinite(amount) ? amount : null;
}

function formatScore(amount: number, scale: ScoreScale): string {
  if (scale.decimals === 0) return String(Math.round(amount));
  return (Math.round(amount * 10) / 10).toFixed(1);
}

function clampDecimalScore(value: string, min: number, max: number): string | null {
  if (!/^\d{1,2}(\.\d?)?$/.test(value) || value.startsWith("0")) return null;
  const head = value.endsWith(".") ? value.slice(0, -1) : value;
  const amount = Number(head);
  if (!Number.isFinite(amount)) return null;
  if (value.endsWith(".")) return amount >= min && amount <= max ? value : null;
  if (amount < min || amount > max) return null;
  return value;
}

function clampWholeScore(value: string, min: number, max: number): string | null {
  if (!/^\d{1,3}$/.test(value) || value.startsWith("0")) return null;
  const amount = Number(value);
  if (amount >= min && amount <= max) return value;
  const maxLen = String(max).length;
  if (value.length >= maxLen) return null;
  for (let len = value.length; len <= maxLen; len += 1) {
    const start = Number(value.padEnd(len, "0"));
    const end = Number(value.padEnd(len, "9"));
    if (start <= max && end >= min) return value;
  }
  return null;
}
