import { formatNumber } from "@/lib/format";

import ListCard from "../ui/ListCard";

type HealthBarProps = {
  counts: { fragile: number; watch: number; healthy: number };
};

export default function HealthBar({ counts }: HealthBarProps) {
  const bands = [
    { label: "Fragile", range: "under 60", count: counts.fragile, color: "bg-bad" },
    { label: "Watch", range: "60 to 79", count: counts.watch, color: "bg-warn" },
    { label: "Healthy", range: "80 and up", count: counts.healthy, color: "bg-good" },
  ];
  const total = bands.reduce((sum, band) => sum + band.count, 0);

  return (
    <div className="my-[30px]">
      <ListCard title="Health at a glance" subtitle={`All ${formatNumber(total)} members by overall score`}>
        <div className="px-7 py-5">
          <div aria-hidden="true" className="flex h-4 gap-0.5 overflow-hidden rounded-control bg-track">
            {bands.map((band) => (
              <div key={band.label} className={`bar-fill h-full ${band.color}`} style={{ flexGrow: band.count }} />
            ))}
          </div>
          <ul className="m-0 mt-4 flex list-none flex-wrap gap-x-10 gap-y-2 p-0">
            {bands.map((band) => (
              <li key={band.label} className="flex items-center gap-2 text-[14px] text-muted">
                <span aria-hidden="true" className={`h-3 w-3 shrink-0 rounded-full ${band.color}`} />
                <b className="font-mono text-[18px] font-bold text-ink">{formatNumber(band.count)}</b>
                {band.label}, {band.range}
              </li>
            ))}
          </ul>
        </div>
      </ListCard>
    </div>
  );
}
