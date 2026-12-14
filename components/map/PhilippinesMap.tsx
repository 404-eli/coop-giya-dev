"use client";

// The Leaflet map. Load it with dynamic(..., { ssr: false }): Leaflet needs the
// browser. No map tiles are fetched, so it works without a connection. At
// barangay level it draws saved roads, when public/geo/roads.json is there.

import { useEffect, useState, useSyncExternalStore } from "react";
import L from "leaflet";
import { CircleMarker, GeoJSON, MapContainer, Tooltip, useMap } from "react-leaflet";

import "leaflet/dist/leaflet.css";

import { countFor, share, type Count, type GeoArea, type Scale, type Selection } from "@/lib/mapView";
import type { AreaStat, BarangayStat, Branch } from "@/lib/types";

import RoadLayer, { type Roads } from "./RoadLayer";

type PhilippinesMapProps = {
  areas: GeoArea[]; // the areas to draw
  context: GeoArea[]; // their neighbours, faint
  allCities: GeoArea[];
  at: Selection;
  stats: AreaStat[];
  branches: Branch[];
  barangays: BarangayStat[]; // only those of the picked city
  scale: Scale;
  barangayScale: Scale;
  onPick: (code: number) => void;
};

// Leaflet takes colors as strings, so read the design tokens from the page.
function token(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

const summary = (count: Count) =>
  `${count.members.toLocaleString("en-PH")} members · ${count.fragile} fragile (${share(count).toFixed(0)}%)`;

const collection = (features: GeoArea[]) =>
  ({ type: "FeatureCollection", features }) as unknown as GeoJSON.FeatureCollection;

/** The side of a point facing away from its closest neighbour, so labels do not collide. */
function awayFromNearest(point: BarangayStat, all: BarangayStat[]) {
  const gap = (other: BarangayStat) =>
    Math.hypot(point.longitude - other.longitude, point.latitude - other.latitude);
  const [nearest] = all.filter((other) => other !== point).sort((a, b) => gap(a) - gap(b));
  if (!nearest) return "bottom";
  const east = point.longitude - nearest.longitude;
  const north = point.latitude - nearest.latitude;
  if (Math.abs(east) > Math.abs(north)) return east > 0 ? "right" : "left";
  return north > 0 ? "top" : "bottom";
}

/** Zooms to what is picked whenever it changes. */
function Fit({ areas, at, barangays }: Pick<PhilippinesMapProps, "areas" | "at" | "barangays">) {
  const map = useMap();
  useEffect(() => {
    map.invalidateSize();
    if (barangays.length) {
      const points = L.latLngBounds(barangays.map((b) => [b.latitude, b.longitude]));
      // Extra room at the sides for the labels.
      // Room for the labels. The westmost ones point left, so that side gets more.
      const width = map.getSize().x;
      map.fitBounds(points, {
        paddingTopLeft: [Math.max(Math.round(width * 0.24), 96), 40],
        paddingBottomRight: [Math.round(width * 0.14), 40],
      });
      return;
    }
    const picked = at.c ? areas.filter((a) => a.properties.c === at.c) : areas;
    if (picked.length) {
      map.fitBounds(L.geoJSON(collection(picked)).getBounds(), { padding: [16, 16], maxZoom: at.c ? 11 : 10 });
    }
  }, [map, areas, at, barangays]);
  return null;
}

let mounts = 0;

/**
 * A new number each time the page re-runs its effects (Strict Mode, Fast Refresh, or
 * coming back to a cached page), and null in between. react-leaflet removes its map in
 * a cleanup but never builds another on the same container, so a new number lets the
 * map start again on a fresh container instead of "Map container is being reused".
 */
function useMapInstance() {
  const [store] = useState(() => {
    let current: number | null = null;
    return {
      subscribe(notify: () => void) {
        current = ++mounts;
        notify();
        return () => {
          current = null;
          notify();
        };
      },
      get: () => current,
    };
  });
  return useSyncExternalStore(store.subscribe, store.get, () => null);
}

export default function PhilippinesMap(props: PhilippinesMapProps) {
  const { areas, context, allCities, at, stats, branches, barangays, scale, barangayScale, onPick } = props;
  const instance = useMapInstance();
  const level = `${at.r}-${at.p}-${at.c}`;
  // Layers do not restyle themselves, so a new key redraws them.
  const key = `${level}-${scale.steps.map((s) => s.color + s.label).join()}`;

  const [roads, setRoads] = useState<Roads | null>(null);
  useEffect(() => {
    // Without the file, the map keeps its area shapes.
    fetch("/geo/roads.json")
      .then((response) => (response.ok ? response.json() : null))
      .then(setRoads, () => setRoads(null));
  }, []);
  // The rough area shapes do not line up with real roads and coast, so they give way.
  const streets = barangays.length > 0 ? roads : null;

  if (instance === null) return null;

  return (
    <MapContainer
      key={instance}
      center={[12.3, 122.6]}
      zoom={5}
      minZoom={4}
      zoomSnap={0.25}
      attributionControl={false}
      className="h-full w-full bg-card"
    >
      <Fit areas={areas} at={at} barangays={barangays} />

      {streets && <RoadLayer roads={streets} token={token} />}

      {!streets && context.length > 0 && (
        <GeoJSON
          key={`context-${level}`}
          data={collection(context)}
          interactive={false}
          style={{ fillColor: token("--color-map-empty"), color: token("--color-card"), weight: 1, fillOpacity: 0.6 }}
        />
      )}

      {!streets && (
        <GeoJSON
          key={key}
          data={collection(areas)}
          style={(feature) => {
            const code = feature?.properties.c as number;
            const count = countFor(stats, code);
            const picked = code === at.c;
            return {
              fillColor: token(count.members ? scale.color(count) : "--color-map-empty"),
              color: token(picked ? "--color-ink" : "--color-card"),
              weight: picked ? 2.5 : 1,
              // Let the barangay points stand out on top of their city.
              fillOpacity: picked && barangays.length ? 0.45 : 1,
            };
          }}
          onEachFeature={(feature, layer) => {
            const { c, n } = feature.properties as { c: number; n: string };
            const count = countFor(stats, c);
            const text = count.members ? `<b>${n}</b><br>${summary(count)}` : `<b>${n}</b><br>No Tagum Coop members`;
            // The city under the barangay points has no tooltip of its own.
            if (!(c === at.c && barangays.length)) layer.bindTooltip(text, { className: "map-tip", sticky: true });
            layer.on("click", () => onPick(c));
          }}
        />
      )}

      {barangays.map((b) => (
        <CircleMarker
          key={`${key}-${b.barangay}`}
          center={[b.latitude, b.longitude]}
          radius={5 + Math.sqrt(b.members)}
          pathOptions={{
            fillColor: token(barangayScale.color(b)),
            color: token("--color-ink"),
            weight: 1.5,
            fillOpacity: 1,
          }}
        >
          {/* Always shown, so the points can be told apart. The counts are in the list beside the map. */}
          <Tooltip className="map-tip" permanent direction={awayFromNearest(b, barangays)}>
            {b.barangay}
          </Tooltip>
        </CircleMarker>
      ))}

      {barangays.length === 0 &&
        branches.map((branch) => {
          const city = allCities.find((a) => a.properties.c === branch.cityPsgc);
          if (!city) return null;
          return (
            <CircleMarker
              key={`${key}-${branch.name}`}
              center={L.geoJSON(collection([city])).getBounds().getCenter()}
              radius={6}
              pathOptions={{
                fillColor: token("--color-branch-dot"),
                color: token("--color-card"),
                weight: 2,
                fillOpacity: 1,
              }}
              eventHandlers={{ click: () => onPick(branch.cityPsgc) }}
            >
              <Tooltip className="map-tip">{branch.name}</Tooltip>
            </CircleMarker>
          );
        })}
    </MapContainer>
  );
}
