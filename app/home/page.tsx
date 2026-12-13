import { connection } from "next/server";

import BranchStats from "@/components/layout/BranchStats";
import PageTitle from "@/components/layout/PageTitle";
import HomeMap from "@/components/map/HomeMap";
import { getAreaStats, getBarangayStats, getBranches, getStats } from "@/lib/data";

export default async function HomePage() {
  // Wait for a real request, so the data loads behind loading.tsx the way live data will.
  await connection();

  const [stats, areas, branches, barangays] = await Promise.all([
    getStats(),
    getAreaStats(),
    getBranches(),
    getBarangayStats(),
  ]);

  return (
    <>
      <PageTitle
        title="Home"
        subtitle="Where Tagum Coop members are across the Philippines, and how many are fragile."
      />
      <BranchStats stats={stats} />
      {!stats && <div className="h-6" />}
      <HomeMap stats={areas} branches={branches} barangays={barangays} />
      <p className="mt-4 mb-0 text-[13px] text-muted">
        Boundaries: NAMRIA and PSA, through OCHA COD-AB (CC BY-IGO), PSGC 3Q 2026.
      </p>
    </>
  );
}
