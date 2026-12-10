import type { MapScale } from "@/lib/map";

type MapLegendProps = {
  scale: MapScale;
};

// Five steps for the current view, then "no members" and the branch dot.
// The swatches use the theme's color variables, so they always match the map.
export default function MapLegend({ scale }: MapLegendProps) {
  return (
    <div className="flex flex-wrap items-center gap-4 px-7 pt-3 text-[12.5px] text-muted">
      <span>{scale.title}</span>
      {scale.colors.map((color, i) => (
        <span key={color} className="flex items-center gap-2">
          <i className="block h-2.5 w-[30px]" style={{ background: `var(${color})` }} />
          {scale.labels[i]}
        </span>
      ))}
      <span className="flex items-center gap-2">
        <i className="block h-2.5 w-[30px] bg-map-empty" />
        no members
      </span>
      <span className="inline-flex items-center gap-1.5">
        <i className="block size-2.5 rounded-full border-2 border-card bg-branch-dot ring-1 ring-branch-dot" />
        Branch
      </span>
    </div>
  );
}
