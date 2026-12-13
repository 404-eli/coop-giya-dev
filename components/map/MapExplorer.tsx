"use client";

// The map card. This is the one place the map's state lives: the view (shading,
// region, province, city) and the loaded boundaries. The controls, the map, the
// summary, and the legend all read from here and send changes back through
// `dispatch`, so a change in any one of them shows up in all four.

import dynamic from "next/dynamic";
import { useEffect, useMemo, useReducer, useState } from "react";

import { loadGeo, type Geo } from "@/lib/geo";
import {
  branchMarkers,
  describeMap,
  indexFigures,
  INITIAL_VIEW,
  mapReducer,
  type AreaLevel,
  type MapMode,
} from "@/lib/map";
import type { AreaStat, Branch } from "@/lib/types";

import ErrorState from "../ui/ErrorState";
import ListCard from "../ui/ListCard";
import Skeleton from "../ui/Skeleton";
import Toggle from "../ui/Toggle";
import MapControls from "./MapControls";
import MapLegend from "./MapLegend";
import MapSummary from "./MapSummary";

// Leaflet needs the browser, so the map never renders on the server.
const PhilippinesMap = dynamic(() => import("./PhilippinesMap"), {
  ssr: false,
  loading: () => <MapPlaceholder />,
});

function MapPlaceholder() {
  return <Skeleton className="h-[520px] w-full max-[560px]:h-[380px]" />;
}

type MapExplorerProps = {
  areaStats: AreaStat[];
  branches: Branch[];
};

type GeoState = { status: "loading" } | { status: "ready"; geo: Geo } | { status: "error" };

const MODE_OPTIONS = [
  { value: "fragile", label: "Fragile members" },
  { value: "members", label: "Member count" },
];

export default function MapExplorer({ areaStats, branches }: MapExplorerProps) {
  const [view, dispatch] = useReducer(mapReducer, INITIAL_VIEW);
  const [geoState, setGeoState] = useState<GeoState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    loadGeo().then(
      (geo) => {
        if (!cancelled) setGeoState({ status: "ready", geo });
      },
      (error: unknown) => {
        console.error(error);
        if (!cancelled) setGeoState({ status: "error" });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const figures = useMemo(() => indexFigures(areaStats), [areaStats]);
  const geo = geoState.status === "ready" ? geoState.geo : null;
  const info = useMemo(() => (geo ? describeMap(geo, figures, view) : null), [geo, figures, view]);
  const markers = useMemo(() => (geo ? branchMarkers(geo, branches) : []), [geo, branches]);

  const select = (level: AreaLevel, code: number) => dispatch({ type: "select", level, code });

  return (
    <>
      <ListCard
        title="Tagum Coop members by area"
        subtitle="Pick a region, province, or city, or click the map to zoom in. All branches combined."
        action={
          <Toggle
            label="Map shows"
            options={MODE_OPTIONS}
            value={view.mode}
            onChange={(value) => dispatch({ type: "mode", mode: value as MapMode })}
          />
        }
      >
        <div className="pb-5">
          {geoState.status === "error" ? (
            <ErrorState
              onRetry={() => {
                setGeoState({ status: "loading" });
                setAttempt((n) => n + 1);
              }}
            />
          ) : geo && info ? (
            <>
              <MapControls geo={geo} view={view} dispatch={dispatch} />
              <div className="mx-7 grid grid-cols-[minmax(0,1fr)_300px] overflow-hidden rounded-map border border-rule max-[1200px]:grid-cols-1">
                <PhilippinesMap info={info} view={view} branches={markers} onSelect={select} />
                <MapSummary info={info} mode={view.mode} onSelect={select} cityChosen={view.city !== 0} />
              </div>
              <MapLegend scale={info.scale} />
            </>
          ) : (
            <div role="status" aria-label="Loading the map" className="px-7 pt-[18px]">
              <Skeleton className="mb-4 h-[70px] w-full" />
              <Skeleton className="h-[520px] w-full max-[560px]:h-[380px]" />
            </div>
          )}
        </div>
      </ListCard>

      <p className="mt-[18px] mb-0 text-[12px] text-muted">
        Boundaries: NAMRIA and PSA, through OCHA COD-AB (CC BY-IGO), PSGC 3Q 2026.
      </p>
    </>
  );
}
