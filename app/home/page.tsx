import type { Metadata } from "next";
import { connection } from "next/server";

import BranchStats from "@/components/layout/BranchStats";
import PageTitle from "@/components/layout/PageTitle";
import MapExplorer from "@/components/map/MapExplorer";
import { getAreaStats, getBranches, getStats } from "@/lib/data";

export const metadata: Metadata = { title: "Home" };

export default async function HomePage() {
  // Wait for a real request, so the data loads behind loading.tsx the way live data will.
  await connection();

  const [stats, areaStats, branches] = await Promise.all([getStats(), getAreaStats(), getBranches()]);

  return (
    <>
      <PageTitle
        title="Home"
        subtitle="Where Tagum Coop members are across the Philippines, and how many are fragile."
      />
      <BranchStats stats={stats} />
      <MapExplorer areaStats={areaStats} branches={branches} />
    </>
  );
}
