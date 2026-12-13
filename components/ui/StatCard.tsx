export type StatTone = "good" | "bad" | "neutral";

type StatCardProps = {
  label: string;
  value: string | number;
  /** Small line under the number, such as "▲ 38 since May". */
  note?: string;
  noteTone?: StatTone;
  /** Color of the big number. Plain ink unless set. */
  valueTone?: StatTone;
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

// Must sit inside a StatGrid: it renders a dt and dd pair for the grid's dl.
// The "small" grid (Did it Work) shrinks the number and tallens the label
// through the group-data variants below.
export default function StatCard({
  label,
  value,
  note,
  noteTone = "neutral",
  valueTone = "neutral",
}: StatCardProps) {
  return (
    <div className="rise-in rounded-stat bg-card px-[18px] pt-[26px] pb-7 text-center shadow-stat">
      <dt className="block min-h-[38px] font-mono text-[14px] leading-[1.35] font-bold tracking-[0.18em] text-stat-label uppercase group-data-[size=small]:min-h-[58px]">
        {label}
      </dt>
      <dd
        className={`mt-2 mb-2.5 text-[54px] leading-[1.15] font-bold tracking-[-0.01em] max-[1200px]:text-[42px] group-data-[size=small]:text-[42px] group-data-[size=small]:whitespace-nowrap ${VALUE_COLOR[valueTone]}`}
      >
        {value}
      </dd>
      {note ? (
        <dd className={`font-mono text-[14px] leading-[22.5px] ${NOTE_COLOR[noteTone]}`}>{note}</dd>
      ) : null}
    </div>
  );
}
