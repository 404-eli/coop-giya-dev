// The Board's filter and sort controls. MemberTable holds what is picked.

import type { ReactNode } from "react";

import { BANDS, PARTS, SURVEY_TESTS, type Band, type BoardView } from "@/lib/boardView";
import type { MemberRow } from "@/lib/types";

type MemberFiltersProps = {
  rows: MemberRow[];
  view: BoardView;
  onChange: (view: BoardView) => void;
  onClear: () => void;
};

const CONTROL = "min-h-11 rounded-control border px-3 text-[14px] transition duration-150 hover:border-violet-ink";
// Added to the buttons only, so the dropdowns do not move.
const PRESS = "hover:-translate-y-px hover:shadow-lift active:translate-y-0 active:scale-[0.96] active:shadow-none";
const PLAIN = "border-border bg-bg text-ink";
const PICKED = "border-violet-ink bg-violet-soft text-violet-ink";

const SURVEY_LABELS: [BoardView["survey"], string][] = [
  ["with", "With a survey"],
  ["recent", "Recent survey"],
  ["old", "Old survey"],
  ["credit", "Credit only"],
  ["all", "Everyone"],
];

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-[12.5px] text-muted">
      {label}
      {children}
    </label>
  );
}

export default function MemberFilters({ rows, view, onChange, onClear }: MemberFiltersProps) {
  const set = <K extends keyof BoardView>(key: K, value: BoardView[K]) => onChange({ ...view, [key]: value });
  const toggleBand = (band: Band) =>
    set("bands", view.bands.includes(band) ? view.bands.filter((b) => b !== band) : [...view.bands, band]);
  const choices = (key: "barangay" | "occupation") => [...new Set(rows.map((row) => row[key]))].sort();
  const select = `${CONTROL} ${PLAIN}`;

  return (
    <div role="group" aria-label="Filter and sort members" className="my-4 flex flex-wrap items-end gap-3">
      <div role="group" aria-label="Band" className="flex flex-col gap-1">
        <span className="text-[12.5px] text-muted">Band</span>
        <div className="flex gap-2">
          {BANDS.map((band) => (
            <button
              key={band}
              type="button"
              aria-pressed={view.bands.includes(band)}
              onClick={() => toggleBand(band)}
              className={`${CONTROL} ${PRESS} ${view.bands.includes(band) ? PICKED : PLAIN}`}
            >
              {band}
            </button>
          ))}
        </div>
      </div>

      <Field label="Survey">
        <select
          className={select}
          value={view.survey}
          onChange={(e) => set("survey", e.target.value as BoardView["survey"])}
        >
          {SURVEY_LABELS.map(([value, label]) => (
            <option key={value} value={value}>
              {label} ({rows.filter(SURVEY_TESTS[value]).length})
            </option>
          ))}
        </select>
      </Field>

      <Field label="Low part">
        <select
          className={select}
          value={view.lowPart}
          onChange={(e) => set("lowPart", e.target.value as BoardView["lowPart"])}
        >
          <option value="">Not filtered</option>
          <option value="any">Any part under 40</option>
          {PARTS.map((part) => (
            <option key={part.key} value={part.key}>
              {part.label} under 40
            </option>
          ))}
        </select>
      </Field>

      {(["barangay", "occupation"] as const).map((key) => (
        <Field key={key} label={key === "barangay" ? "Barangay" : "Occupation"}>
          <select className={select} value={view[key]} onChange={(e) => set(key, e.target.value)}>
            <option value="">All</option>
            {choices(key).map((choice) => (
              <option key={choice}>{choice}</option>
            ))}
          </select>
        </Field>
      ))}

      <Field label="Sort by">
        <select className={select} value={view.sort} onChange={(e) => set("sort", e.target.value as BoardView["sort"])}>
          <option value="low">Score, lowest first</option>
          <option value="high">Score, highest first</option>
          {rows.some((row) => row.scoreChange !== null) && <option value="drop">Survey score, biggest drop</option>}
          {PARTS.map((part) => (
            <option key={part.key} value={part.key}>
              {part.label}, lowest first
            </option>
          ))}
          <option value="oldest">Survey date, oldest first</option>
          <option value="newest">Survey date, newest first</option>
          <option value="name">Name, A to Z</option>
        </select>
      </Field>

      <label className="flex min-h-11 items-center gap-2 text-[14px] text-ink">
        <input
          type="checkbox"
          className="size-4"
          checked={view.shortHistory}
          onChange={(e) => set("shortHistory", e.target.checked)}
        />
        Short payment history
      </label>

      <button type="button" onClick={onClear} className={`${CONTROL} ${PRESS} ${PLAIN}`}>
        Clear filters
      </button>
    </div>
  );
}
