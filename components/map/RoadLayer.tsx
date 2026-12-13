// Roads, rivers, coastline and landmarks, drawn thin under the barangay points.
// The data is public/geo/roads.json, downloaded by scripts/get_roads.py.

import { CircleMarker, GeoJSON, Pane, Tooltip } from "react-leaflet";

export type Roads = GeoJSON.FeatureCollection;

const LINES: Record<string, { token: string; weight: number; opacity: number }> = {
  coast: { token: "--color-muted", weight: 1.25, opacity: 0.7 },
  river: { token: "--color-violet", weight: 1.25, opacity: 0.3 },
  main: { token: "--color-muted", weight: 2.25, opacity: 0.55 },
  road: { token: "--color-faint", weight: 1.25, opacity: 0.6 },
};

export default function RoadLayer({ roads, token }: { roads: Roads; token: (name: string) => string }) {
  const lines = roads.features.filter((f) => f.geometry.type === "LineString");
  const marks = roads.features.filter((f) => f.geometry.type === "Point");

  return (
    <>
      {/* Its own pane, below the pane the barangay points are drawn in. */}
      <Pane name="roads" style={{ zIndex: 390 }}>
        <GeoJSON
          data={{ ...roads, features: lines } as Roads}
          interactive={false}
          style={(feature) => {
            const line = LINES[feature?.properties?.kind] ?? LINES.road;
            return { color: token(line.token), weight: line.weight, opacity: line.opacity };
          }}
        />
      </Pane>
      {marks.map((mark) => {
        const [longitude, latitude] = (mark.geometry as GeoJSON.Point).coordinates;
        const name = mark.properties?.name as string;
        return (
          <CircleMarker
            key={name}
            center={[latitude, longitude]}
            radius={3}
            pathOptions={{ fillColor: token("--color-muted"), color: token("--color-card"), weight: 1, fillOpacity: 1 }}
          >
            <Tooltip className="map-landmark" permanent direction="right">
              {name}
            </Tooltip>
          </CircleMarker>
        );
      })}
    </>
  );
}
