import { formatNumber } from "@/lib/format";
import type { Stats } from "@/lib/types";

import StatCard from "../ui/StatCard";
import StatGrid from "../ui/StatGrid";

type BranchStatsProps = {
  stats: Stats | null;
};

// The four stat cards at the top of Home, FinHealth Board, Asked for Help, and Coverage.
// The note colors are fixed per card: more fragile members or unanswered requests is bad news.
export default function BranchStats({ stats }: BranchStatsProps) {
  if (!stats) return null;
  return (
    <StatGrid>
      <StatCard
        label="Fragile members"
        value={formatNumber(stats.fragileCount)}
        note={stats.fragileChange}
        noteTone="bad"
      />
      <StatCard
        label="Surveyed users"
        value={`${stats.surveyedPct}%`}
        note={stats.surveyedChange}
        noteTone="good"
      />
      <StatCard
        label="Asked for help"
        value={stats.helpCount === null ? "n/a" : formatNumber(stats.helpCount)}
        note={stats.helpCount === null ? "Not tracked yet" : `${formatNumber(stats.helpUnanswered)} unanswered`}
        noteTone={stats.helpCount === null ? "neutral" : "bad"}
      />
      <StatCard
        label="Healthy members"
        value={formatNumber(stats.healthyCount)}
        note={stats.healthyChange}
        noteTone="good"
      />
    </StatGrid>
  );
}
