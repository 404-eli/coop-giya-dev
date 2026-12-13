import type { Metadata } from "next";
import { connection } from "next/server";

import HelpRequestList from "@/components/help/HelpRequestList";
import BranchStats from "@/components/layout/BranchStats";
import PageTitle from "@/components/layout/PageTitle";
import { getBoard, getHelpRequests, getStats, usingEngineData } from "@/lib/data";

export const metadata: Metadata = { title: "Asked for Help" };

export default async function HelpPage() {
  // Wait for a real request, so the data loads behind loading.tsx the way live data will.
  await connection();

  const [stats, requests] = await Promise.all([getStats(), getHelpRequests()]);

  // Staff can mark and log requests on the engine data. The sample stays as the prototype has it.
  const members = usingEngineData
    ? (await getBoard())
        .map(({ id, name, barangay }) => ({ id, name, barangay }))
        .sort((a, b) => a.name.localeCompare(b.name))
    : undefined;

  // Read the clock once, after the data is in. Every "2 hours ago" is measured from
  // this one time, on the server and in the browser, so the two always agree.
  // The purity rule is for components that re-render. This server component runs
  // once per request, and connection() above already makes it request-time.
  // eslint-disable-next-line react-hooks/purity
  const now = Date.now();

  return (
    <>
      <PageTitle
        title="Asked for help"
        subtitle={
          usingEngineData
            ? "Made up requests for this demo. There is no member app yet, so no real member sent these."
            : 'Members who tapped "I need help with this" in their own app.'
        }
      />
      <BranchStats stats={stats} />
      <HelpRequestList requests={requests} now={now} members={members} />
    </>
  );
}
