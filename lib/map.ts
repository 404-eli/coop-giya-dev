// Everything the Home map decides, with no React and no Leaflet in it, so it can be
// tested on its own: which areas show, how they are shaded, the legend steps, the
// summary, and how each click or dropdown change moves the view.
//
// Member and fragile numbers come from getAreaStats and are only displayed here.
// The scales below only choose a color step for a number that was already given.

import { formatNumber } from "./format";
import { boundsOf, centerOf, type AreaFeature, type Bounds, type Geo } from "./geo";
import type { AreaStat, Branch } from "./types";

export type AreaLevel = AreaStat["level"];

/** "Our branches" jumps to this region: Region XI (Davao Region). */
export const BRANCH_REGION_PSGC = 1100000000;

/** Fragile-share steps, in percent. They stay fixed so one color always means the same share. */
export const FRAGILE_CUTS = [10, 13, 16, 19];

/** How many areas the summary lists. */
export const TOP_AREA_COUNT = 8;

/* ---------- View state ---------- */

export type MapMode = "fragile" | "members";

/** 0 means "not chosen". The view is whole-country, region, province, or city by how many are set. */
export type MapView = { mode: MapMode; region: number; province: number; city: number };

export const INITIAL_VIEW: MapView = { mode: "fragile", region: 0, province: 0, city: 0 };

export type MapAction =
  | { type: "mode"; mode: MapMode }
  /** A dropdown change, a click on the map, or a click in the summary list. Code 0 clears that level. */
  | { type: "select"; level: AreaLevel; code: number }
  | { type: "jump"; to: "country" | "branches" }
  /** A click on the trail: 0 is the Philippines, 1 the region, 2 the province. */
  | { type: "trail"; depth: 0 | 1 | 2 };

export function mapReducer(view: MapView, action: MapAction): MapView {
  switch (action.type) {
    case "mode":
      return { ...view, mode: action.mode };
    case "select":
      if (action.level === "region") return { ...view, region: action.code, province: 0, city: 0 };
      if (action.level === "province") return { ...view, province: action.code, city: 0 };
      return { ...view, city: action.code };
    case "jump":
      return {
        ...view,
        region: action.to === "branches" ? BRANCH_REGION_PSGC : 0,
        province: 0,
        city: 0,
      };
    case "trail":
      if (action.depth === 0) return { ...view, region: 0, province: 0, city: 0 };
      if (action.depth === 1) return { ...view, province: 0, city: 0 };
      return { ...view, city: 0 };
  }
}

/** The level of the areas drawn: regions on the whole country, provinces in a region, cities in a province. */
export function shownLevel(view: MapView): AreaLevel {
  if (!view.region) return "region";
  if (!view.province) return "province";
  return "city";
}

/* ---------- Figures ---------- */

export type AreaFigure = { members: number; fragile: number };
export type FigureIndex = Map<string, AreaFigure>;

const keyOf = (level: AreaLevel, code: number) => `${level}:${code}`;

export function indexFigures(rows: AreaStat[]): FigureIndex {
  return new Map(rows.map((row) => [keyOf(row.level, row.psgc), { members: row.members, fragile: row.fragile }]));
}

/** Null means the data has no row for this area, which is different from a row with zero members. */
export function figureOf(index: FigureIndex, level: AreaLevel, code: number): AreaFigure | null {
  return index.get(keyOf(level, code)) ?? null;
}

/** The fragile share of an area's members, in percent. */
export function fragileShare(figure: AreaFigure): number {
  return figure.members > 0 ? (figure.fragile / figure.members) * 100 : 0;
}

/* ---------- Scales ---------- */

export type MapScale = {
  /** What the legend calls the shading. */
  title: string;
  /** Five CSS color variable names, light to dark. */
  colors: string[];
  /** Four cut points. A value under the first is step 0. A value at or over the last is step 4. */
  cuts: number[];
  labels: string[];
  value: (figure: AreaFigure) => number;
};

const FRAGILE_COLORS = [1, 2, 3, 4, 5].map((n) => `--color-map-fragile-${n}`);
const MEMBER_COLORS = [1, 2, 3, 4, 5].map((n) => `--color-map-count-${n}`);

/** Which of the five steps a value falls in. */
export function stepFor(scale: MapScale, value: number): number {
  let step = 0;
  while (step < 4 && value >= scale.cuts[step]) step++;
  return step;
}

function buildScale(mode: MapMode, figures: AreaFigure[]): MapScale {
  if (mode === "fragile") {
    const [a, b, c, d] = FRAGILE_CUTS;
    return {
      title: "Share of members who are fragile",
      colors: FRAGILE_COLORS,
      cuts: FRAGILE_CUTS,
      labels: [`under ${a}%`, `${a} to ${b}%`, `${b} to ${c}%`, `${c} to ${d}%`, `over ${d}%`],
      value: fragileShare,
    };
  }
  // Member count: quintiles of the areas on screen, so the shading always spreads across the view.
  const counts = figures
    .map((f) => f.members)
    .filter((n) => n > 0)
    .sort((x, y) => x - y);
  const at = (t: number) => (counts.length ? counts[Math.min(counts.length - 1, Math.floor(t * counts.length))] : 0);
  const cuts = [at(0.2), at(0.4), at(0.6), at(0.8)];
  return {
    title: "Tagum Coop members",
    colors: MEMBER_COLORS,
    cuts,
    labels: [
      `under ${formatNumber(cuts[0])}`,
      `${formatNumber(cuts[0])} to ${formatNumber(cuts[1])}`,
      `${formatNumber(cuts[1])} to ${formatNumber(cuts[2])}`,
      `${formatNumber(cuts[2])} to ${formatNumber(cuts[3])}`,
      `${formatNumber(cuts[3])} or more`,
    ],
    value: (figure) => figure.members,
  };
}

/* ---------- What the map shows right now ---------- */

export type ShownArea = {
  feature: AreaFeature;
  /** Null when the data has no row for this area. */
  figure: AreaFigure | null;
  /** The color step 0 to 4, or null for an area with no members or no row. */
  step: number | null;
};

export type RankedArea = { code: number; name: string; figure: AreaFigure };

export type MapDescription = {
  level: AreaLevel;
  shown: ShownArea[];
  /** Areas outside the current view, drawn faint for context. */
  context: AreaFeature[];
  scale: MapScale;
  areaName: string;
  /** Null when the data has no row for the chosen area. */
  total: AreaFigure | null;
  /** The shown areas with members, highest first by the current view. Empty when a city is chosen. */
  ranked: RankedArea[];
  childWord: string;
  /** False when none of the shown areas has a row in the data. */
  hasFigures: boolean;
  /** What to zoom to: the chosen city, or everything shown. */
  bounds: Bounds | null;
};

const CHILD_WORD: Record<AreaLevel, string> = {
  region: "region",
  province: "province",
  city: "city or municipality",
};

const nameIn = (list: AreaFeature[], code: number) => list.find((f) => f.properties.c === code)?.properties.n ?? "";

export function describeMap(geo: Geo, index: FigureIndex, view: MapView): MapDescription {
  const level = shownLevel(view);

  let features: AreaFeature[];
  let context: AreaFeature[];
  if (level === "region") {
    features = geo.regions;
    context = [];
  } else if (level === "province") {
    features = geo.provinces.filter((f) => f.properties.r === view.region);
    context = geo.regions.filter((f) => f.properties.c !== view.region);
  } else {
    features = geo.cities.filter((f) => f.properties.p === view.province);
    context = geo.provinces.filter((f) => f.properties.r === view.region && f.properties.c !== view.province);
  }

  const figures = features.map((f) => figureOf(index, level, f.properties.c));
  const scale = buildScale(
    view.mode,
    figures.filter((f): f is AreaFigure => f !== null),
  );
  const shown: ShownArea[] = features.map((feature, i) => {
    const figure = figures[i];
    return { feature, figure, step: figure && figure.members > 0 ? stepFor(scale, scale.value(figure)) : null };
  });

  let areaName = "Philippines";
  let total: AreaFigure | null;
  if (view.city) {
    areaName = nameIn(geo.cities, view.city);
    total = figureOf(index, "city", view.city);
  } else if (view.province) {
    areaName = nameIn(geo.provinces, view.province);
    total = figureOf(index, "province", view.province);
  } else if (view.region) {
    areaName = nameIn(geo.regions, view.region);
    total = figureOf(index, "region", view.region);
  } else {
    total = geo.regions.reduce<AreaFigure>(
      (sum, f) => {
        const figure = figureOf(index, "region", f.properties.c);
        return figure ? { members: sum.members + figure.members, fragile: sum.fragile + figure.fragile } : sum;
      },
      { members: 0, fragile: 0 },
    );
  }

  const ranked: RankedArea[] = view.city
    ? []
    : shown
        .filter((a): a is ShownArea & { figure: AreaFigure } => a.figure !== null && a.figure.members > 0)
        .sort((a, b) =>
          view.mode === "fragile"
            ? fragileShare(b.figure) - fragileShare(a.figure)
            : b.figure.members - a.figure.members,
        )
        .slice(0, TOP_AREA_COUNT)
        .map((a) => ({ code: a.feature.properties.c, name: a.feature.properties.n, figure: a.figure }));

  const focus = view.city ? features.filter((f) => f.properties.c === view.city) : features;

  return {
    level,
    shown,
    context,
    scale,
    areaName,
    total,
    ranked,
    childWord: CHILD_WORD[level],
    hasFigures: figures.some((f) => f !== null),
    bounds: boundsOf(focus),
  };
}

/* ---------- Branch markers ---------- */

export type BranchMarker = { key: string; label: string; position: [number, number] };

/** One marker per branch, in the middle of its city. A branch whose city is not in the boundary files is left out. */
export function branchMarkers(geo: Geo, branches: Branch[]): BranchMarker[] {
  const markers: BranchMarker[] = [];
  for (const branch of branches) {
    const city = geo.cities.find((f) => f.properties.c === branch.cityPsgc);
    const position = city ? centerOf(city) : null;
    if (city && position) {
      markers.push({ key: String(branch.cityPsgc), label: `${branch.name}, ${city.properties.n}`, position });
    }
  }
  return markers;
}
