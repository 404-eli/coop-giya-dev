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

/**
 * The color for an overall score, from the band tag the data gives the member.
 * The cut-offs live in scoring/export.py, not here.
 */
export function bandColor(tags: string[]): string {
  const tone = tags.includes("Fragile") ? "bad" : tags.includes("Watch") ? "warn" : "good";
  return `var(--color-${tone})`;
}

/** 2918 becomes "2,918". */
export function formatNumber(n: number): string {
  return n.toLocaleString("en-PH");
}

/** A score gap in points to one decimal, with a real minus sign: "+6.8", "−4.6", or "0.0". */
export function formatPoints(n: number): string {
  const text = Math.abs(n).toFixed(1);
  if (n > 0) return `+${text}`;
  if (n < 0) return `−${text}`;
  return text;
}

/** A peso amount in short form: 2400000 becomes "₱2.4M", 18500 becomes "₱18.5K". */
export function formatPesoShort(n: number): string {
  const short = (value: number, unit: string) =>
    `₱${value.toLocaleString("en-PH", { maximumFractionDigits: 1 })}${unit}`;
  if (Math.abs(n) >= 1_000_000) return short(n / 1_000_000, "M");
  if (Math.abs(n) >= 1_000) return short(n / 1_000, "K");
  return `₱${formatNumber(n)}`;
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

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/**
 * An ISO date and time as "2 hours ago", "Yesterday", or "3 days ago". A week or
 * more back, it gives the date. Pass `now` (from Date.now()) so the server and the
 * browser agree on the words; reading the clock in here would make them differ.
 */
export function formatTimeAgo(iso: string, now: number): string {
  const then = Date.parse(iso);
  if (Number.isNaN(then)) return iso;

  const elapsed = now - then;
  if (elapsed < MINUTE) return "Just now";
  if (elapsed < HOUR) {
    const minutes = Math.floor(elapsed / MINUTE);
    return `${minutes} ${minutes === 1 ? "minute" : "minutes"} ago`;
  }
  if (elapsed < DAY) {
    const hours = Math.floor(elapsed / HOUR);
    return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
  }
  const days = Math.floor(elapsed / DAY);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return formatDate(iso);
}

/** True when text from the AI or staff is missing or only spaces. */
export function isBlank(text: string | null | undefined): boolean {
  return !text || text.trim().length === 0;
}
