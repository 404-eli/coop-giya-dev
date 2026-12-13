"use client";

// Shows when getDidItWork fails. The menu and header stay in place.

import { useEffect } from "react";

import PageTitle from "@/components/layout/PageTitle";
import ErrorState from "@/components/ui/ErrorState";
import ListCard from "@/components/ui/ListCard";

export default function DidItWorkError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <>
      <PageTitle
        title="Did it work?"
        subtitle="Members who got a recommendation 3 or 6 months ago, against members who didn't."
      />
      <div className="mt-[30px]">
        <ListCard title="What each product does to health, month by month">
          <ErrorState onRetry={retry} />
        </ListCard>
      </div>
    </>
  );
}
