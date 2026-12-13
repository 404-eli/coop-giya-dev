"use client";

// Client component: staff pick which member to chart.

import { useState } from "react";

import { formatDate } from "@/lib/format";
import type { MemberHistory } from "@/lib/types";

import EmptyState from "../ui/EmptyState";
import ListCard from "../ui/ListCard";
import HistoryChart from "./HistoryChart";

type MemberHistoryCardProps = {
  months: string[];
  members: MemberHistory[];
};

export default function MemberHistoryCard({ months, members }: MemberHistoryCardProps) {
  const from = `${months[0]}-01`;
  const events = (m: MemberHistory) =>
    [
      ...m.services.map((s) => ({ date: s.date, text: `Started ${s.name}` })),
      ...m.surveys.map((s) => ({
        date: s.date,
        text: s.score === null ? "Answered the survey" : `Answered the survey, score ${s.score}`,
      })),
    ].sort((a, b) => a.date.localeCompare(b.date));
  const hasService = (m: MemberHistory) => m.services.some((s) => s.date >= from);
  const sorted = [...members].sort((a, b) => a.name.localeCompare(b.name));
  const withService = sorted.filter(hasService);
  const others = sorted.filter((m) => !hasService(m));
  // Opens on the member with the most to show in the charted months.
  const inView = (m: MemberHistory) => events(m).filter((e) => e.date >= from).length;
  const first = [...withService, ...others].sort((a, b) => inView(b) - inView(a))[0];

  const [id, setId] = useState(first?.memberId ?? "");
  const member = members.find((m) => m.memberId === id);

  const option = (m: MemberHistory) => (
    <option key={m.memberId} value={m.memberId}>
      {m.name} ({m.memberId})
    </option>
  );

  return (
    <div className="mt-[30px]">
      <ListCard
        title="One member over time"
        subtitle="Credit score at the end of each month, from repayments and savings. It does not include the survey."
        action={
          <label className="flex flex-col gap-1 text-[12px] text-muted">
            Member
            <select
              value={id}
              onChange={(e) => setId(e.target.value)}
              className="h-11 max-w-[260px] rounded-[4px] border border-border bg-card px-3 text-[14px] text-ink"
            >
              <optgroup label="Started a service in these months">{withService.map(option)}</optgroup>
              <optgroup label="Other members">{others.map(option)}</optgroup>
            </select>
          </label>
        }
      >
        {member ? (
          <div className="px-7 py-5 max-[700px]:px-4">
            <HistoryChart
              months={months}
              values={member.scores}
              surveys={member.surveys}
              services={member.services}
              label={`Credit score of ${member.name} by month. The events are listed below the chart.`}
            />
            <p className="mt-2 mb-0 flex flex-wrap gap-x-5 gap-y-1 text-[12px] text-muted">
              <span><span aria-hidden="true" className="text-violet">●</span> Credit score</span>
              <span><span aria-hidden="true" className="text-ink">◆</span> Survey answer</span>
              <span><span aria-hidden="true" className="text-branch-dot">▲</span> Service started</span>
              <span>A month is blank until 3 installments have fallen due.</span>
            </p>
            {events(member).length === 0 ? (
              <p className="mt-3 mb-0 text-[14px] text-muted">No survey answers or services on record.</p>
            ) : (
              <ul className="mt-3 mb-0 list-none p-0 text-[14px] text-ink">
                {events(member).map((e, i) => (
                  <li key={`${e.date}-${i}`} className="flex gap-3 border-t border-rule py-2">
                    <span className="w-[96px] flex-none font-mono text-[12px] leading-[21px] text-muted">{formatDate(e.date)}</span>
                    <span>
                      {e.text}
                      {e.date < from ? <span className="text-muted"> (before the chart)</span> : null}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : (
          <EmptyState message="No score history yet" />
        )}
      </ListCard>
    </div>
  );
}
