import { connection } from "next/server";

import HealthBar from "@/components/home/HealthBar";
import PriorityList from "@/components/home/PriorityList";
import BranchStats from "@/components/layout/BranchStats";
import PageTitle from "@/components/layout/PageTitle";
import HomeMap from "@/components/map/HomeMap";
import {
  getAreaStats,
  getBandCounts,
  getBarangayStats,
  getBoard,
  getBranches,
  getStats,
  usingEngineData,
} from "@/lib/data";

export default async function HomePage() {
  // Wait for a real request, so the data loads behind loading.tsx the way live data will.
  await connection();

  const [stats, areas, branches, barangays] = await Promise.all([
    getStats(),
    getAreaStats(),
    getBranches(),
    getBarangayStats(),
  ]);
  // Sample data has no bands or overall score, so these two are engine only.
  const bands = usingEngineData ? await getBandCounts() : null;
  const first = usingEngineData ? (await getBoard()).slice(0, 5) : [];

  return (
    <>
      <PageTitle
        title="Home"
        subtitle={
          usingEngineData
            ? "How members are doing, where they are, and who to check on first."
            : "Where Tagum Coop members are across the Philippines, and how many are fragile."
        }
      />
      <BranchStats stats={stats} />
      {!stats && <div className="h-6" />}
      {bands && <HealthBar counts={bands} />}
      <HomeMap stats={areas} branches={branches} barangays={barangays} />
      <p className="mt-4 mb-0 text-[13px] text-muted">
        Boundaries: NAMRIA and PSA, through OCHA COD-AB (CC BY-IGO), PSGC 3Q 2026. Roads and landmarks: © OpenStreetMap contributors.
      </p>
      {first.length > 0 && <PriorityList rows={first} />}
    </>
  );
}
