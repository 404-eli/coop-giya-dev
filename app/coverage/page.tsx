import type { Metadata } from "next";
import { connection } from "next/server";

import CoverageList from "@/components/coverage/CoverageList";
import BranchStats from "@/components/layout/BranchStats";
import PageTitle from "@/components/layout/PageTitle";
import { getCoverage, getStats, usingEngineData } from "@/lib/data";

export const metadata: Metadata = { title: "Coverage" };

export default async function CoveragePage() {
  // Wait for a real request, so the data loads behind loading.tsx the way live data will.
  await connection();

  const [stats, rows] = await Promise.all([getStats(), getCoverage()]);

  return (
    <>
      <PageTitle title="Coverage" />
      <BranchStats stats={stats} />
      <CoverageList rows={rows} engine={usingEngineData} />
    </>
  );
}
