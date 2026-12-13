// Area boundaries for the Home map. These are static map files in public/geo/, not
// business data, so they load straight from there in the browser. They give each area
// its name and where it sits (region, province, city) as well as its outline.
// Member numbers never come from here. Those come from getAreaStats.

import type { Feature, Geometry } from "geojson";

/** c is the PSGC code and n the name. Provinces carry r (region). Cities carry r and p (province). */
export type AreaProps = { c: number; n: string; r?: number; p?: number; t?: string };
export type AreaFeature = Feature<Geometry, AreaProps>;
export type Geo = { regions: AreaFeature[]; provinces: AreaFeature[]; cities: AreaFeature[] };

/** [[south, west], [north, east]], the order Leaflet's fitBounds takes. */
export type Bounds = [[number, number], [number, number]];

const FILES = {
  regions: "/geo/regions.json",
  provinces: "/geo/provinces.json",
  cities: "/geo/cities.json",
} as const;

async function loadFeatures(url: string): Promise<AreaFeature[]> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  const json: unknown = await response.json();
  const features = (json as { type?: unknown; features?: unknown } | null)?.features;
  if ((json as { type?: unknown } | null)?.type !== "FeatureCollection" || !Array.isArray(features)) {
    throw new Error(`${url} is not a FeatureCollection`);
  }
  return features as AreaFeature[];
}

let pending: Promise<Geo> | null = null;

/** Loads the three boundary files once. A failed load can be tried again. */
export function loadGeo(): Promise<Geo> {
  if (!pending) {
    pending = Promise.all([
      loadFeatures(FILES.regions),
      loadFeatures(FILES.provinces),
      loadFeatures(FILES.cities),
    ])
      .then(([regions, provinces, cities]) => ({ regions, provinces, cities }))
      .catch((error: unknown) => {
        pending = null;
        throw error;
      });
  }
  return pending;
}

/** The smallest box that holds every given area, or null when there are none. */
export function boundsOf(features: AreaFeature[]): Bounds | null {
  let south = Infinity;
  let west = Infinity;
  let north = -Infinity;
  let east = -Infinity;

  const visit = (coords: unknown): void => {
    if (!Array.isArray(coords)) return;
    if (typeof coords[0] === "number" && typeof coords[1] === "number") {
      const [lng, lat] = coords as number[];
      if (lat < south) south = lat;
      if (lat > north) north = lat;
      if (lng < west) west = lng;
      if (lng > east) east = lng;
      return;
    }
    coords.forEach(visit);
  };

  for (const feature of features) {
    if ("coordinates" in feature.geometry) visit(feature.geometry.coordinates);
  }
  if (south === Infinity) return null;
  return [
    [south, west],
    [north, east],
  ];
}

/** The middle of an area's box, as [latitude, longitude]. Where a branch marker sits. */
export function centerOf(feature: AreaFeature): [number, number] | null {
  const box = boundsOf([feature]);
  if (!box) return null;
  return [(box[0][0] + box[1][0]) / 2, (box[0][1] + box[1][1]) / 2];
}
