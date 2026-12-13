// The panel beside the map: the picked area's counts and the top places inside it.

import { formatNumber } from "@/lib/format";
import { share, type Count, type MapMode } from "@/lib/mapView";

export type SummaryItem = Count & { name: string; code?: number };

type MapSummaryProps = {
  name: string;
  total: Count;
  mode: MapMode;
  /** "region", "province", "city or municipality", or "barangay". */
  childWord: string;
  items: SummaryItem[];
  onPick: (code: number) => void;
};

export default function MapSummary({ name, total, mode, childWord, items, onPick }: MapSummaryProps) {
  const listed = items
    .filter((item) => item.members > 0)
    .sort((a, b) => (mode === "fragile" ? share(b) - share(a) : b.members - a.members))
    .slice(0, 8);
  const figure = (item: Count) =>
    mode === "fragile" ? `${share(item).toFixed(0)}% (${item.fragile} of ${item.members})` : formatNumber(item.members);

  return (
    <div className="min-w-0">
      <h3 className="m-0 text-[18px] font-semibold text-ink">{name}</h3>
      <p className="m-0 text-[13px] text-muted">All Tagum Coop branches combined</p>

      <dl className="my-4 grid grid-cols-2 gap-3">
        <div>
          <dt className="text-[12.5px] text-muted">Members</dt>
          <dd className="m-0 text-[28px] font-bold">{formatNumber(total.members)}</dd>
        </div>
        <div>
          <dt className="text-[12.5px] text-muted">Fragile</dt>
          <dd className="m-0 text-[28px] font-bold">{formatNumber(total.fragile)}</dd>
          <dd className="m-0 text-[12.5px] text-muted">{share(total).toFixed(0)}% of members</dd>
        </div>
      </dl>

      {childWord && (
        <>
          <p className="m-0 mb-1.5 font-mono text-[11px] tracking-[0.16em] text-muted uppercase">
            {mode === "fragile" ? "Highest fragile share" : "Most members"}, by {childWord}
          </p>
          <ul className="m-0 list-none p-0 text-[14px]">
            {listed.length === 0 && <li className="py-2 text-muted">No members in this area</li>}
            {listed.map((item) => (
              <li key={item.name} className="border-b border-rule last:border-b-0">
                {item.code ? (
                  <button
                    type="button"
                    className="flex min-h-11 w-full items-center justify-between gap-3 text-left"
                    onClick={() => onPick(item.code!)}
                  >
                    <span>{item.name}</span>
                    <span className="font-mono text-[13px] whitespace-nowrap text-muted">{figure(item)}</span>
                  </button>
                ) : (
                  <div className="flex items-center justify-between gap-3 py-2">
                    <span>{item.name}</span>
                    <span className="font-mono text-[13px] whitespace-nowrap text-muted">{figure(item)}</span>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
