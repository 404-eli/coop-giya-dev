// A hand-drawn line chart of month-end scores on a fixed 0 to 100 scale, so a
// small change does not look large. Survey answers and service starts are placed
// by their own date.
import { formatDate, formatMonthYear } from "@/lib/format";
import type { MemberHistory } from "@/lib/types";

type HistoryChartProps = {
  /** "2026-06" and so on, oldest first. */
  months: string[];
  values: (number | null)[];
  surveys?: MemberHistory["surveys"];
  services?: MemberHistory["services"];
  label: string;
};

const W = 640;
const H = 264;
const LEFT = 34;
const RIGHT = 616;
const TOP = 30;
const BASE = 218;

const y = (score: number) => BASE - (score / 100) * (BASE - TOP);

export default function HistoryChart({ months, values, surveys = [], services = [], label }: HistoryChartProps) {
  // The time axis runs from the first day of the first month to the end of the last.
  const monthEnd = (month: string) => {
    const [year, number] = month.split("-").map(Number);
    return Date.UTC(year, number, 0);
  };
  const start = Date.parse(`${months[0]}-01`);
  const end = monthEnd(months[months.length - 1]);
  const x = (time: number) => LEFT + ((time - start) / (end - start)) * (RIGHT - LEFT);
  const shown = <T extends { date: string }>(list: T[]) =>
    list.filter((e) => Date.parse(e.date) >= start && Date.parse(e.date) <= end);

  const points = values.flatMap((value, i) =>
    value === null ? [] : [{ month: months[i], value, px: x(monthEnd(months[i])), py: y(value) }],
  );

  return (
    // Scrolls on a narrow screen rather than shrinking the text out of reach.
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="block w-full min-w-[520px]">
        {[0, 25, 50, 75, 100].map((tick) => (
          <g key={tick}>
            <line x1={LEFT} x2={RIGHT} y1={y(tick)} y2={y(tick)} className="stroke-rule" />
            <text x={LEFT - 8} y={y(tick) + 4} textAnchor="end" className="fill-muted font-mono text-[11px]">
              {tick}
            </text>
          </g>
        ))}
        {months.map((month) => (
          <text key={month} x={x(monthEnd(month))} y={H - 10} textAnchor="middle" className="fill-muted font-mono text-[11px]">
            {formatMonthYear(month).slice(0, 3)}
          </text>
        ))}

        {shown(services).map((s, i) => (
          <g key={`${s.name}-${s.date}-${i}`}>
            <title>{`${s.name} started ${formatDate(s.date)}`}</title>
            <line x1={x(Date.parse(s.date))} x2={x(Date.parse(s.date))} y1={TOP} y2={BASE} strokeDasharray="4 4" className="stroke-branch-dot" />
            <path d={`M${x(Date.parse(s.date))} ${BASE + 2} l7 12 h-14 Z`} className="fill-branch-dot" />
          </g>
        ))}

        <polyline points={points.map((p) => `${p.px},${p.py}`).join(" ")} fill="none" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" className="stroke-violet" />
        {points.map((p) => (
          <g key={p.month}>
            <circle cx={p.px} cy={p.py} r="4.5" strokeWidth="2.5" className="fill-card stroke-violet" />
            <text x={p.px} y={p.py - 11} textAnchor="middle" className="fill-ink font-mono text-[11px]">
              {p.value}
            </text>
          </g>
        ))}

        {shown(surveys).map((s, i) => {
          const cx = x(Date.parse(s.date));
          // Without a score, the answer is marked on the date axis only.
          const cy = s.score === null ? BASE : y(s.score);
          return (
            <g key={`${s.date}-${i}`}>
              <title>{`Survey answered ${formatDate(s.date)}${s.score === null ? "" : `, score ${s.score}`}`}</title>
              <path d={`M${cx} ${cy - 7} l7 7 l-7 7 l-7 -7 Z`} strokeWidth="1.5" className="fill-ink stroke-card" />
              {s.score === null ? null : (
                <text x={cx + 10} y={cy + 4} className="fill-ink font-mono text-[11px]">
                  {s.score}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
