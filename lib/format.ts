// Display helpers. They only change how a value looks. Scores, tags, and
// explanations are never worked out here.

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

/** 2918 becomes "2,918". */
export function formatNumber(n: number): string {
  return n.toLocaleString("en-PH");
}

/** A score change as shown in the list: "-11", "+3", or "0". */
export function formatChange(change: number): string {
  return change > 0 ? `+${change}` : String(change);
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-03-14" becomes "14 Mar 2026". Anything that isn't an ISO date comes back unchanged. */
export function formatDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!match) return iso;
  const month = MONTHS[Number(match[2]) - 1];
  return month ? `${Number(match[3])} ${month} ${match[1]}` : iso;
}

/** "2026-03" or "2026-03-14" becomes "Mar 2026". Anything else comes back unchanged. */
export function formatMonthYear(iso: string): string {
  const match = /^(\d{4})-(\d{2})/.exec(iso);
  if (!match) return iso;
  const month = MONTHS[Number(match[2]) - 1];
  return month ? `${month} ${match[1]}` : iso;
}

/** True when text from the AI or staff is missing or only spaces. */
export function isBlank(text: string | null | undefined): boolean {
  return !text || text.trim().length === 0;
}
