export type StatTone = "good" | "bad" | "neutral";

type StatCardProps = {
  label: string;
  value: string | number;
  /** Small line under the number, such as "▲ 38 since May". */
  note?: string;
  noteTone?: StatTone;
  /** Color of the big number. Plain ink unless set. */
  valueTone?: StatTone;
  /** Draws a thin bar filled to this percent, colored by noteTone. */
  share?: number;
  /** Second small line, in grey, under the note. */
  detail?: string;
};

const VALUE_COLOR: Record<StatTone, string> = {
  neutral: "text-ink",
  good: "text-good",
  bad: "text-bad",
};

const NOTE_COLOR: Record<StatTone, string> = {
  neutral: "text-muted",
  good: "text-good",
  bad: "text-bad",
};

const BAR_COLOR: Record<StatTone, string> = {
  neutral: "bg-violet",
  good: "bg-good",
  bad: "bg-bad",
};

// Must sit inside a StatGrid: it renders a dt and dd pair for the grid's dl.
// The "small" grid (Did it Work) shrinks the number and tallens the label
// through the group-data variants below.
export default function StatCard({
  label,
  value,
  note,
  noteTone = "neutral",
  valueTone = "neutral",
  share,
  detail,
}: StatCardProps) {
  return (
    <div className="rise-in rounded-stat bg-card px-[18px] pt-[26px] pb-7 text-center shadow-card-shadow transition duration-200 hover:-translate-y-1 hover:shadow-card-hover">
      <dt className="block min-h-[38px] font-mono text-[14px] leading-[1.35] font-bold tracking-[0.18em] text-stat-label uppercase group-data-[size=small]:min-h-[58px]">
        {label}
      </dt>
      <dd
        className={`mt-2 mb-2.5 text-[54px] leading-[1.15] font-bold tracking-[-0.01em] max-[1200px]:text-[42px] group-data-[size=small]:text-[42px] group-data-[size=small]:whitespace-nowrap ${VALUE_COLOR[valueTone]}`}
      >
        {value}
      </dd>
      {share !== undefined ? (
        // The note says the same thing in words, so the bar is hidden from screen readers.
        <dd aria-hidden="true" className="mx-auto mb-3 h-1.5 w-4/5 overflow-hidden rounded-full bg-track">
          <span className={`block h-full rounded-full ${BAR_COLOR[noteTone]}`} style={{ width: `${share}%` }} />
        </dd>
      ) : null}
      {note ? (
        <dd className={`font-mono text-[14px] leading-[22.5px] ${NOTE_COLOR[noteTone]}`}>{note}</dd>
      ) : null}
      {detail ? <dd className="mt-0.5 text-[13px] leading-[20px] text-muted">{detail}</dd> : null}
    </div>
  );
}
