import type { Metadata } from "next";
import { connection } from "next/server";

import PageTitle from "@/components/layout/PageTitle";
import PlaceholderCard from "@/components/layout/PlaceholderCard";
import ProductTable from "@/components/results/ProductTable";
import ResultsStats from "@/components/results/ResultsStats";
import { getDidItWork, usingEngineData } from "@/lib/data";

export const metadata: Metadata = { title: "Did it Work" };

export default async function DidItWorkPage() {
  // The scoring engine has no results for this page yet, so it does not ask for them.
  if (usingEngineData) {
    return (
      <>
        <PageTitle title="Did it work?" />
        <PlaceholderCard message="Not in this demo yet" />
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
