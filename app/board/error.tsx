"use client";

// Shows when getStats or getBoard fails. The menu and header stay in place.

import { useEffect } from "react";

import PageTitle from "@/components/layout/PageTitle";
import ErrorState from "@/components/ui/ErrorState";
import ListCard from "@/components/ui/ListCard";

export default function BoardError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <>
      <PageTitle
        title="Members needing attention"
        subtitle="Ranked by how far scores have fallen, not by loan size."
      />
      <div className="mt-[30px]">
        <ListCard title="Ranked by need">
          <ErrorState onRetry={retry} />
        </ListCard>
      </div>
    </>
  );
}
