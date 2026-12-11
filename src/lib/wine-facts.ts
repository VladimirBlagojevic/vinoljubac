import { capitalizeGrapeList } from "@/lib/grapes";

export type WineFacts = {
  prose: string;
  berba: string | null;
  sortni: string | null;
  odlezavanje: string | null;
  alkohol: string | null;
  kiseline: string | null;
  secer: string | null;
};

const FACT_START =
  /^(BERBA|SORTNI SASTAV|VINOGRAD|ODLEŽAVANJE|PROIZVEDENO|ALKOHOL|KISELINE|ŠEĆER)\b/;

const FACT_VALUE =
  /^(BERBA|SORTNI SASTAV|VINOGRAD|ODLEŽAVANJE|PROIZVEDENO|ALKOHOL|KISELINE|ŠEĆER):?\s*(.*)$/;

export function wineFacts(description: string | null): WineFacts {
  const empty: WineFacts = {
    prose: "",
    berba: null,
    sortni: null,
    odlezavanje: null,
    alkohol: null,
    kiseline: null,
    secer: null,
  };
  if (!description) return empty;

  const lines = description.split("\n");
  const cut = lines.findIndex((line) => FACT_START.test(line.trim()));
  const proseLines = cut === -1 ? lines : lines.slice(0, cut);
  const factLines = cut === -1 ? [] : lines.slice(cut);
  const facts: WineFacts = { ...empty, prose: proseLines.join("\n").trim() };

  for (const line of factLines) {
    for (const part of line.split(/\s*·\s*/)) {
      const match = FACT_VALUE.exec(part.trim());
      if (!match) continue;
      const value = match[2].trim();
      if (!value) continue;
      if (match[1] === "BERBA") facts.berba = value;
      if (match[1] === "SORTNI SASTAV") facts.sortni = value;
      if (match[1] === "ODLEŽAVANJE") facts.odlezavanje = value;
      if (match[1] === "ALKOHOL") facts.alkohol = value;
      if (match[1] === "KISELINE") facts.kiseline = value;
      if (match[1] === "ŠEĆER") facts.secer = value;
    }
  }

  return facts;
}

export function sortaValue(grape: string | null, sortni: string | null): string | null {
  if (sortni) {
    const parts = sortni
      .split(/,|\si\s/)
      .map((part) => part.trim())
      .filter(Boolean);
    if (parts.length > 1 && parts.some((part) => part.includes("%"))) return capitalizeGrapeList(sortni);
  }
  if (grape) return capitalizeGrapeList(grape);
  if (!sortni) return null;
  const names = sortni.replace(/^\s*100\s*%\s*/, "").trim();
  return names ? capitalizeGrapeList(names) : null;
}
