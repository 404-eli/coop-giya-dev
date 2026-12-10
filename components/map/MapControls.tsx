"use client";

// The dropdowns, the two jump buttons, and the clickable trail of area names.
// It holds no state of its own. It reads the view and sends changes up.

import type { ActionDispatch } from "react";
import { useMemo } from "react";

import type { AreaFeature, Geo } from "@/lib/geo";
import type { MapAction, MapView } from "@/lib/map";

import Button from "../ui/Button";

type MapControlsProps = {
  geo: Geo;
  view: MapView;
  dispatch: ActionDispatch<[MapAction]>;
};

const LABEL =
  "grid gap-1.5 font-mono text-[10.5px] leading-[normal] tracking-[0.14em] text-muted uppercase";
const SELECT =
  "min-h-11 w-full rounded-[8px] border border-border bg-card px-3 py-2.5 font-body text-[14px] tracking-normal text-ink normal-case disabled:bg-bg disabled:text-faint";
// The trail's buttons are 44 px tall for touch. The negative margin keeps the line the
// prototype's height, so the extra size is only in the part you can press.
const CRUMB =
  "-my-3 inline-flex min-h-11 items-center border-0 bg-transparent p-0 text-violet-ink underline";

const byName = (a: AreaFeature, b: AreaFeature) => a.properties.n.localeCompare(b.properties.n);

export default function MapControls({ geo, view, dispatch }: MapControlsProps) {
  const regions = useMemo(() => [...geo.regions].sort(byName), [geo]);
  const provinces = useMemo(
    () => geo.provinces.filter((f) => f.properties.r === view.region).sort(byName),
    [geo, view.region],
  );
  const cities = useMemo(
    () => geo.cities.filter((f) => f.properties.p === view.province).sort(byName),
    [geo, view.province],
  );

  const nameOf = (list: AreaFeature[], code: number) =>
    list.find((f) => f.properties.c === code)?.properties.n ?? "";

  return (
    <>
      <div className="grid grid-cols-[repeat(3,minmax(0,1fr))_auto] items-end gap-3.5 px-7 pt-[18px] pb-1.5 max-[900px]:grid-cols-2 max-[560px]:grid-cols-1">
        <label className={LABEL}>
          Region
          <select
            className={SELECT}
            value={view.region}
            onChange={(e) => dispatch({ type: "select", level: "region", code: Number(e.target.value) })}
          >
            <option value={0}>All regions</option>
            {regions.map((f) => (
              <option key={f.properties.c} value={f.properties.c}>
                {f.properties.n}
              </option>
            ))}
          </select>
        </label>

        <label className={LABEL}>
          Province
          <select
            className={SELECT}
            value={view.province}
            disabled={!view.region}
            onChange={(e) => dispatch({ type: "select", level: "province", code: Number(e.target.value) })}
          >
            <option value={0}>{view.region ? "All provinces" : "Pick a region first"}</option>
            {provinces.map((f) => (
              <option key={f.properties.c} value={f.properties.c}>
                {f.properties.n}
              </option>
            ))}
          </select>
        </label>

        <label className={LABEL}>
          City or municipality
          <select
            className={SELECT}
            value={view.city}
            disabled={!view.province}
            onChange={(e) => dispatch({ type: "select", level: "city", code: Number(e.target.value) })}
          >
            <option value={0}>
              {view.province ? "All cities and municipalities" : "Pick a province first"}
            </option>
            {cities.map((f) => (
              <option key={f.properties.c} value={f.properties.c}>
                {f.properties.n}
              </option>
            ))}
          </select>
        </label>

        <div className="flex flex-wrap gap-3">
          <Button onClick={() => dispatch({ type: "jump", to: "country" })}>Whole country</Button>
          <Button variant="soft" onClick={() => dispatch({ type: "jump", to: "branches" })}>
            Our branches
          </Button>
        </div>
      </div>

      <nav aria-label="Map area" className="px-7 pt-1.5 pb-2.5 text-[13.5px] text-muted">
        <button type="button" className={CRUMB} onClick={() => dispatch({ type: "trail", depth: 0 })}>
          Philippines
        </button>
        {view.region ? (
          <>
            {" › "}
            <button type="button" className={CRUMB} onClick={() => dispatch({ type: "trail", depth: 1 })}>
              {nameOf(geo.regions, view.region)}
            </button>
          </>
        ) : null}
        {view.province ? (
          <>
            {" › "}
            <button type="button" className={CRUMB} onClick={() => dispatch({ type: "trail", depth: 2 })}>
              {nameOf(geo.provinces, view.province)}
            </button>
          </>
        ) : null}
        {view.city ? (
          <>
            {" › "}
            <span aria-current="location">{nameOf(geo.cities, view.city)}</span>
          </>
        ) : null}
      </nav>
    </>
  );
}
