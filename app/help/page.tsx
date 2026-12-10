import type { Metadata } from "next";
import { connection } from "next/server";

import HelpRequestList from "@/components/help/HelpRequestList";
import BranchStats from "@/components/layout/BranchStats";
import PageTitle from "@/components/layout/PageTitle";
import { getHelpRequests, getStats } from "@/lib/data";

export const metadata: Metadata = { title: "Asked for Help" };

export default async function HelpPage() {
  // Wait for a real request, so the data loads behind loading.tsx the way live data will.
  await connection();

  const [stats, requests] = await Promise.all([getStats(), getHelpRequests()]);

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
        subtitle='Members who tapped "I need help with this" in their own app.'
      />
      <BranchStats stats={stats} />
      <HelpRequestList requests={requests} now={now} />
    </>
  );
}
