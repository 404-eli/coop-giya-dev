"use client";

// Client component: it holds the Unanswered and All toggle, the search text, and
// the form. Requests keep the order they arrive in, with newly logged ones first.

import { useState } from "react";

import {
  applyChanges,
  clearChanges,
  logRequest,
  markAnswered,
  NO_CHANGES,
  undoAnswered,
  useHelpChanges,
} from "@/lib/helpStore";
import type { HelpRequest } from "@/lib/types";

import Button from "../ui/Button";
import EmptyState from "../ui/EmptyState";
import ListCard from "../ui/ListCard";
import SearchBar from "../ui/SearchBar";
import Toggle from "../ui/Toggle";
import HelpRequestItem from "./HelpRequestItem";
import LogRequestForm, { type MemberChoice } from "./LogRequestForm";

type HelpRequestListProps = {
  requests: HelpRequest[];
  /** The time to measure "ago" from, in milliseconds. Comes from the page. */
  now: number;
  /** Given when staff can mark and log requests. Saved in this browser only. */
  members?: MemberChoice[];
};

type Filter = "unanswered" | "all";

export default function HelpRequestList({ requests, now, members }: HelpRequestListProps) {
  const saved = useHelpChanges();
  const changes = members ? saved : NO_CHANGES;
  const all = applyChanges(requests, changes);
  const changed = changes.added.length > 0 || changes.answered.length > 0;
  const topics = [...new Set(requests.map((r) => r.topic))].sort();
  const [logging, setLogging] = useState(false);
  const [filter, setFilter] = useState<Filter>("unanswered");
  const [query, setQuery] = useState("");

  // The counts on the buttons come from the list itself, so each one matches what it shows.
  const unanswered = all.filter((r) => r.status === "unanswered");
  const byStatus = filter === "unanswered" ? unanswered : all;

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
        subtitle={
          members
            ? "Marking and logging are saved in this browser only"
            : "Cheaper and better timed than any list the model can build"
        }
        action={
          <Toggle
            label="Show requests"
            value={filter}
            onChange={(value) => setFilter(value as Filter)}
            options={[
              { value: "unanswered", label: `Unanswered (${unanswered.length})` },
              { value: "all", label: `All (${all.length})` },
            ]}
          />
        }
      >
        {members ? (
          logging ? (
            <LogRequestForm
              members={members}
              topics={topics}
              onCancel={() => setLogging(false)}
              onSave={(request) => {
                logRequest(request);
                setQuery("");
                setLogging(false);
              }}
            />
          ) : (
            <div className="flex flex-wrap gap-3 border-b border-rule px-7 py-4">
              <Button variant="soft" onClick={() => setLogging(true)}>
                Log a request
              </Button>
              {changed ? <Button onClick={clearChanges}>Clear my changes</Button> : null}
            </div>
          )
        ) : null}
        {visible.length === 0 ? (
          <EmptyState message={emptyMessage} />
        ) : (
          <ul className="m-0 list-none p-0">
            {visible.map((request) => (
              <HelpRequestItem
                key={request.id}
                request={request}
                now={now}
                onAnswer={members && request.status === "unanswered" ? () => markAnswered(request.id) : undefined}
                onUndo={changes.answered.includes(request.id) ? () => undoAnswered(request.id) : undefined}
              />
            ))}
          </ul>
        )}
      </ListCard>
    </>
  );
}
