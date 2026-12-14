// The region, province, and city dropdowns, the two jump buttons, and the trail.

import { areaName, type Geo, type GeoArea, type Selection } from "@/lib/mapView";

import Button from "../ui/Button";

type MapControlsProps = {
  geo: Geo;
  at: Selection;
  onChange: (at: Selection) => void;
  onBranches: () => void;
};

type PickProps = {
  label: string;
  blank: string;
  areas: GeoArea[];
  value: number;
  disabled?: boolean;
  onPick: (code: number) => void;
};

function Pick({ label, blank, areas, value, disabled, onPick }: PickProps) {
  const sorted = [...areas].sort((a, b) => a.properties.n.localeCompare(b.properties.n));
  return (
    <label className="flex min-w-0 flex-col gap-1 text-[12.5px] text-muted">
      {label}
      <select
        className="min-h-11 max-w-[260px] rounded-control border border-border bg-bg px-3 text-[14px] text-ink transition duration-150 enabled:cursor-pointer enabled:hover:border-violet-ink disabled:opacity-60"
        value={value}
        disabled={disabled}
        onChange={(e) => onPick(Number(e.target.value))}
      >
        <option value={0}>{blank}</option>
        {sorted.map((area) => (
          <option key={area.properties.c} value={area.properties.c}>
            {area.properties.n}
          </option>
        ))}
      </select>
    </label>
  );
}

export default function MapControls({ geo, at, onChange, onBranches }: MapControlsProps) {
  const trail = [
    { label: "Philippines", to: { r: 0, p: 0, c: 0 } },
    ...(at.r ? [{ label: areaName(geo.regions, at.r), to: { r: at.r, p: 0, c: 0 } }] : []),
    ...(at.p ? [{ label: areaName(geo.provinces, at.p), to: { r: at.r, p: at.p, c: 0 } }] : []),
    ...(at.c ? [{ label: areaName(geo.cities, at.c), to: at }] : []),
  ];

  return (
    <div className="px-7 pt-4">
      <div className="flex flex-wrap items-end gap-3">
        <Pick
          label="Region"
          blank="All regions"
          areas={geo.regions}
          value={at.r}
          onPick={(r) => onChange({ r, p: 0, c: 0 })}
        />
        <Pick
          label="Province"
          blank={at.r ? "All provinces" : "Pick a region first"}
          areas={geo.provinces.filter((a) => a.properties.r === at.r)}
          value={at.p}
          disabled={!at.r}
          onPick={(p) => onChange({ r: at.r, p, c: 0 })}
        />
        <Pick
          label="City or municipality"
          blank={at.p ? "All cities and municipalities" : "Pick a province first"}
          areas={geo.cities.filter((a) => a.properties.p === at.p)}
          value={at.c}
          disabled={!at.p}
          onPick={(c) => onChange({ r: at.r, p: at.p, c })}
        />
        <div className="flex gap-2">
          <Button onClick={() => onChange({ r: 0, p: 0, c: 0 })}>Whole country</Button>
          <Button variant="soft" onClick={onBranches}>
            Our branches
          </Button>
        </div>
      </div>

      <nav aria-label="Areas picked" className="mt-3 flex flex-wrap items-center gap-2 text-[13.5px] text-muted">
        {trail.map((step, i) => (
          <span key={step.label} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden="true">›</span>}
            {i === trail.length - 1 ? (
              <span className="text-ink">{step.label}</span>
            ) : (
              <button type="button" className="text-violet-ink underline" onClick={() => onChange(step.to)}>
                {step.label}
              </button>
            )}
          </span>
        ))}
      </nav>
    </div>
  );
}
