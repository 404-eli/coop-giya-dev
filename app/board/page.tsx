import type { Metadata } from "next";
import { connection } from "next/server";

import BranchStats from "@/components/layout/BranchStats";
import PageTitle from "@/components/layout/PageTitle";
import MemberTable from "@/components/members/MemberTable";
import { getBoard, getStats } from "@/lib/data";
import { formatNumber } from "@/lib/format";

export const metadata: Metadata = { title: "FinHealth Board" };

export default async function BoardPage() {
  // Wait for a real request, so the data loads behind loading.tsx the way live data will.
  await connection();

  const [stats, rows] = await Promise.all([getStats(), getBoard()]);

  return (
    <>
      <PageTitle
        title="Members needing attention"
        subtitle="Ranked by how far scores have fallen, not by loan size."
      />
      <BranchStats stats={stats} />
      <MemberTable
        rows={rows}
        subtitle={`${formatNumber(stats.fragileCount)} members · showing the steepest ${rows.length} falls this quarter. Click a member to see more.`}
      />
    </>
  );
}
