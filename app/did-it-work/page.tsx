import type { Metadata } from "next";
import { connection } from "next/server";

import PageTitle from "@/components/layout/PageTitle";
import ProductTable from "@/components/results/ProductTable";
import ResultsStats from "@/components/results/ResultsStats";
import { getDidItWork } from "@/lib/data";

export const metadata: Metadata = { title: "Did it Work" };

export default async function DidItWorkPage() {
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
