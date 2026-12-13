import { connection } from "next/server";

import BranchStats from "@/components/layout/BranchStats";
import PageTitle from "@/components/layout/PageTitle";
import MemberTable from "@/components/members/MemberTable";
import { getBoard, getStats, usingEngineData } from "@/lib/data";
import { formatNumber } from "@/lib/format";

export default async function BoardPage() {
  // Wait for a real request, so the data loads behind loading.tsx the way live data will.
  await connection();

  const [stats, rows] = await Promise.all([getStats(), getBoard()]);

  return (
    <>
      <PageTitle
        title="Members needing attention"
        subtitle={
          usingEngineData
            ? "Ranked by overall score, lowest first."
            : "Ranked by how far scores have fallen, not by loan size."
        }
      />
      <BranchStats stats={stats} />
      {!stats && <div className="h-6" />}
      <MemberTable
        rows={rows}
        title={usingEngineData ? "Ranked by need" : undefined}
        subtitle={
          stats
            ? `${formatNumber(stats.fragileCount)} members · showing the steepest ${rows.length} falls this quarter. Click a member to see more.`
            : `${formatNumber(rows.length)} members in two lists. Click a member to see more.`
        }
      />
    </>
  );
}
