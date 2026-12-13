"""Download the main roads, rivers, coastline and a few landmarks around the branch.

Run once, with internet:  python scripts/get_roads.py
It writes public/geo/roads.json, which the Home map reads with no connection.
Data: OpenStreetMap contributors (ODbL), through the Overpass API.
Only a box around the barangays is sent. No member data leaves the computer.
"""
import json
import math
import sys
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SUMMARY = ROOT / "data" / "engine" / "summary.json"
OUT = ROOT / "public" / "geo" / "roads.json"
SERVERS = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
]
PAD = 0.06                      # degrees around the barangays, about 6.5 km
TOLERANCE = 0.00012             # line simplification, about 13 m
LANDMARKS = 8
ORDER = ["airport", "mall", "university", "hospital"]


def box(barangays):
    lats = [b["latitude"] for b in barangays]
    lons = [b["longitude"] for b in barangays]
    return f"{min(lats) - PAD:.4f},{min(lons) - PAD:.4f},{max(lats) + PAD:.4f},{max(lons) + PAD:.4f}"


def query(area):
    return f"""[out:json][timeout:90];
(
  way["highway"~"^(motorway|trunk|primary|secondary|tertiary)$"]({area});
  way["waterway"="river"]({area});
  way["natural"="coastline"]({area});
);
out geom;
(
  nwr["aeroway"="aerodrome"]["name"]({area});
  nwr["shop"="mall"]["name"]({area});
  nwr["amenity"~"^(university|hospital)$"]["name"]({area});
);
out center;"""


def fetch(text):
    for server in SERVERS:
        try:
            request = urllib.request.Request(
                server,
                data=urllib.parse.urlencode({"data": text}).encode(),
                headers={"User-Agent": "coop-giya-student-project"},
            )
            with urllib.request.urlopen(request, timeout=120) as response:
                return json.load(response)
        except Exception as error:      # try the next server
            print(f"{server} did not answer: {error}")
    sys.exit("No server answered. Wait a minute and run it again.")


def simplify(points, tolerance=TOLERANCE):
    """Douglas-Peucker: drop points that barely change the line."""
    keep = {0, len(points) - 1}
    stack = [(0, len(points) - 1)]
    while stack:
        first, last = stack.pop()
        (x1, y1), (x2, y2) = points[first], points[last]
        length = math.hypot(x2 - x1, y2 - y1)
        far, at = 0.0, None
        for i in range(first + 1, last):
            x, y = points[i]
            gap = (abs((x2 - x1) * (y1 - y) - (x1 - x) * (y2 - y1)) / length
                   if length else math.hypot(x - x1, y - y1))
            if gap > far:
                far, at = gap, i
        if far > tolerance:
            keep.add(at)
            stack += [(first, at), (at, last)]
    return [points[i] for i in sorted(keep)]


def kind_of(tags):
    if tags.get("natural") == "coastline":
        return "coast"
    if tags.get("waterway") == "river":
        return "river"
    if tags.get("highway") in ("motorway", "trunk", "primary"):
        return "main"
    if "highway" in tags:
        return "road"
    if tags.get("aeroway") == "aerodrome":
        return "airport"
    if tags.get("shop") == "mall":
        return "mall"
    return tags.get("amenity")


def convert(found, barangays):
    lines, places = [], []
    for item in found["elements"]:
        tags = item.get("tags", {})
        kind = kind_of(tags)
        if kind in ORDER:
            spot = item.get("center", item)
            if "lat" in spot and tags.get("name"):
                places.append((ORDER.index(kind), tags["name"], spot["lon"], spot["lat"], kind))
        elif kind and "geometry" in item:
            points = [(p["lon"], p["lat"]) for p in item["geometry"] if p]
            if len(points) > 1:
                lines.append({"type": "Feature", "properties": {"kind": kind},
                              "geometry": {"type": "LineString",
                                           "coordinates": [[round(x, 5), round(y, 5)] for x, y in simplify(points)]}})

    # A few landmarks, spread out, and clear of the barangay labels.
    taken = [(b["longitude"], b["latitude"]) for b in barangays]
    marks = []
    for _, name, x, y, kind in sorted(places):
        if len(marks) == LANDMARKS:
            break
        if len(name) <= 36 and all(math.hypot(x - a, y - b) > 0.015 for a, b in taken):
            taken.append((x, y))
            marks.append({"type": "Feature", "properties": {"kind": kind, "name": name},
                          "geometry": {"type": "Point", "coordinates": [round(x, 5), round(y, 5)]}})
    return {"type": "FeatureCollection", "attribution": "OpenStreetMap contributors (ODbL)",
            "features": lines + marks}


def main():
    barangays = json.loads(SUMMARY.read_text(encoding="utf-8"))["barangays"]
    print("Downloading roads. This can take a minute.")
    result = convert(fetch(query(box(barangays))), barangays)
    marks = [f["properties"]["name"] for f in result["features"] if "name" in f["properties"]]
    lines = len(result["features"]) - len(marks)
    if not lines:
        sys.exit("No roads came back, so nothing was written. Run it again.")
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(result, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"Wrote {lines} lines and {len(marks)} landmarks to {OUT.relative_to(ROOT)} "
          f"({OUT.stat().st_size // 1024} KB).")
    print("Landmarks:", ", ".join(marks))


if __name__ == "__main__":
    main()
