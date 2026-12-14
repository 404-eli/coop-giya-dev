import { formatNumber } from "@/lib/format";
import type { CoverageRow } from "@/lib/types";

/** A barangay with a share surveyed under this many percent shows in red. */
export const LOW_COVERAGE_PCT = 15;

type CoverageBarProps = {
  row: CoverageRow;
};

// One barangay: name and member count, a bar filled to the share surveyed, and the share as text.
// Wide screens put the three side by side. Under 900 px the bar drops under the name.
export default function CoverageBar({ row }: CoverageBarProps) {
  const isLow = row.surveyedPct < LOW_COVERAGE_PCT;
  // Keep the fill inside the track if a value is ever out of range.
  const fill = Math.min(100, Math.max(0, row.surveyedPct));

  return (
    <li className="grid grid-cols-[240px_minmax(0,1fr)_140px] items-center gap-6 border-b border-rule px-7 py-3.5 transition-[background-color,box-shadow,padding] duration-150 hover:bg-violet-soft/45 hover:pl-9 hover:pr-5 hover:shadow-[inset_4px_0_0_var(--color-violet)] last:border-b-0 max-[900px]:grid-cols-[1fr_90px]">
      <div>
        <b className="block text-[16px] font-normal">{row.barangay}</b>
        <span className="text-[13.5px] text-muted">{formatNumber(row.members)} members</span>
      </div>
      <div
        aria-hidden="true"
        className="h-5 bg-track max-[900px]:col-span-full max-[900px]:row-start-2"
      >
        <div className="bar-fill h-full bg-good" style={{ width: `${fill}%` }} />
      </div>
      <div className={`text-right font-mono text-[13px] leading-[normal] ${isLow ? "text-bad" : "text-muted"}`}>
        {row.surveyedPct}% surveyed
        {isLow ? <span className="sr-only"> (low coverage)</span> : null}
      </div>
    </li>
  );
}
