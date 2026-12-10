import { formatNumber, formatPesoShort, formatPoints } from "@/lib/format";
import type { DidItWorkSummary } from "@/lib/types";

import StatCard, { type StatTone } from "../ui/StatCard";
import StatGrid from "../ui/StatGrid";

type ResultsStatsProps = {
  summary: DidItWorkSummary;
};

/** Green for a rise, red for a fall, plain for no change. Only picks a color. */
function toneOf(n: number): StatTone {
  if (n > 0) return "good";
  if (n < 0) return "bad";
  return "neutral";
}

// The four cards at the top of Did it Work. Smaller numbers and taller labels than the other pages.
export default function ResultsStats({ summary }: ResultsStatsProps) {
  const change = summary.avgLiftChange;
  const dragging = summary.productsDragging;

  return (
    <StatGrid size="small">
      <StatCard
        label="Members on a health-positive product"
        value={formatNumber(summary.membersOnPositive)}
        note={`${summary.membersOnPositivePct}% of the branch`}
      />
      <StatCard
        label="Average member score lift"
        value={`${formatPoints(summary.avgLift)} pts`}
        valueTone={toneOf(summary.avgLift)}
        note={`${change < 0 ? "▼" : "▲"} ${Math.abs(change).toFixed(1)} vs last quarter`}
        noteTone={toneOf(change)}
      />
      <StatCard
        label="Loan losses avoided, estimate"
        value={formatPesoShort(summary.lossesAvoided)}
        valueTone="good"
        note="rolling 12 months"
        noteTone="good"
      />
      <StatCard
        label="Products dragging health down"
        value={formatNumber(dragging)}
        valueTone={dragging > 0 ? "bad" : "neutral"}
        note={dragging > 0 ? "flagged below" : "none flagged"}
        noteTone={dragging > 0 ? "bad" : "neutral"}
      />
    </StatGrid>
  );
}
