"use client";

// Client component: it loads one member, traps focus, and listens for Escape.
// It closes with the × button, the Escape key, or a click on the dimmed page.
// The parent puts focus back on the row that opened it.

import { useEffect, useRef, useState } from "react";

import { loadMember } from "@/lib/data/actions";
import { formatDate, formatMonthYear, formatNumber, isBlank, scoreColor } from "@/lib/format";
import type { MemberDetail, ScoreParts } from "@/lib/types";

import DemoButton from "../ui/DemoButton";
import EmptyState from "../ui/EmptyState";
import ErrorState from "../ui/ErrorState";
import Skeleton from "../ui/Skeleton";
import PartExcerpts from "./PartExcerpts";
import MemberTags from "./MemberTags";
import ScoreSummary from "./ScoreSummary";

type MemberDrawerProps = {
  memberId: string;
  onClose: () => void;
};

type LoadState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; member: MemberDetail | null };

const ELEMENTS: { key: keyof ScoreParts; label: string }[] = [
  { key: "dayToDay", label: "Day-to-day" },
  { key: "resilience", label: "Resilience" },
  { key: "goals", label: "Goals" },
  { key: "confidence", label: "Confidence" },
];

const OUTCOME_COLOR = { good: "text-good", bad: "text-bad", pending: "text-muted" } as const;

const STATUS = {
  active: { label: "Active", color: "text-violet-ink" },
  completed: { label: "Completed", color: "text-good" },
  stopped: { label: "Stopped", color: "text-muted" },
} as const;

const SECTION = "border-b border-rule px-8 py-[22px] last:border-b-0";
const LABEL = "m-0 mb-3.5 font-mono text-[11px] tracking-[0.16em] text-muted uppercase";
const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

export default function MemberDrawer({ memberId, onClose }: MemberDrawerProps) {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // Load the member. A new attempt (after an error) loads again.
  useEffect(() => {
    let cancelled = false;
    loadMember(memberId).then(
      (result) => {
        if (cancelled) return;
        setState(result.status === "ok" ? { status: "ready", member: result.member } : { status: "error" });
      },
      () => {
        if (!cancelled) setState({ status: "error" });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [memberId, attempt]);

  // Focus goes to the × button when the panel opens.
  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  // Escape closes. Tab stays inside the panel.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !drawerRef.current) return;
      const items = Array.from(drawerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (!drawerRef.current.contains(active)) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  function retry() {
    setState({ status: "loading" });
    setAttempt((n) => n + 1);
  }

  const member = state.status === "ready" ? state.member : null;

  return (
    <>
      {/* The dimmed page. A click on it closes the panel. */}
      <div aria-hidden="true" onClick={onClose} className="fade-in fixed inset-0 z-[900] bg-ink/12" />

      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label="Member details"
        className="slide-in fixed top-0 right-0 bottom-0 z-[901] w-[min(560px,100vw)] overflow-y-auto border-l border-rule bg-card shadow-drawer"
      >
        <button
          ref={closeRef}
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="absolute top-3.5 right-4 grid size-11 place-items-center rounded-full bg-bg text-[20px] leading-none transition duration-150 hover:bg-violet-soft active:scale-95"
        >
          ×
        </button>

        {state.status === "loading" && (
          <div role="status" aria-label="Loading member details">
            <div className={`${SECTION} pr-16`}>
              <Skeleton className="h-8 w-56" />
              <Skeleton className="mt-3 h-4 w-44" />
              <Skeleton className="mt-4 h-5 w-32" />
            </div>
            <div className={SECTION}>
              <Skeleton className="mb-4 h-3 w-24" />
              {ELEMENTS.map((element) => (
                <Skeleton key={element.key} className="mb-5 h-9 w-full" />
              ))}
            </div>
            <div className={SECTION}>
              <Skeleton className="mb-4 h-3 w-48" />
              <Skeleton className="h-16 w-full" />
            </div>
          </div>
        )}

        {state.status === "error" && (
          <div className="pt-10">
            <ErrorState onRetry={retry} />
          </div>
        )}

        {state.status === "ready" && !member && (
          <div className="pt-10">
            <EmptyState message="No details on file for this member." />
          </div>
        )}

        {member && (
          <>
            <div className={`${SECTION} pr-16`}>
              <h2 className="m-0 font-body text-[26px] leading-[1.2] font-bold text-ink">{member.name}</h2>
              <p className="mt-1.5 mb-2.5 text-[15px] text-muted">
                {member.occupation} · Brgy. {member.barangay}
              </p>
              <MemberTags member={member} />
            </div>

            {member.overallScore !== undefined && (
              <div className={SECTION}>
                <p className={LABEL}>Overall score</p>
                <ScoreSummary member={member} />
              </div>
            )}

            <div className={SECTION}>
              <p className={LABEL}>Four elements</p>
              {Boolean(member.surveyExcerpts?.length) && (
                <p className="m-0 mb-1 text-[13px] text-muted">
                  Their own words are under each score. Each sentence is rated 0 to 100, and the score is the average.
                </p>
              )}
              {ELEMENTS.map(({ key, label }) => {
                const value = member.scoreParts[key];
                const answered = member.partDates?.[key];
                return (
                  <div
                    key={key}
                    className="grid grid-cols-[minmax(0,1fr)_40px] items-center gap-x-4 border-b border-rule pt-2.5 pb-3.5 last:border-b-0"
                  >
                    <span className="text-[17px]">{label}</span>
                    <b className="text-right font-mono text-[15px] font-bold">{value}</b>
                    {value === null ? (
                      <span className="col-start-1 mt-1 text-[13px] text-muted">Not mentioned</span>
                    ) : (
                      <div className="col-start-1 mt-2 h-1.5 bg-track">
                        <div
                          className="bar-fill h-full"
                          style={{ width: `${value}%`, background: scoreColor(value) }}
                        />
                      </div>
                    )}
                    {answered && (
                      <span className="col-start-1 mt-1.5 text-[13px] text-muted">
                        Answered {formatDate(answered)}
                      </span>
                    )}
                    <PartExcerpts excerpts={member.surveyExcerpts?.filter((e) => e.part === key) ?? []} />
                  </div>
                );
              })}
            </div>

            <div className={SECTION}>
              <p className={LABEL}>What the transaction data shows</p>
              {isBlank(member.transactionSummary) ? (
                <p className="m-0 mb-3.5 text-[16px] leading-[1.6] text-muted">Explanation not ready yet</p>
              ) : (
                <p className="m-0 mb-3.5 text-[16px] leading-[1.6]">{member.transactionSummary}</p>
              )}
              {isBlank(member.surveyNote) ? (
                member.lastSurveyDate === null && (
                  <p className="m-0 mb-3.5 text-[16px] leading-[1.6] text-muted">No survey on file</p>
                )
              ) : (
                <p className="m-0 mb-3.5 text-[16px] leading-[1.6] text-muted">{member.surveyNote}</p>
              )}
              {member.aiText && <p className="m-0 text-[13px] text-muted">Reworded by AI from the figures.</p>}
            </div>

            {member.suggestions && (
              <div className={SECTION}>
                <p className={LABEL}>Suggested services</p>
                <p className="m-0 mb-2 text-[13px] text-muted">Recommended Services for the member.</p>
                {member.suggestions.length === 0 ? (
                  <p className="m-0 text-[16px] text-muted">The rules suggest nothing for this member</p>
                ) : (
                  <ul className="m-0 list-none p-0">
                    {member.suggestions.map((suggestion) => (
                      <li key={suggestion.serviceName} className="border-b border-rule py-3 last:border-b-0">
                        <b className="block font-semibold">{suggestion.serviceName}</b>
                        <span className="block text-[15px]">{suggestion.reason}</span>
                        {suggestion.fee > 0 && (
                          <span className="block text-[13px] text-muted">Usual fee: PHP {formatNumber(suggestion.fee)}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {member.servicesOnRecord ? (
              <div className={SECTION}>
                <p className={LABEL}>Services on record</p>
                <p className="m-0 mb-2 text-[13px] text-muted">
                  What the member has taken. Regular savings is not listed, since every member has it.
                </p>
                {member.servicesOnRecord.length === 0 ? (
                  <p className="m-0 text-[16px] text-muted">No other services on record</p>
                ) : (
                  <ul className="m-0 list-none p-0">
                    {member.servicesOnRecord.map((record) => (
                      <li
                        key={`${record.serviceName}-${record.startDate}`}
                        className="border-b border-rule py-3 last:border-b-0"
                      >
                        <span className="flex items-baseline justify-between gap-4">
                          <b className="font-semibold">{record.serviceName}</b>
                          <span className={`text-[14px] ${STATUS[record.status].color}`}>
                            {STATUS[record.status].label}
                          </span>
                        </span>
                        <span className="block text-[13px] text-muted">
                          Started {formatDate(record.startDate)}
                          {record.endDate && `, ended ${formatDate(record.endDate)}`}
                        </span>
                        {record.remarks && <span className="block text-[13px] text-muted">{record.remarks}</span>}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : (
              <div className={SECTION}>
                <p className={LABEL}>Recommendations and what came of them</p>
                {member.recommendations.length === 0 ? (
                  <p className="m-0 text-[16px] text-muted">No recommendations yet</p>
                ) : (
                  member.recommendations.map((rec, i) => (
                    <div
                      key={i}
                      className="grid grid-cols-[90px_minmax(0,1fr)] gap-4 border-b border-rule py-3.5 last:border-b-0"
                    >
                      <time dateTime={rec.date} className="font-mono text-[13px] text-muted">
                        {formatMonthYear(rec.date)}
                      </time>
                      <div>
                        <b className="block font-semibold">{rec.productName}</b>
                        <span className={OUTCOME_COLOR[rec.outcomeStatus]}>{rec.outcomeText}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            <div className={SECTION}>
              <div className="flex flex-wrap gap-3">
                <DemoButton variant="soft">Book a visit</DemoButton>
                <DemoButton>Check benefits they can claim</DemoButton>
              </div>
            </div>

            <div className={SECTION}>
              <p className={LABEL}>Not available here</p>
              <p className="m-0 mb-3.5 text-[16px] leading-[1.6] text-muted">
                Credit decisions, loan limits and application screening. This score cannot reach those screens.
              </p>
            </div>
          </>
        )}
      </div>
    </>
  );
}
