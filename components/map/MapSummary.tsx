"use client";

// The side panel: the chosen area's name, members, fragile count and share, and the
// top areas one level down. Each of those is a button that zooms in.

import { formatNumber } from "@/lib/format";
import { fragileShare, type AreaLevel, type MapDescription, type MapMode } from "@/lib/map";

type MapSummaryProps = {
  info: MapDescription;
  mode: MapMode;
  /** Called when a listed area is chosen. */
  onSelect: (level: AreaLevel, code: number) => void;
  /** True when a city is chosen, so there is nothing further down to list. */
  cityChosen: boolean;
};

const SMALL = "block font-mono text-[10px] leading-[normal] tracking-[0.12em] text-muted uppercase";
const BIG = "block text-[22px] leading-[normal] font-bold";

export default function MapSummary({ info, mode, onSelect, cityChosen }: MapSummaryProps) {
  const { total, ranked } = info;

  return (
    <aside
      aria-label="Area summary"
      // Not a Tab stop of its own: the rows inside are buttons, and focusing one scrolls it into view.
      className="max-h-[520px] overflow-y-auto border-l border-rule bg-card px-[22px] py-5 max-[1200px]:max-h-none max-[1200px]:border-t max-[1200px]:border-l-0"
    >
      <h4 className="m-0 mb-0.5 text-[17px] leading-[normal] font-semibold">{info.areaName}</h4>
      <div className="mb-4 text-[13px] text-muted">All Tagum Coop branches combined</div>

      <div className="mb-[18px] grid grid-cols-2 gap-3">
        <div className="rounded-[12px] bg-bg p-3">
          <small className={SMALL}>Members</small>
          <b className={BIG}>{total ? formatNumber(total.members) : "—"}</b>
        </div>
        <div className="rounded-[12px] bg-bg p-3">
          <small className={SMALL}>Fragile</small>
          <b className={BIG}>{total ? formatNumber(total.fragile) : "—"}</b>
          {/* The prototype's "kpi div" rule also boxes this line, so it carries the same 12 px padding. */}
          <div className="rounded-[12px] bg-bg p-3 text-[13.5px] text-muted">
            {total ? `${fragileShare(total).toFixed(0)}% of members` : "No figures yet"}
          </div>
        </div>
      </div>

      {cityChosen ? null : (
        <>
          <p className="m-0 mb-1.5 font-mono text-[11px] leading-[normal] tracking-[0.16em] text-muted uppercase">
            {mode === "fragile" ? "Highest fragile share" : "Most members"}, by {info.childWord}
          </p>
          {ranked.length > 0 ? (
            <ul className="m-0 list-none p-0">
              {ranked.map((area) => (
                <li key={area.code} className="border-b border-rule">
                  <button
                    type="button"
                    onClick={() => onSelect(info.level, area.code)}
                    className="group flex min-h-11 w-full focus-visible:outline-offset-[-3px] items-center justify-between gap-2.5 border-0 bg-transparent py-[9px] text-left text-[13.5px]"
                  >
                    <span className="group-hover:text-violet-ink group-hover:underline">{area.name}</span>
                    <span className="font-mono text-[12.5px] whitespace-nowrap text-muted">
                      {mode === "fragile"
                        ? `${fragileShare(area.figure).toFixed(0)}%`
                        : formatNumber(area.figure.members)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="m-0 border-b border-rule py-[9px] text-[13.5px] text-muted">
              {info.hasFigures
                ? "No members in this area"
                : "No member figures for the areas below yet"}
            </p>
          )}
        </>
      )}
    </aside>
  );
}
