import type { Metadata } from "next";
import { connection } from "next/server";

import PageTitle from "@/components/layout/PageTitle";
import BranchHistory from "@/components/results/BranchHistory";
import MemberHistoryCard from "@/components/results/MemberHistoryCard";
import ProductTable from "@/components/results/ProductTable";
import ResultsStats from "@/components/results/ResultsStats";
import ServiceUseTable from "@/components/results/ServiceUseTable";
import {
  getDidItWork,
  getExampleProducts,
  getScoreHistory,
  getServiceUse,
  usingEngineData,
} from "@/lib/data";

export const metadata: Metadata = { title: "Did it Work" };

export default async function DidItWorkPage() {
  // The scoring engine has no matched effects, so the product report is a labelled
  // example, followed by the score history and service use from the records.
  if (usingEngineData) {
    const history = await getScoreHistory();
    return (
      <>
        <PageTitle
          title="Did it work?"
          subtitle="Too few records to judge. This shows what changed, not what the service caused. All data is synthetic."
        />
        <ProductTable products={await getExampleProducts()} example />
        <h3 className="mt-10 mb-0 font-head text-[18px] font-medium text-ink">From the synthetic records</h3>
        <MemberHistoryCard months={history.months} members={history.members} />
        <BranchHistory months={history.months} branch={history.branch} />
        <ServiceUseTable services={await getServiceUse()} />
      </>
    );
  }

  // Wait for a real request, so the data loads behind loading.tsx the way live data will.
  await connection();

  const { summary, products } = await getDidItWork();

  return (
    <>
      <PageTitle
        title="Did it work?"
        subtitle="Members who got a recommendation 3 or 6 months ago, against members who didn't."
      />
      <ResultsStats summary={summary} />
      <ProductTable products={products} />
    </>
  );
}
