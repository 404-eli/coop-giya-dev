import { getStatDetails, usingEngineData } from "@/lib/data";
import { formatNumber } from "@/lib/format";
import type { Stats } from "@/lib/types";

import StatCard from "../ui/StatCard";
import StatGrid from "../ui/StatGrid";
import HelpStatCard from "./HelpStatCard";

type BranchStatsProps = {
  stats: Stats | null;
};

// The four stat cards at the top of Home, FinHealth Board, Asked for Help, and Coverage.
// The note colors are fixed per card: more fragile members or unanswered requests is bad news.
export default async function BranchStats({ stats }: BranchStatsProps) {
  if (!stats) return null;
  // Only the engine data has these. The sample cards keep their own change notes.
  const more = usingEngineData ? await getStatDetails() : null;
  const ofAll = (share: number) => `${share}% of members`;
  return (
    <StatGrid>
      <StatCard
        label="Fragile members"
        value={formatNumber(stats.fragileCount)}
        share={more?.fragileShare}
        note={more ? ofAll(more.fragileShare) : stats.fragileChange}
        noteTone="bad"
        detail={more ? "Score under 60" : undefined}
      />
      <StatCard
        label="Surveyed users"
        value={`${stats.surveyedPct}%`}
        share={more?.surveyedShare}
        note={more ? `${formatNumber(more.surveyed)} of ${formatNumber(more.total)} members` : stats.surveyedChange}
        noteTone={more ? "neutral" : "good"}
        detail={more ? `${formatNumber(more.oldAnswers)} answers are old` : undefined}
      />
      {usingEngineData && stats.helpCount !== null ? (
        <HelpStatCard count={stats.helpCount} unanswered={stats.helpUnanswered} />
      ) : (
        <StatCard
          label="Asked for help"
          value={stats.helpCount === null ? "n/a" : formatNumber(stats.helpCount)}
          note={stats.helpCount === null ? "Not tracked yet" : `${formatNumber(stats.helpUnanswered)} unanswered`}
          noteTone={stats.helpCount === null ? "neutral" : "bad"}
        />
      )}
      <StatCard
        label="Healthy members"
        value={formatNumber(stats.healthyCount)}
        share={more?.healthyShare}
        note={more ? ofAll(more.healthyShare) : stats.healthyChange}
        noteTone="good"
        detail={more ? "Score 80 and up" : undefined}
      />
    </StatGrid>
  );
}
