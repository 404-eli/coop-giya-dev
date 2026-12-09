"use client";

// Shows when getStats or getHelpRequests fails. The menu and header stay in place.

import { useEffect } from "react";

import PageTitle from "@/components/layout/PageTitle";
import ErrorState from "@/components/ui/ErrorState";
import ListCard from "@/components/ui/ListCard";

export default function HelpError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <>
      <PageTitle
        title="Asked for help"
        subtitle='Members who tapped "I need help with this" in their own app.'
      />
      <div className="mt-[30px]">
        <ListCard title="They came to you">
          <ErrorState onRetry={retry} />
        </ListCard>
      </div>
    </>
  );
}
