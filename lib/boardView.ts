// Which members the Board shows, and in what order. It only filters and sorts
// fields the data already has. Nothing here changes a score or a tag.

import { scoreTone } from "./format";
import type { MemberRow, ScoreParts } from "./types";

export type Part = keyof ScoreParts;
export type Band = "Fragile" | "Watch" | "Healthy";

export const PARTS: { key: Part; label: string }[] = [
  { key: "dayToDay", label: "Day-to-day" },
  { key: "resilience", label: "Resilience" },
  { key: "goals", label: "Goals" },
  { key: "confidence", label: "Confidence" },
];
export const BANDS: Band[] = ["Fragile", "Watch", "Healthy"];

export type BoardView = {
  survey: "with" | "recent" | "old" | "credit" | "all";
  bands: Band[]; // none picked means every band
  lowPart: "" | "any" | Part; // a part that is under 40, the red range
  barangay: string; // "" means all
  occupation: string; // "" means all
  shortHistory: boolean;
  sort: "low" | "high" | "drop" | Part | "oldest" | "newest" | "name";
};

export const DEFAULT_VIEW: BoardView = {
  survey: "with",
  bands: [],
  lowPart: "",
  barangay: "",
  occupation: "",
  shortHistory: false,
  sort: "low",
};

export const SURVEY_TESTS: Record<BoardView["survey"], (row: MemberRow) => boolean> = {
  with: (row) => row.basis !== "credit only",
  recent: (row) => row.basis === "credit + recent survey",
  old: (row) => row.basis === "credit + old survey",
  credit: (row) => row.basis === "credit only",
  all: () => true,
};

export function isPart(value: string): value is Part {
  return PARTS.some((part) => part.key === value);
}

function isLow(value: number | null): boolean {
  return value !== null && scoreTone(value) === "bad";
}

function matches(row: MemberRow, view: BoardView): boolean {
  const { bands, lowPart, barangay, occupation } = view;
  return (
    SURVEY_TESTS[view.survey](row) &&
    (bands.length === 0 || bands.some((band) => row.tags.includes(band))) &&
    (lowPart === "" ||
      (lowPart === "any" ? Object.values(row.scoreParts).some(isLow) : isLow(row.scoreParts[lowPart]))) &&
    (barangay === "" || row.barangay === barangay) &&
    (occupation === "" || row.occupation === occupation) &&
    (!view.shortHistory || row.limitedHistory === true)
  );
}

/** Puts blanks last, whichever way the rest is ordered. */
function blanksLast<T>(a: T | null | undefined, b: T | null | undefined, compare: (a: T, b: T) => number) {
  if (a == null || b == null) return Number(a == null) - Number(b == null);
  return compare(a, b);
}

// Ties keep the order the data came in.
function order(sort: BoardView["sort"]): ((a: MemberRow, b: MemberRow) => number) | null {
  if (sort === "low") return (a, b) => blanksLast(a.overallScore, b.overallScore, (x, y) => x - y);
  if (sort === "high") return (a, b) => blanksLast(a.overallScore, b.overallScore, (x, y) => y - x);
  if (sort === "drop") return (a, b) => blanksLast(a.scoreChange, b.scoreChange, (x, y) => x - y);
  if (sort === "oldest") return (a, b) => blanksLast(a.lastSurveyDate, b.lastSurveyDate, (x, y) => x.localeCompare(y));
  if (sort === "newest") return (a, b) => blanksLast(a.lastSurveyDate, b.lastSurveyDate, (x, y) => y.localeCompare(x));
  if (sort === "name") return (a, b) => a.name.localeCompare(b.name);
  return (a, b) => blanksLast(a.scoreParts[sort], b.scoreParts[sort], (x, y) => x - y);
}

export function applyView(rows: MemberRow[], view: BoardView): MemberRow[] {
  const kept = rows.filter((row) => matches(row, view));
  const compare = order(view.sort);
  return compare ? kept.sort(compare) : kept;
}
