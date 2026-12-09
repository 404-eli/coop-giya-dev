"use client";

// Client component: it holds the Unanswered and All toggle and the search text.
// Requests keep the order they arrive in.

import { useState } from "react";

import type { HelpRequest } from "@/lib/types";

import EmptyState from "../ui/EmptyState";
import ListCard from "../ui/ListCard";
import SearchBar from "../ui/SearchBar";
import Toggle from "../ui/Toggle";
import HelpRequestItem from "./HelpRequestItem";

type HelpRequestListProps = {
  requests: HelpRequest[];
  /** The time to measure "ago" from, in milliseconds. Comes from the page. */
  now: number;
};

type Filter = "unanswered" | "all";

export default function HelpRequestList({ requests, now }: HelpRequestListProps) {
  const [filter, setFilter] = useState<Filter>("unanswered");
  const [query, setQuery] = useState("");

  // The counts on the buttons come from the list itself, so each one matches what it shows.
  const unanswered = requests.filter((r) => r.status === "unanswered");
  const byStatus = filter === "unanswered" ? unanswered : requests;

  const needle = query.trim().toLowerCase();
  const visible =
    needle === ""
      ? byStatus
      : byStatus.filter((r) =>
          `${r.name} ${r.barangay} ${r.topic} ${r.message}`.toLowerCase().includes(needle),
        );

  let emptyMessage = "No requests match your search";
  if (needle === "") {
    emptyMessage = filter === "unanswered" ? "No unanswered requests" : "No help requests yet";
  }

  return (
    <>
      <SearchBar
        aria-label="Search help requests"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />

      <ListCard
        title="They came to you"
        subtitle="Cheaper and better timed than any list the model can build"
        action={
          <Toggle
            label="Show requests"
            value={filter}
            onChange={(value) => setFilter(value as Filter)}
            options={[
              { value: "unanswered", label: `Unanswered (${unanswered.length})` },
              { value: "all", label: `All (${requests.length})` },
            ]}
          />
        }
      >
        {visible.length === 0 ? (
          <EmptyState message={emptyMessage} />
        ) : (
          <ul className="m-0 list-none p-0">
            {visible.map((request) => (
              <HelpRequestItem key={request.id} request={request} now={now} />
            ))}
          </ul>
        )}
      </ListCard>
    </>
  );
}
