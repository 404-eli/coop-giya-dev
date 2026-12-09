"use client";

// Shows when getStats or getCoverage fails. The menu and header stay in place.

import { useEffect } from "react";

import PageTitle from "@/components/layout/PageTitle";
import ErrorState from "@/components/ui/ErrorState";
import ListCard from "@/components/ui/ListCard";

export default function CoverageError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <>
      <PageTitle title="Coverage" />
      <div className="mt-[30px]">
        <ListCard title="Surveyed against estimated">
          <ErrorState onRetry={retry} />
        </ListCard>
      </div>
    </>
  );
}
