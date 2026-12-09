"use client";

// Client component: it holds the search text and filters the barangays by name.

import { useState } from "react";

import type { CoverageRow } from "@/lib/types";

import EmptyState from "../ui/EmptyState";
import ListCard from "../ui/ListCard";
import SearchBar from "../ui/SearchBar";
import CoverageBar from "./CoverageBar";

type CoverageListProps = {
  rows: CoverageRow[];
};

export default function CoverageList({ rows }: CoverageListProps) {
  const [query, setQuery] = useState("");

  const needle = query.trim().toLowerCase();
  const visible =
    needle === "" ? rows : rows.filter((r) => r.barangay.toLowerCase().includes(needle));

  const emptyMessage =
    rows.length === 0 ? "No coverage figures yet" : "No barangays match your search";

  return (
    <>
      <SearchBar
        aria-label="Search barangays"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />

      <ListCard
        title="Surveyed against estimated"
        subtitle="Thin coverage quietly weakens every score in that barangay"
      >
        <div className="flex flex-wrap items-center gap-x-7 gap-y-2 px-7 pt-4 pb-1 text-[13.5px] text-muted">
          <span>
            <i className="mr-2 inline-block size-3.5 rounded-xs bg-good align-[-2px]" />
            Answered in the last 90 days
          </span>
          <span>
            <i className="mr-2 inline-block size-3.5 rounded-xs bg-track align-[-2px]" />
            Estimated from transaction data
          </span>
        </div>
        {visible.length === 0 ? (
          <EmptyState message={emptyMessage} />
        ) : (
          <ul className="m-0 list-none p-0">
            {visible.map((row) => (
              <CoverageBar key={row.barangay} row={row} />
            ))}
          </ul>
        )}
      </ListCard>
    </>
  );
}
