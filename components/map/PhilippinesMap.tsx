"use client";

// The map itself: Leaflet through react-leaflet, with no background tiles. It only draws
// what MapExplorer hands it and reports clicks. It never decides which areas show or
// what color they get. That all comes in through `info`.
// This file touches the browser (document, Leaflet), so MapExplorer loads it with
// dynamic(..., { ssr: false }).

import "leaflet/dist/leaflet.css";

import type { Layer, Path, PathOptions } from "leaflet";
import { useEffect, useMemo } from "react";
import { CircleMarker, GeoJSON, MapContainer, Pane, Tooltip, useMap } from "react-leaflet";

import { formatNumber } from "@/lib/format";
import type { AreaFeature, Bounds } from "@/lib/geo";
import {
  fragileShare,
  type AreaFigure,
  type AreaLevel,
  type BranchMarker,
  type MapDescription,
  type MapView,
} from "@/lib/map";

type PhilippinesMapProps = {
  info: MapDescription;
  view: MapView;
  branches: BranchMarker[];
  /** Called when an area is clicked. The view zooms in one level. */
  onSelect: (level: AreaLevel, code: number) => void;
};

// Where the country sits before the first zoom. From the prototype.
const START_CENTER: [number, number] = [12.3, 122.6];
const START_ZOOM = 5;

/** A chosen city zooms in a little closer than a whole province. */
const MAX_ZOOM_CITY = 11;
const MAX_ZOOM_AREA = 10;

function tooltipFor(name: string, figure: AreaFigure | null): HTMLElement {
  const box = document.createElement("div");
  const title = document.createElement("b");
  title.textContent = name;
  let line = "No figures for this area yet";
  if (figure && figure.members === 0) line = "No Tagum Coop members";
  if (figure && figure.members > 0) {
    line = `${formatNumber(figure.members)} members · ${formatNumber(figure.fragile)} fragile (${fragileShare(figure).toFixed(0)}%)`;
  }
  box.append(title, document.createElement("br"), line);
  return box;
}

/** Zooms to the area whenever it changes, and keeps Leaflet's size right when the layout shifts. */
function MapViewport({ bounds, maxZoom }: { bounds: Bounds | null; maxZoom: number }) {
  const map = useMap();
  const [[south, west], [north, east]] = bounds ?? [
    [0, 0],
    [0, 0],
  ];
  const hasBounds = bounds !== null;

  useEffect(() => {
    if (!hasBounds) return;
    map.fitBounds(
      [
        [south, west],
        [north, east],
      ],
      { padding: [16, 16], maxZoom },
    );
  }, [map, hasBounds, south, west, north, east, maxZoom]);

  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);

  return null;
}

export default function PhilippinesMap({ info, view, branches, onSelect }: PhilippinesMapProps) {
  // The map draws with real color values, so read the theme's variables once.
  const token = useMemo(() => {
    const css = getComputedStyle(document.documentElement);
    return (name: string) => css.getPropertyValue(name).trim();
  }, []);

  const shownData = useMemo(
    () => ({ type: "FeatureCollection" as const, features: info.shown.map((a) => a.feature) }),
    [info.shown],
  );
  const contextData = useMemo(
    () => ({ type: "FeatureCollection" as const, features: info.context }),
    [info.context],
  );
  const byCode = useMemo(
    () => new Map(info.shown.map((a) => [a.feature.properties.c, a])),
    [info.shown],
  );

  // A new key rebuilds the drawn layers, so a change of view or shading never leaves old ones behind.
  const layerKey = `${info.level}-${view.mode}-${view.region}-${view.province}-${view.city}`;

  const styleFor = (feature?: { properties: unknown }): PathOptions => {
    const code = (feature?.properties as AreaFeature["properties"] | undefined)?.c;
    const area = code === undefined ? undefined : byCode.get(code);
    const selected = code !== undefined && code === view.city;
    const fill =
      area && area.step !== null ? token(info.scale.colors[area.step]) : token("--color-map-empty");
    return {
      className: "map-area",
      fillColor: fill,
      color: selected ? token("--color-ink") : token("--color-card"),
      weight: selected ? 2.5 : 1,
      fillOpacity: 1,
    };
  };

  const onEachFeature = (feature: { properties: unknown }, layer: Layer) => {
    const props = feature.properties as AreaFeature["properties"];
    const area = byCode.get(props.c);
    layer.bindTooltip(tooltipFor(props.n, area?.figure ?? null), { className: "map-tip", sticky: true });
    layer.on("click", () => onSelect(info.level, props.c));
    // Outlines are for the mouse. Keyboard users have the dropdowns, trail, and summary list,
    // so the outlines stay out of the Tab order instead of adding dozens of unnamed stops.
    layer.on("add", () => (layer as Path).getElement()?.setAttribute("tabindex", "-1"));
    // The chosen city's outline should not be hidden under its neighbors' borders.
    if (props.c === view.city) layer.on("add", () => (layer as Path).bringToFront());
  };

  return (
    <div
      role="region"
      aria-label="Map of the Philippines. The dropdowns above do the same job as clicking the map."
      className="h-[520px] max-[560px]:h-[380px]"
    >
      <MapContainer
        center={START_CENTER}
        zoom={START_ZOOM}
        minZoom={4}
        zoomSnap={0.25}
        attributionControl={false}
        className="map-surface h-full w-full"
      >
        <MapViewport bounds={info.bounds} maxZoom={view.city ? MAX_ZOOM_CITY : MAX_ZOOM_AREA} />

        {info.context.length > 0 ? (
          <GeoJSON
            key={`context-${layerKey}`}
            data={contextData}
            interactive={false}
            style={() => ({
              fillColor: token("--color-map-faint"),
              color: token("--color-card"),
              weight: 1,
              fillOpacity: 1,
            })}
          />
        ) : null}

        <GeoJSON
          key={`areas-${layerKey}`}
          data={shownData}
          style={styleFor}
          onEachFeature={onEachFeature}
        />

        <Pane name="branches" style={{ zIndex: 450 }}>
          {branches.map((branch) => (
            <CircleMarker
              key={branch.key}
              center={branch.position}
              radius={6}
              eventHandlers={{ add: (e) => (e.target as Path).getElement()?.setAttribute("tabindex", "-1") }}
              pathOptions={{
                fillColor: token("--color-branch-dot"),
                color: token("--color-card"),
                weight: 2,
                fillOpacity: 1,
              }}
            >
              <Tooltip className="map-tip">{branch.label}</Tooltip>
            </CircleMarker>
          ))}
        </Pane>
      </MapContainer>
    </div>
  );
}
