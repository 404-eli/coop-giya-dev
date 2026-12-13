"use client";

// Client component: it holds what the map shows and loads the boundary files.

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";

import {
  areaName,
  childAreas,
  countFor,
  COUNTRY,
  scaleFor,
  type Geo,
  type MapMode,
  type Selection,
} from "@/lib/mapView";
import type { AreaStat, BarangayStat, Branch } from "@/lib/types";

import EmptyState from "../ui/EmptyState";
import ErrorState from "../ui/ErrorState";
import ListCard from "../ui/ListCard";
import Skeleton from "../ui/Skeleton";
import Toggle from "../ui/Toggle";
import MapControls from "./MapControls";
import MapLegend from "./MapLegend";
import MapSummary, { type SummaryItem } from "./MapSummary";

const PhilippinesMap = dynamic(() => import("./PhilippinesMap"), {
  ssr: false,
  loading: () => <Skeleton className="h-full w-full" />,
});

type HomeMapProps = {
  stats: AreaStat[];
  branches: Branch[];
  barangays: BarangayStat[];
};

async function loadAreas(file: string) {
  const response = await fetch(`/geo/${file}.json`);
  if (!response.ok) throw new Error(`Could not load ${file}`);
  return (await response.json()).features;
}

export default function HomeMap({ stats, branches, barangays }: HomeMapProps) {
  const [geo, setGeo] = useState<Geo | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [mode, setMode] = useState<MapMode>("fragile");
  // null until the user picks something: the map then opens on the branch city.
  const [chosen, setAt] = useState<Selection | null>(null);
  const home = useMemo(() => {
    const codes = [...new Set(branches.map((b) => b.cityPsgc))];
    const city = codes.length === 1 ? geo?.cities.find((a) => a.properties.c === codes[0]) : undefined;
    return city ? { r: city.properties.r!, p: city.properties.p!, c: codes[0] } : COUNTRY;
  }, [geo, branches]);
  const at = chosen ?? home;

  useEffect(() => {
    let stale = false;
    Promise.all([loadAreas("regions"), loadAreas("provinces"), loadAreas("cities")]).then(
      ([regions, provinces, cities]) => {
        if (!stale) setGeo({ regions, provinces, cities });
      },
      () => {
        if (!stale) setFailed(true);
      },
    );
    return () => {
      stale = true;
    };
  }, [attempt]);

  // Kept steady between renders, so the map only re-zooms when the pick changes.
  const areas = useMemo(() => (geo ? childAreas(geo, at) : []), [geo, at]);
  const context = useMemo(() => {
    if (!geo || !at.r) return [];
    if (!at.p) return geo.regions.filter((a) => a.properties.c !== at.r);
    return geo.provinces.filter((a) => a.properties.r === at.r && a.properties.c !== at.p);
  }, [geo, at]);
  const inCity = useMemo(() => barangays.filter((b) => b.cityPsgc === at.c), [barangays, at.c]);

  /** A click on an area goes one level down. */
  function pick(code: number) {
    const city = geo?.cities.find((a) => a.properties.c === code);
    if (city) setAt({ r: city.properties.r!, p: city.properties.p!, c: code });
    else if (!at.r) setAt({ r: code, p: 0, c: 0 });
    else setAt({ r: at.r, p: code, c: 0 });
  }

  /** One branch city: go straight to it. Otherwise the region around them. */
  function showBranches() {
    const codes = [...new Set(branches.map((b) => b.cityPsgc))];
    if (codes.length === 1) return pick(codes[0]);
    const region = geo?.cities.find((a) => codes.includes(a.properties.c))?.properties.r;
    setAt({ r: region ?? 0, p: 0, c: 0 });
  }

  const shownCounts = areas.map((a) => countFor(stats, a.properties.c));
  const scale = scaleFor(mode, inCity.length ? inCity : shownCounts);
  const barangayScale = scaleFor(mode, inCity);

  const name = !geo
    ? ""
    : at.c
      ? areaName(geo.cities, at.c)
      : at.p
        ? areaName(geo.provinces, at.p)
        : at.r
          ? areaName(geo.regions, at.r)
          : "Philippines";
  const picked = at.c || at.p || at.r;
  // The whole country is the sum of its regions.
  const total = picked
    ? countFor(stats, picked)
    : stats
        .filter((s) => s.level === "region")
        .reduce((sum, s) => ({ members: sum.members + s.members, fragile: sum.fragile + s.fragile }), {
          members: 0,
          fragile: 0,
        });
  const items: SummaryItem[] = at.c
    ? inCity.map((b) => ({ name: b.barangay, members: b.members, fragile: b.fragile }))
    : areas.map((a) => ({ name: a.properties.n, code: a.properties.c, ...countFor(stats, a.properties.c) }));
  const childWord = at.c
    ? inCity.length
      ? "barangay"
      : ""
    : at.p
      ? "city or municipality"
      : at.r
        ? "province"
        : "region";

  return (
    <ListCard
      title="Tagum Coop members by area"
      subtitle="Pick a region, province, or city, or click the map to zoom in. All branches combined."
      action={
        <Toggle
          label="Map shows"
          value={mode}
          onChange={(value) => setMode(value as MapMode)}
          options={[
            { value: "fragile", label: "Fragile members" },
            { value: "members", label: "Member count" },
          ]}
        />
      }
    >
      {stats.length === 0 ? (
        <EmptyState message="No member areas to show yet" />
      ) : failed ? (
        <ErrorState
          onRetry={() => {
            setFailed(false);
            setAttempt((n) => n + 1);
          }}
        />
      ) : !geo ? (
        <div role="status" aria-label="Loading the map" className="p-7">
          <Skeleton className="h-[520px] rounded-map" />
        </div>
      ) : (
        <>
          <MapControls geo={geo} at={at} onChange={setAt} onBranches={showBranches} />
          <div className="grid grid-cols-[minmax(0,1fr)_280px] gap-6 px-7 pt-3 max-[1100px]:grid-cols-1">
            <div
              role="region"
              aria-label="Map of the Philippines"
              className="isolate h-[520px] overflow-hidden rounded-map border border-border max-[560px]:h-[360px]"
            >
              <PhilippinesMap
                areas={areas}
                context={context}
                allCities={geo.cities}
                at={at}
                stats={stats}
                branches={branches}
                barangays={inCity}
                scale={scale}
                barangayScale={barangayScale}
                onPick={pick}
              />
            </div>
            <MapSummary
              name={name}
              total={total}
              mode={mode}
              childWord={childWord}
              items={items}
              onPick={pick}
            />
          </div>
          <MapLegend mode={mode} scale={scale} showBranch={inCity.length === 0} />
        </>
      )}
    </ListCard>
  );
}
