// Display helpers. Numbers, pesos, and "2 hours ago" arrive in later steps.

export type ScoreTone = "bad" | "warn" | "good";

/** Score colors: under 40 is bad, 40 to 59 is warn, 60 or more is good. */
export function scoreTone(score: number): ScoreTone {
  if (score < 40) return "bad";
  if (score < 60) return "warn";
  return "good";
}

/** The same rule as a CSS color, for inline styles such as bar fills. */
export function scoreColor(score: number): string {
  return `var(--color-${scoreTone(score)})`;
}
