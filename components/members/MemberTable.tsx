"use client";

// Client component: it holds the search text, the filters, and which member's
// panel is open. Sample rows keep the order they arrive in. Engine rows can be
// filtered and sorted, and start on members with a survey, lowest score first.

import { useRef, useState } from "react";

import { applyView, DEFAULT_VIEW, isPart, PARTS, type BoardView } from "@/lib/boardView";
import { bandColor, formatChange, formatDate, isBlank } from "@/lib/format";
import type { MemberRow } from "@/lib/types";

import EmptyState from "../ui/EmptyState";
import ListCard from "../ui/ListCard";
import SearchBar from "../ui/SearchBar";
import BasisTag from "./BasisTag";
import MemberDrawer from "./MemberDrawer";
import MemberFilters from "./MemberFilters";
import MemberTags from "./MemberTags";
import ScoreShape from "./ScoreShape";

type MemberTableProps = {
  rows: MemberRow[];
  subtitle: string;
  title?: string;
};

const TH =
  "px-[10px] py-3 text-left font-mono text-[10.5px] font-normal tracking-[0.14em] whitespace-nowrap text-muted uppercase border-b border-rule";
// No font size here. Each cell sets its own, so two sizes never compete on one cell.
const TD = "border-b border-rule px-[10px] py-4 align-top group-last/row:border-b-0";
const HIDE_NARROW = "max-[900px]:hidden";
// The survey change column needs more room than the others.
const HIDE_MEDIUM = "max-[1100px]:hidden";
// With the score column, the rank number also goes on a phone, so the row fits.
const HIDE_PHONE = "max-[480px]:hidden";

export default function MemberTable({ rows, subtitle, title = "Ranked by need" }: MemberTableProps) {
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  // Sample data has no overall score, so it gets no score column or filters.
  // Engine data has no score history, so it gets no change column.
  const hasScores = rows.some((row) => row.overallScore !== undefined);
  const [view, setView] = useState<BoardView>(DEFAULT_VIEW);
  const listed = hasScores ? applyView(rows, view) : rows;
  // The part the user is looking at, so its number can be shown in the row.
  const shownPart = isPart(view.lowPart) ? view.lowPart : isPart(view.sort) ? view.sort : null;
  const shownLabel = PARTS.find((part) => part.key === shownPart)?.label;

  // Keep each member's place in the list, even when the search hides others.
  const needle = query.trim().toLowerCase();
  const visible = listed
    .map((row, i) => ({ row, rank: i + 1 }))
    .filter(({ row }) =>
      needle === "" ? true : `${row.name} ${row.occupation} ${row.barangay}`.toLowerCase().includes(needle),
    );

  function open(id: string, opener: HTMLElement) {
    openerRef.current = opener;
    setOpenId(id);
  }

  function close() {
    setOpenId(null);
    openerRef.current?.focus(); // back to the row that opened the panel
  }

  return (
    <>
      <SearchBar
        aria-label="Search members"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />

      {hasScores && (
        <>
          <MemberFilters
            rows={rows}
            view={view}
            onChange={setView}
            onClear={() => {
              setView({ ...DEFAULT_VIEW, sort: view.sort });
              setQuery("");
            }}
          />
          {view.survey === "with" && (
            <p className="mt-0 mb-3 text-[13.5px] text-muted">
              Showing members with a survey. Choose Everyone to include credit only members.
            </p>
          )}
          {view.survey === "all" && (
            <p className="mt-0 mb-3 text-[13.5px] text-muted">
              Credit only scores tend to be higher, so compare the two groups with care.
            </p>
          )}
        </>
      )}

      <ListCard
        title={hasScores ? "Members" : title}
        subtitle={
          hasScores
            ? `${visible.length} of ${rows.length} members. Click a member to see more.${
                rows.some((row) => row.aiText) ? " Some reasons are reworded by AI from the figures." : ""
              }`
            : subtitle
        }
      >
        {rows.length === 0 ? (
          <EmptyState message="No members to show yet" />
        ) : visible.length === 0 ? (
          <EmptyState
            message={hasScores ? "No members match these filters" : "No members match your search"}
          />
        ) : (
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th scope="col" className={`${TH} w-14 pl-[22px] ${hasScores ? HIDE_PHONE : ""}`}>#</th>
                <th scope="col" className={TH}>Member</th>
                {hasScores && <th scope="col" className={TH}>Score</th>}
                <th scope="col" className={TH}>Shape</th>
                <th scope="col" className={`${TH} ${HIDE_NARROW}`}>Why they&apos;re here</th>
                <th scope="col" className={`${TH} ${hasScores ? HIDE_MEDIUM : ""}`}>
                  {hasScores ? "Survey change" : "Change"}
                </th>
                <th scope="col" className={`${TH} ${HIDE_NARROW}`}>Last survey</th>
              </tr>
            </thead>
            <tbody>
              {visible.map(({ row, rank }) => (
                <tr
                  key={row.id}
                  tabIndex={0}
                  onClick={(event) => open(row.id, event.currentTarget)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      open(row.id, event.currentTarget);
                    }
                  }}
                  className="group/row cursor-pointer transition-colors duration-150 hover:bg-violet-soft/45 focus-visible:-outline-offset-2"
                >
                  <td
                    className={`${TD} w-14 pt-[18px] pl-[22px] font-mono text-[13px] text-muted ${hasScores ? HIDE_PHONE : ""}`}
                  >
                    {String(rank).padStart(2, "0")}
                  </td>
                  <td className={`${TD} text-[14px]`}>
                    <div className="text-[16px] font-semibold text-ink">{row.name}</div>
                    <div className="mt-0.5 mb-1.5 text-[13.5px] text-muted">
                      {row.occupation} · {row.barangay}
                    </div>
                    <MemberTags member={row} />
                  </td>
                  {hasScores && (
                    <td className={`${TD} text-[14px] whitespace-nowrap`}>
                      {row.overallScore !== undefined && (
                        <b
                          className="mb-1 block font-mono text-[18px] font-bold"
                          style={{ color: bandColor(row.tags) }}
                        >
                          {row.overallScore}
                        </b>
                      )}
                      {row.basis && <BasisTag basis={row.basis} />}
                    </td>
                  )}
                  <td className={`${TD} text-[14px]`}>
                    <ScoreShape parts={row.scoreParts} />
                    {shownPart && (
                      <div className="mt-1 max-w-[84px] text-[12.5px] leading-snug text-muted">
                        {shownLabel} {row.scoreParts[shownPart] ?? "not mentioned"}
                      </div>
                    )}
                  </td>
                  <td className={`${TD} ${HIDE_NARROW} pt-[18px] text-[14px]`}>
                    {isBlank(row.reasonShort) ? (
                      <span className="text-muted">Explanation not ready yet</span>
                    ) : (
                      row.reasonShort
                    )}
                  </td>
                  <td
                    className={`${TD} ${hasScores ? HIDE_MEDIUM : ""} pt-[18px] font-mono text-[15px] ${
                      (row.scoreChange ?? 0) < 0
                        ? "text-bad"
                        : (row.scoreChange ?? 0) > 0
                          ? "text-good"
                          : "text-muted"
                    }`}
                  >
                    {row.scoreChange === null ? "n/a" : formatChange(row.scoreChange)}
                  </td>
                  <td
                    className={`${TD} ${HIDE_NARROW} pt-[18px] font-mono text-[12.5px] whitespace-nowrap text-muted`}
                  >
                    {row.lastSurveyDate ? formatDate(row.lastSurveyDate) : "No survey on file"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </ListCard>

      {openId && <MemberDrawer key={openId} memberId={openId} onClose={close} />}
    </>
  );
}
