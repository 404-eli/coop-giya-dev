// One-off conversion. Run with: node scripts/build-geo-and-area-stats.mjs
//
// Reads reference/ph-map-data.js (read only, never imported by the app) and writes:
//   public/geo/regions.json, provinces.json, cities.json   boundaries, plain GeoJSON
//   data/sample/area-stats.json                            sample member counts
//
// The prototype makes its member counts with a formula in reference/app.js, not a
// table. The formula below is copied from there so the numbers match the prototype.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = readFileSync(join(root, "reference", "ph-map-data.js"), "utf8");
const sandbox = { window: {} };
vm.runInNewContext(source, sandbox);
const geo = sandbox.window.PH_MAP;

// ---------- Boundaries ----------
mkdirSync(join(root, "public", "geo"), { recursive: true });
for (const level of ["regions", "provinces", "cities"]) {
  writeFileSync(join(root, "public", "geo", `${level}.json`), JSON.stringify(geo[level]));
  console.log(`public/geo/${level}.json: ${geo[level].features.length} features`);
}

// ---------- Sample member counts (formula copied from reference/app.js) ----------
const rnd = (n, salt) => {
  const s = Math.sin((n / 1e5) * 12.9898 + salt * 78.233) * 43758.5453;
  return s - Math.floor(s);
};
const regionWeight = { 1100000000: 1, 1200000000: 0.35, 1000000000: 0.25, 1600000000: 0.2, 1900000000: 0.06, 900000000: 0.05 };
const fixedCount = { 1130700000: 18400, 1102319000: 22600, 1102315000: 9100 }; // Davao City, Tagum, Panabo

const cityStats = new Map();
for (const f of geo.cities.features) {
  const c = f.properties.c;
  const w = regionWeight[f.properties.r] || 0;
  let count = 0;
  if (fixedCount[c]) count = fixedCount[c];
  else if (w && rnd(c, 1) < 0.35 + w * 0.6)
    count = Math.round(w * (120 + rnd(c, 2) * (f.properties.p === 1102300000 ? 5200 : 2600)));
  const share = (5 + rnd(c, 3) * 14) * (0.75 + rnd(f.properties.r, 4) * 0.7);
  cityStats.set(c, { count, fragile: Math.round((count * share) / 100) });
}

const sumBy = (key) => {
  const totals = new Map();
  for (const f of geo.cities.features) {
    const s = cityStats.get(f.properties.c);
    const k = f.properties[key];
    const t = totals.get(k) || { count: 0, fragile: 0 };
    t.count += s.count;
    t.fragile += s.fragile;
    totals.set(k, t);
  }
  return totals;
};
const provinceStats = sumBy("p");
const regionStats = sumBy("r");

const REGION_XI = 1100000000;
const DAVAO_DEL_NORTE = 1102300000;
const DAVAO_DEL_SUR = 1102400000;

const row = (psgc, level, s) => ({ psgc, level, members: s.count, fragile: s.fragile });
const zero = { count: 0, fragile: 0 };

const rows = [
  // Every region. Totals add up every city in the region, not only the cities listed below.
  ...geo.regions.features.map((f) => row(f.properties.c, "region", regionStats.get(f.properties.c) || zero)),
  // Every province of Region XI (Davao Region).
  ...geo.provinces.features
    .filter((f) => f.properties.r === REGION_XI)
    .map((f) => row(f.properties.c, "province", provinceStats.get(f.properties.c) || zero)),
  // Every city and municipality of Davao del Norte and Davao del Sur.
  ...geo.cities.features
    .filter((f) => f.properties.p === DAVAO_DEL_NORTE || f.properties.p === DAVAO_DEL_SUR)
    .map((f) => row(f.properties.c, "city", cityStats.get(f.properties.c))),
];

const file = {
  sample: true,
  note:
    "SAMPLE DATA. Made up for the front-end prototype with the formula in reference/app.js. " +
    "Region totals add up every city in the region. Province rows cover Region XI only. " +
    "City rows cover Davao del Norte and Davao del Sur only.",
  data: rows,
};

mkdirSync(join(root, "data", "sample"), { recursive: true });
writeFileSync(join(root, "data", "sample", "area-stats.json"), JSON.stringify(file, null, 2) + "\n");
console.log(
  `data/sample/area-stats.json: ${rows.length} rows (` +
    `${rows.filter((r) => r.level === "region").length} regions, ` +
    `${rows.filter((r) => r.level === "province").length} provinces, ` +
    `${rows.filter((r) => r.level === "city").length} cities)`,
);
