// Run with: npm run check:data
//
// Calls every function in lib/data and checks the results against lib/types.ts at
// run time: exact field names (nothing extra, nothing missing), value types, allowed
// words, and links between files. TypeScript checks the call signatures at build time.

import { spawnSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import * as live from "../lib/data/live";
import { formatPesoShort, formatPoints, formatTimeAgo } from "../lib/format";
import * as sample from "../lib/data/sample";
import type { Geo } from "../lib/geo";
import {
  branchMarkers,
  describeMap,
  fragileShare,
  indexFigures,
  INITIAL_VIEW,
  mapReducer,
  stepFor,
  type MapView,
} from "../lib/map";
import type {
  AreaStat,
  Branch,
  CoverageRow,
  DidItWorkSummary,
  HelpRequest,
  MemberDetail,
  MemberRow,
  ProductResult,
  Stats,
} from "../lib/types";

// Compile-time: live.ts must offer exactly what sample.ts offers.
const liveMatchesSample: typeof sample = live;
void liveMatchesSample;

const root = join(__dirname, "..");
const failures: string[] = [];
let passed = 0;

function check(name: string, ok: boolean, detail = "") {
  if (ok) {
    passed++;
    console.log(`  ok    ${name}`);
  } else {
    failures.push(name);
    console.log(`  FAIL  ${name}${detail ? `: ${detail}` : ""}`);
  }
}

// ---------- tiny validators: each returns a list of problems ----------

type Obj = Record<string, unknown>;
const isObj = (x: unknown): x is Obj => typeof x === "object" && x !== null && !Array.isArray(x);
const isStr = (x: unknown): x is string => typeof x === "string";
const isNum = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x);
const isInt = (x: unknown): x is number => Number.isInteger(x);
const isIsoDate = (x: unknown) => isStr(x) && /^\d{4}-\d{2}-\d{2}$/.test(x) && !Number.isNaN(Date.parse(x));
const isIsoTime = (x: unknown) => isStr(x) && /^\d{4}-\d{2}-\d{2}T/.test(x) && !Number.isNaN(Date.parse(x));

/** The object must have exactly these keys: nothing renamed, added, or missing. */
function keys(o: unknown, expected: string[], path: string, errs: string[], optional: string[] = []) {
  if (!isObj(o)) return void errs.push(`${path} is not an object`);
  for (const k of expected) if (!(k in o)) errs.push(`${path}.${k} is missing`);
  for (const k of Object.keys(o))
    if (!expected.includes(k) && !optional.includes(k)) errs.push(`${path}.${k} is not in the type`);
}

function field(o: unknown, k: string, test: (x: unknown) => boolean, what: string, path: string, errs: string[]) {
  if (isObj(o) && k in o && !test(o[k])) errs.push(`${path}.${k} should be ${what}, got ${JSON.stringify(o[k])}`);
}

const oneOf = (...values: string[]) => (x: unknown) => isStr(x) && values.includes(x);
const score = (x: unknown) => isNum(x) && x >= 0 && x <= 100;

function vStats(x: unknown, p = "Stats"): string[] {
  const e: string[] = [];
  keys(x, ["fragileCount", "fragileChange", "surveyedPct", "surveyedChange", "helpCount", "helpUnanswered", "healthyCount", "healthyChange"], p, e);
  for (const k of ["fragileCount", "surveyedPct", "helpCount", "helpUnanswered", "healthyCount"]) field(x, k, isNum, "a number", p, e);
  for (const k of ["fragileChange", "surveyedChange", "healthyChange"]) field(x, k, isStr, "a string", p, e);
  return e;
}

const ROW_KEYS = ["id", "name", "occupation", "barangay", "tags", "scoreParts", "scoreChange", "lastSurveyDate", "reasonShort"];

function vRow(x: unknown, p = "MemberRow", extra: string[] = []): string[] {
  const e: string[] = [];
  keys(x, [...ROW_KEYS, ...extra], p, e);
  for (const k of ["id", "name", "occupation", "barangay", "reasonShort"]) field(x, k, isStr, "a string", p, e);
  field(x, "scoreChange", isNum, "a number", p, e);
  field(x, "lastSurveyDate", (v) => v === null || isIsoDate(v), "null or an ISO date", p, e);
  if (isObj(x)) {
    const tags = x.tags;
    if (!Array.isArray(tags) || !tags.every(oneOf("Fragile", "Exposed", "Surveyed", "Estimated")) || new Set(tags).size !== tags.length)
      e.push(`${p}.tags should be a list of unique Fragile, Exposed, Surveyed, or Estimated`);
    keys(x.scoreParts, ["dayToDay", "resilience", "goals", "confidence"], `${p}.scoreParts`, e);
    for (const k of ["dayToDay", "resilience", "goals", "confidence"]) field(x.scoreParts, k, score, "a number from 0 to 100", `${p}.scoreParts`, e);
  }
  return e;
}

function vDetail(x: unknown, p = "MemberDetail"): string[] {
  const e = vRow(x, p, ["transactionSummary", "surveyNote", "recommendations"]);
  field(x, "transactionSummary", isStr, "a string", p, e);
  field(x, "surveyNote", isStr, "a string", p, e);
  const recs = isObj(x) ? x.recommendations : undefined;
  if (!Array.isArray(recs)) e.push(`${p}.recommendations should be a list`);
  else
    recs.forEach((r, i) => {
      const rp = `${p}.recommendations[${i}]`;
      keys(r, ["date", "productName", "outcomeText", "outcomeStatus"], rp, e);
      for (const k of ["date", "productName", "outcomeText"]) field(r, k, isStr, "a string", rp, e);
      field(r, "outcomeStatus", oneOf("good", "bad", "pending"), "good, bad, or pending", rp, e);
    });
  return e;
}

function vHelp(x: unknown, p = "HelpRequest"): string[] {
  const e: string[] = [];
  keys(x, ["id", "memberId", "name", "barangay", "topic", "message", "createdAt", "status"], p, e);
  for (const k of ["id", "memberId", "name", "barangay", "topic", "message"]) field(x, k, isStr, "a string", p, e);
  field(x, "createdAt", isIsoTime, "an ISO date and time", p, e);
  field(x, "status", oneOf("unanswered", "answered"), "unanswered or answered", p, e);
  return e;
}

function vProduct(x: unknown, p = "ProductResult"): string[] {
  const e: string[] = [];
  keys(x, ["id", "name", "type", "holders", "effectMatched", "effectRaw", "confidence", "trend", "note"], p, e, ["flagged"]);
  for (const k of ["id", "name", "type", "note"]) field(x, k, isStr, "a string", p, e);
  for (const k of ["holders", "effectMatched", "effectRaw"]) field(x, k, isNum, "a number", p, e);
  field(x, "confidence", oneOf("High", "Moderate", "Low"), "High, Moderate, or Low", p, e);
  if (isObj(x)) {
    keys(x.trend, ["takers", "matched", "months"], `${p}.trend`, e);
    if (isObj(x.trend)) {
      const { takers, matched, months } = x.trend;
      if (
        !Array.isArray(takers) || !Array.isArray(matched) || !Array.isArray(months) ||
        !takers.every(isNum) || !matched.every(isNum) || !months.every(isStr)
      ) e.push(`${p}.trend lists have the wrong item types`);
      else if (takers.length !== matched.length || takers.length !== months.length) e.push(`${p}.trend lists have different lengths`);
    }
    if ("flagged" in x && x.flagged !== undefined) {
      keys(x.flagged, ["text", "date", "referredTo"], `${p}.flagged`, e);
      field(x.flagged, "text", isStr, "a string", `${p}.flagged`, e);
      field(x.flagged, "date", isIsoDate, "an ISO date", `${p}.flagged`, e);
      field(x.flagged, "referredTo", isStr, "a string", `${p}.flagged`, e);
    }
  }
  return e;
}

function vSummary(x: unknown, p = "DidItWorkSummary"): string[] {
  const e: string[] = [];
  const ks = ["membersOnPositive", "membersOnPositivePct", "avgLift", "avgLiftChange", "lossesAvoided", "productsDragging"];
  keys(x, ks, p, e);
  for (const k of ks) field(x, k, isNum, "a number", p, e);
  return e;
}

function vCoverage(x: unknown, p = "CoverageRow"): string[] {
  const e: string[] = [];
  keys(x, ["barangay", "members", "surveyedPct"], p, e);
  field(x, "barangay", isStr, "a string", p, e);
  field(x, "members", isInt, "a whole number", p, e);
  field(x, "surveyedPct", score, "a number from 0 to 100", p, e);
  return e;
}

function vArea(x: unknown, p = "AreaStat"): string[] {
  const e: string[] = [];
  keys(x, ["psgc", "level", "members", "fragile"], p, e);
  field(x, "psgc", isInt, "a whole number", p, e);
  field(x, "level", oneOf("region", "province", "city"), "region, province, or city", p, e);
  field(x, "members", isInt, "a whole number", p, e);
  field(x, "fragile", isInt, "a whole number", p, e);
  if (isObj(x) && isNum(x.members) && isNum(x.fragile) && x.fragile > x.members) e.push(`${p}.fragile is more than members`);
  return e;
}

function vBranch(x: unknown, p = "Branch"): string[] {
  const e: string[] = [];
  keys(x, ["name", "cityPsgc"], p, e);
  field(x, "name", isStr, "a string", p, e);
  field(x, "cityPsgc", isInt, "a whole number", p, e);
  return e;
}

const each = (list: unknown, v: (x: unknown, p: string) => string[], name: string): string[] =>
  Array.isArray(list) ? list.flatMap((x, i) => v(x, `${name}[${i}]`)) : [`${name} should be a list`];

const report = (name: string, errs: string[]) => check(name, errs.length === 0, errs.slice(0, 4).join("; "));

const timed = async <T>(fn: () => Promise<T>) => {
  const t0 = performance.now();
  const value = await fn();
  return { value, ms: performance.now() - t0 };
};

// ---------- the checks ----------

async function main() {
  const json = (path: string) => JSON.parse(readFileSync(join(root, path), "utf8"));

  console.log("\nSample files are marked as sample data");
  const sampleFiles = [
    ...readdirSync(join(root, "data/sample")).filter((f) => f.endsWith(".json")).map((f) => `data/sample/${f}`),
    ...readdirSync(join(root, "data/sample/members")).filter((f) => f.endsWith(".json")).map((f) => `data/sample/members/${f}`),
  ];
  const unmarked = sampleFiles.filter((f) => {
    const j = json(f);
    return j.sample !== true || !isStr(j.note) || !j.note.startsWith("SAMPLE DATA");
  });
  check(`all ${sampleFiles.length} files have "sample": true and a SAMPLE DATA note`, unmarked.length === 0, unmarked.join(", "));

  console.log("\nEvery function returns what its type says, after the 300 ms delay");
  const a = await timed(() => sample.getStats());
  const stats: Stats = a.value;
  report("getStats: Stats", vStats(stats));

  const b = await timed(() => sample.getBoard());
  const board: MemberRow[] = b.value;
  report("getBoard: MemberRow[]", each(board, vRow, "board"));
  check("getBoard: not empty, ids are unique", board.length > 0 && new Set(board.map((r) => r.id)).size === board.length);

  const details: MemberDetail[] = [];
  for (const row of board) {
    const d = await sample.getMember(row.id);
    if (d) details.push(d);
  }
  report("getMember: MemberDetail for every board row", [
    ...(details.length === board.length ? [] : [`only ${details.length} of ${board.length} members found`]),
    ...each(details, vDetail, "member"),
  ]);
  const rowMismatch = details.filter((d) => {
    const row = board.find((r) => r.id === d.id);
    return !row || JSON.stringify(ROW_KEYS.map((k) => (row as unknown as Obj)[k])) !== JSON.stringify(ROW_KEYS.map((k) => (d as unknown as Obj)[k]));
  });
  check("getMember: row fields match the board row", rowMismatch.length === 0, rowMismatch.map((d) => d.id).join(", "));
  const c = await timed(() => sample.getMember("nobody"));
  check("getMember: unknown id gives null", c.value === null);
  check("getMember: ids like __proto__ give null", (await sample.getMember("__proto__")) === null);

  const d = await timed(() => sample.getHelpRequests());
  const help: HelpRequest[] = d.value;
  report("getHelpRequests: HelpRequest[]", each(help, vHelp, "help"));
  const newest = Math.max(...help.map((h) => Date.parse(h.createdAt)));
  const hoursAgo = (Date.now() - newest) / 3_600_000;
  check("getHelpRequests: newest request reads about 2 hours ago", Math.abs(hoursAgo - 2) < 0.05, `${hoursAgo.toFixed(2)} hours`);
  check("getHelpRequests: has both unanswered and answered requests, so both filters can be tried",
    help.some((h) => h.status === "unanswered") && help.some((h) => h.status === "answered"));
  const unknownMembers = help.filter((h) => !board.some((r) => r.id === h.memberId)).map((h) => h.memberId);
  console.log(`  note  ${unknownMembers.length} help requests name members who are not on the board (${unknownMembers.join(", ")}); getMember gives null for them`);

  const e = await timed(() => sample.getDidItWork());
  const didItWork: { summary: DidItWorkSummary; products: ProductResult[] } = e.value;
  report("getDidItWork: summary and products", [...vSummary(didItWork.summary), ...each(didItWork.products, vProduct, "products")]);
  check("getDidItWork: one product is flagged", didItWork.products.filter((p) => p.flagged).length === didItWork.summary.productsDragging);

  const f = await timed(() => sample.getCoverage());
  const coverage: CoverageRow[] = f.value;
  report("getCoverage: CoverageRow[]", each(coverage, vCoverage, "coverage"));

  const g = await timed(() => sample.getAreaStats());
  const areas: AreaStat[] = g.value;
  report("getAreaStats: AreaStat[]", each(areas, vArea, "areas"));

  const h = await timed(() => sample.getBranches());
  const branches: Branch[] = h.value;
  report("getBranches: Branch[]", each(branches, vBranch, "branches"));

  const slow = [a, b, c, d, e, f, g, h].filter((t) => t.ms < 290);
  check("every function waits about 300 ms", slow.length === 0, slow.map((t) => `${t.ms.toFixed(0)} ms`).join(", "));

  console.log("\nformatTimeAgo");
  const t0 = Date.parse("2026-07-24T12:00:00Z");
  const ago = (ms: number) => formatTimeAgo(new Date(t0 - ms).toISOString(), t0);
  const MIN = 60_000, HR = 60 * MIN, DAY = 24 * HR;
  const cases: [string, number, string][] = [
    ["30 seconds", 30_000, "Just now"], ["1 minute", MIN, "1 minute ago"], ["59 minutes", 59 * MIN, "59 minutes ago"],
    ["1 hour", HR, "1 hour ago"], ["2 hours", 2 * HR, "2 hours ago"], ["23 hours 59 minutes", DAY - MIN, "23 hours ago"],
    ["24 hours", DAY, "Yesterday"], ["47 hours", 47 * HR, "Yesterday"], ["48 hours", 2 * DAY, "2 days ago"],
    ["3 days", 3 * DAY, "3 days ago"], ["6 days", 6 * DAY, "6 days ago"], ["7 days", 7 * DAY, "17 Jul 2026"],
    ["in the future", -HR, "Just now"],
  ];
  for (const [name, ms, expected] of cases) check(`${name} gives "${expected}"`, ago(ms) === expected, ago(ms));
  check("a bad date comes back unchanged", formatTimeAgo("not a date", t0) === "not a date");

  console.log("\nformatPoints and formatPesoShort");
  const pts: [number, string][] = [[6.8, "+6.8"], [-4.6, "−4.6"], [0, "0.0"], [9.1, "+9.1"], [0.4, "+0.4"], [2, "+2.0"]];
  for (const [n, expected] of pts) check(`formatPoints(${n}) gives "${expected}"`, formatPoints(n) === expected, formatPoints(n));
  const pesos: [number, string][] = [[2_400_000, "₱2.4M"], [3_000_000, "₱3M"], [18_500, "₱18.5K"], [950, "₱950"]];
  for (const [n, expected] of pesos) check(`formatPesoShort(${n}) gives "${expected}"`, formatPesoShort(n) === expected, formatPesoShort(n));

  console.log("\nCopies are separate");
  const first = await sample.getStats();
  first.fragileCount = -1;
  check("changing a result does not change the next one", (await sample.getStats()).fragileCount === stats.fragileCount);

  console.log("\nArea stats line up with the boundary files");
  const feature = (level: string) => json(`public/geo/${level}.json`).features as { properties: Record<string, number | string> }[];
  const regions = feature("regions"), provinces = feature("provinces"), cities = feature("cities");
  const codes = (level: AreaStat["level"]) => areas.filter((a) => a.level === level).map((a) => a.psgc);
  const sameSet = (x: number[], y: number[]) => x.length === y.length && new Set(x).size === x.length && x.every((v) => y.includes(v));
  check("rows exist for every region", sameSet(codes("region"), regions.map((r) => r.properties.c as number)));
  const regionXI = 1100000000, davaoDelNorte = 1102300000, davaoDelSur = 1102400000;
  check("rows exist for every province of Region XI", sameSet(codes("province"), provinces.filter((p) => p.properties.r === regionXI).map((p) => p.properties.c as number)));
  check("rows exist for every city of Davao del Norte and Davao del Sur", sameSet(codes("city"), cities.filter((c) => c.properties.p === davaoDelNorte || c.properties.p === davaoDelSur).map((c) => c.properties.c as number)));
  const sum = (list: AreaStat[]) => list.reduce((t, a) => ({ members: t.members + a.members, fragile: t.fragile + a.fragile }), { members: 0, fragile: 0 });
  const region = areas.find((a) => a.psgc === regionXI)!;
  const provinceTotal = sum(areas.filter((a) => a.level === "province"));
  check("Region XI total equals its provinces added up", region.members === provinceTotal.members && region.fragile === provinceTotal.fragile);
  const dds = areas.find((a) => a.psgc === davaoDelSur)!;
  const ddsCities = sum(areas.filter((a) => a.level === "city" && cities.find((c) => c.properties.c === a.psgc)?.properties.p === davaoDelSur));
  check("Davao del Sur total equals its cities added up", dds.members === ddsCities.members && dds.fragile === ddsCities.fragile);
  check("every branch sits in a city that has a row", branches.every((br) => areas.some((a) => a.level === "city" && a.psgc === br.cityPsgc)));
  check("boundary files are GeoJSON with 18, 88, and 1642 features", regions.length === 18 && provinces.length === 88 && cities.length === 1642);

  console.log("\nMap logic (lib/map.ts)");
  const geo = { regions, provinces, cities } as unknown as Geo;
  const figures = indexFigures(areas);
  const V = (over: Partial<MapView> = {}): MapView => ({ ...INITIAL_VIEW, ...over });
  const davaoCity = 1130700000;

  // View changes
  let v = mapReducer(INITIAL_VIEW, { type: "select", level: "region", code: regionXI });
  check("choosing a region clears province and city", v.region === regionXI && v.province === 0 && v.city === 0);
  v = mapReducer(v, { type: "select", level: "province", code: davaoDelSur });
  v = mapReducer(v, { type: "select", level: "city", code: davaoCity });
  check("choosing down the levels keeps each choice", v.region === regionXI && v.province === davaoDelSur && v.city === davaoCity);
  check("trail depth 2 drops the city", JSON.stringify(mapReducer(v, { type: "trail", depth: 2 })) === JSON.stringify({ ...v, city: 0 }));
  check("trail depth 1 drops province and city", JSON.stringify(mapReducer(v, { type: "trail", depth: 1 })) === JSON.stringify({ ...v, province: 0, city: 0 }));
  check("trail depth 0 goes back to the whole country", JSON.stringify(mapReducer(v, { type: "trail", depth: 0 })) === JSON.stringify({ ...v, region: 0, province: 0, city: 0 }));
  check("Our branches jumps to Region XI and clears below", JSON.stringify(mapReducer(v, { type: "jump", to: "branches" })) === JSON.stringify({ ...v, region: regionXI, province: 0, city: 0 }));
  check("Whole country clears everything", mapReducer(v, { type: "jump", to: "country" }).region === 0);
  check("switching the shading keeps the area", JSON.stringify(mapReducer(v, { type: "mode", mode: "members" })) === JSON.stringify({ ...v, mode: "members" }));
  check("changing the region from the dropdown to All clears the rest", JSON.stringify(mapReducer(v, { type: "select", level: "region", code: 0 })) === JSON.stringify({ ...v, region: 0, province: 0, city: 0 }));

  // Levels
  const country = describeMap(geo, figures, V());
  check("whole country draws the 18 regions, with no faint areas", country.level === "region" && country.shown.length === 18 && country.context.length === 0);
  const regionSum = areas.filter((a) => a.level === "region").reduce((t, a) => ({ members: t.members + a.members, fragile: t.fragile + a.fragile }), { members: 0, fragile: 0 });
  check("whole-country total is the regions added up", country.total?.members === regionSum.members && country.total?.fragile === regionSum.fragile && country.areaName === "Philippines");
  const r11 = describeMap(geo, figures, V({ region: regionXI }));
  check("a region draws its 5 provinces, with the other 17 regions faint", r11.level === "province" && r11.shown.length === 5 && r11.context.length === 17, `${r11.shown.length}/${r11.context.length}`);
  check("Region XI total matches its row", r11.total?.members === region.members && r11.areaName === "Region XI (Davao Region)");
  const dds11 = describeMap(geo, figures, V({ region: regionXI, province: davaoDelSur }));
  const ddsCityCount = cities.filter((c) => c.properties.p === davaoDelSur).length;
  check("a province draws its cities, with its sister provinces faint", dds11.level === "city" && dds11.shown.length === ddsCityCount && dds11.context.length === 4, `${dds11.shown.length}/${dds11.context.length}`);
  const cityView = describeMap(geo, figures, V({ region: regionXI, province: davaoDelSur, city: davaoCity }));
  check("a chosen city names itself, has its own total, and lists nothing below", cityView.areaName === "City of Davao" && cityView.total?.members === 18400 && cityView.ranked.length === 0);
  check("a chosen city zooms to its own box, not the whole province", JSON.stringify(cityView.bounds) !== JSON.stringify(dds11.bounds) && cityView.bounds![0][0] >= dds11.bounds![0][0] && cityView.bounds![1][0] <= dds11.bounds![1][0]);
  const r12 = describeMap(geo, figures, V({ region: 1200000000 }));
  check("a region with no province rows says there is no breakdown, and its total still shows", !r12.hasFigures && r12.ranked.length === 0 && (r12.total?.members ?? 0) > 0);
  check("areas without rows get no color step", r12.shown.every((a) => a.figure === null && a.step === null));

  // Shading
  const fr = describeMap(geo, figures, V());
  check("fragile cuts are fixed at 10, 13, 16, 19", JSON.stringify(fr.scale.cuts) === "[10,13,16,19]");
  check("fragile labels read like the prototype", fr.scale.labels.join("|") === "under 10%|10 to 13%|13 to 16%|16 to 19%|over 19%", fr.scale.labels.join("|"));
  check("fragile step 0 under 10, step 1 at 10, step 4 at 19 and over", [9.99, 10, 12.99, 13, 16, 18.99, 19, 40].map((x) => stepFor(fr.scale, x)).join() === "0,1,1,2,3,3,4,4");
  check("every shown area with members has a step, and the rest have none", fr.shown.every((a) => (a.figure && a.figure.members > 0) === (a.step !== null)));
  const mc = describeMap(geo, figures, V({ mode: "members" }));
  const counts = areas.filter((a) => a.level === "region" && a.members > 0).map((a) => a.members).sort((x, y) => x - y);
  const q = (t: number) => counts[Math.min(counts.length - 1, Math.floor(t * counts.length))];
  check("member-count cuts are quintiles of the areas shown", JSON.stringify(mc.scale.cuts) === JSON.stringify([q(0.2), q(0.4), q(0.6), q(0.8)]), JSON.stringify(mc.scale.cuts));
  check("member-count scale spreads across all five steps", new Set(mc.shown.filter((a) => a.step !== null).map((a) => a.step)).size === 5);
  check("the biggest area is the darkest step, the smallest the lightest", mc.shown.find((a) => a.figure?.members === counts[counts.length - 1])?.step === 4 && mc.shown.find((a) => a.figure?.members === counts[0])?.step === 0);
  check("each scale has five token colors", fr.scale.colors.length === 5 && mc.scale.colors.length === 5 && [...fr.scale.colors, ...mc.scale.colors].every((c) => /^--color-map-(fragile|count)-[1-5]$/.test(c)));
  check("member-count areas shown are re-cut per view (Region XI view differs from country)", JSON.stringify(describeMap(geo, figures, V({ mode: "members", region: regionXI })).scale.cuts) !== JSON.stringify(mc.scale.cuts));

  // Summary list
  const top = fr.ranked;
  check("summary lists at most 8 areas, only those with members", top.length <= 8 && top.every((t) => t.figure.members > 0));
  check("fragile view ranks by fragile share, highest first", top.every((t, i) => i === 0 || fragileShare(top[i - 1].figure) >= fragileShare(t.figure)));
  check("member-count view ranks by members, highest first", mc.ranked.every((t, i) => i === 0 || mc.ranked[i - 1].figure.members >= t.figure.members));
  check("Region XI lists its provinces that have members", r11.ranked.length >= 2 && r11.ranked.every((t) => provinces.find((p) => p.properties.c === t.code)?.properties.r === regionXI));

  // Branch markers
  const markers = branchMarkers(geo, branches);
  check("one marker per branch, inside the Philippines", markers.length === 3 && markers.every((m) => m.position[0] > 4 && m.position[0] < 22 && m.position[1] > 116 && m.position[1] < 128));
  check("marker labels give the branch and its city", markers.map((m) => m.label).join("|") === "Mintal Branch 1, City of Davao|Tagum Main, City of Tagum|Panabo Branch, City of Panabo", markers.map((m) => m.label).join("|"));
  check("a branch with an unknown city is left out", branchMarkers(geo, [{ name: "X", cityPsgc: 1 }]).length === 0);
  check("fragile share is a plain ratio", fragileShare({ members: 18400, fragile: 2782 }).toFixed(1) === "15.1" && fragileShare({ members: 0, fragile: 0 }) === 0);

  console.log("\nlive.ts throws \"Not connected yet.\"");
  const liveCalls: [string, () => Promise<unknown>][] = [
    ["getStats", () => live.getStats()],
    ["getBoard", () => live.getBoard()],
    ["getMember", () => live.getMember("m1")],
    ["getHelpRequests", () => live.getHelpRequests()],
    ["getDidItWork", () => live.getDidItWork()],
    ["getCoverage", () => live.getCoverage()],
    ["getAreaStats", () => live.getAreaStats()],
    ["getBranches", () => live.getBranches()],
  ];
  for (const [name, call] of liveCalls) {
    const message = await call().then(() => "did not throw", (err: unknown) => (err instanceof Error ? err.message : String(err)));
    check(`live.${name}`, message === "Not connected yet.", message);
  }

  console.log("\nlib/data/index.ts follows the switch");
  const asLive = process.argv.includes("--live-index");
  const index = await import("../lib/data/index");
  const names = ["getStats", "getBoard", "getMember", "getHelpRequests", "getDidItWork", "getCoverage", "getAreaStats", "getBranches"] as const;
  check("exports all 8 functions", names.every((n) => typeof index[n] === "function"));
  if (asLive) {
    check("NEXT_PUBLIC_USE_SAMPLE_DATA=false uses live", !index.usingSampleData && (await index.getStats().then(() => "ok", (er: Error) => er.message)) === "Not connected yet.");
  } else {
    check("default uses sample data", index.usingSampleData && JSON.stringify(await index.getStats()) === JSON.stringify(stats));
    const child = spawnSync(process.execPath, [...process.execArgv, process.argv[1], "--live-index"], {
      env: { ...process.env, NEXT_PUBLIC_USE_SAMPLE_DATA: "false" },
      encoding: "utf8",
    });
    const lines = (child.stdout || "").split("\n").filter((l) => l.includes("NEXT_PUBLIC_USE_SAMPLE_DATA=false"));
    check("NEXT_PUBLIC_USE_SAMPLE_DATA=false uses live", lines.some((l) => l.includes("  ok  ")), (child.stderr || lines.join("")).slice(0, 200));
  }

  console.log(`\n${passed} passed, ${failures.length} failed`);
  process.exit(failures.length ? 1 : 0);
}

main();
