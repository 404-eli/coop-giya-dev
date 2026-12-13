// What the Home map is showing, and how counts turn into map colors. It only
// reads the counts the data gives. Same scales as reference/app.js.

import type { AreaStat } from "./types";

export type MapMode = "fragile" | "members";

/** PSGC codes of the picked region, province, and city. 0 means not picked. */
export type Selection = { r: number; p: number; c: number };

export const COUNTRY: Selection = { r: 0, p: 0, c: 0 };

export type GeoProps = { c: number; n: string; r?: number; p?: number };
export type GeoArea = {
  type: "Feature";
  properties: GeoProps;
  geometry: { type: "Polygon" | "MultiPolygon"; coordinates: unknown };
};
export type Geo = { regions: GeoArea[]; provinces: GeoArea[]; cities: GeoArea[] };

export type Count = { members: number; fragile: number };

export function countFor(stats: AreaStat[], code: number): Count {
  return stats.find((s) => s.psgc === code) ?? { members: 0, fragile: 0 };
}

export function share(count: Count): number {
  return count.members ? (count.fragile / count.members) * 100 : 0;
}

/** The areas one level below the selection, which are the ones to draw and list. */
export function childAreas(geo: Geo, at: Selection): GeoArea[] {
  if (!at.r) return geo.regions;
  if (!at.p) return geo.provinces.filter((a) => a.properties.r === at.r);
  return geo.cities.filter((a) => a.properties.p === at.p);
}

export function areaName(areas: GeoArea[], code: number): string {
  return areas.find((a) => a.properties.c === code)?.properties.n ?? "";
}

export type Scale = {
  color: (count: Count) => string; // a CSS variable name
  steps: { color: string; label: string }[];
};

const FRAGILE_CUTS = [10, 13, 16, 19]; // percent
const FRAGILE_LABELS = ["under 10%", "10 to 13%", "13 to 16%", "16 to 19%", "over 19%"];
const fmt = (n: number) => n.toLocaleString("en-PH");

export function scaleFor(mode: MapMode, shown: Count[]): Scale {
  if (mode === "fragile") {
    const colors = FRAGILE_LABELS.map((_, i) => `--color-map-fragile-${i + 1}`);
    return {
      color: (count) => colors[FRAGILE_CUTS.filter((cut) => share(count) >= cut).length],
      steps: FRAGILE_LABELS.map((label, i) => ({ color: colors[i], label })),
    };
  }
  // Member count: cuts at fifths of what is on screen. With few areas some cuts
  // repeat, so only the distinct ones are kept.
  const values = shown.map((s) => s.members).filter((v) => v > 0).sort((a, b) => a - b);
  const at = (t: number) => values[Math.min(values.length - 1, Math.floor(t * values.length))];
  const cuts = values.length ? [...new Set([0.2, 0.4, 0.6, 0.8].map(at))].filter((c) => c > values[0]) : [];
  const colors = [1, 2, 3, 4, 5].slice(-(cuts.length + 1)).map((i) => `--color-map-count-${i}`);
  const label = (i: number) => {
    if (cuts.length === 0) return values.length ? fmt(values[0]) : "members";
    if (i === 0) return `under ${fmt(cuts[0])}`;
    if (i === cuts.length) return `${fmt(cuts[i - 1])} or more`;
    return `${fmt(cuts[i - 1])} to under ${fmt(cuts[i])}`;
  };
  return {
    color: (count) => colors[cuts.filter((cut) => count.members >= cut).length],
    steps: colors.map((color, i) => ({ color, label: label(i) })),
  };
}
