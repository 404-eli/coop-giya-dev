import type { MapMode, Scale } from "@/lib/mapView";

type MapLegendProps = {
  mode: MapMode;
  scale: Scale;
  /** The branch dot is left off when barangay points are on the map. */
  showBranch: boolean;
};

function Key({ color, label, round }: { color: string; label: string; round?: boolean }) {
  return (
    <span className="flex items-center gap-1.5">
      <i className={`inline-block size-3.5 ${round ? "rounded-full" : "rounded-xs"}`} style={{ background: `var(${color})` }} />
      {label}
    </span>
  );
}

export default function MapLegend({ mode, scale, showBranch }: MapLegendProps) {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-7 pt-3 pb-5 text-[13px] text-muted">
      <span>{mode === "fragile" ? "Share of members who are fragile" : "Tagum Coop members"}</span>
      {scale.steps.map((step) => (
        <Key key={step.label} color={step.color} label={step.label} />
      ))}
      <Key color="--color-map-empty" label="no members" />
      {showBranch && <Key color="--color-branch-dot" label="Branch" round />}
    </div>
  );
}
