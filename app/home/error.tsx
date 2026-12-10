"use client";

// Shows when getStats, getAreaStats, or getBranches fails. The menu and header stay in place.

import { useEffect } from "react";

import PageTitle from "@/components/layout/PageTitle";
import ErrorState from "@/components/ui/ErrorState";
import ListCard from "@/components/ui/ListCard";

export default function HomeError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <>
      <PageTitle
        title="Home"
        subtitle="Where Tagum Coop members are across the Philippines, and how many are fragile."
      />
      <div className="mt-[30px]">
        <ListCard title="Tagum Coop members by area">
          <ErrorState onRetry={retry} />
        </ListCard>
      </div>
    </>
  );
}
