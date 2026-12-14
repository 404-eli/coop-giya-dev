// Run with: npm run check:data
//
// Calls every function in lib/data and checks the results against lib/types.ts at
// run time: exact field names (nothing extra, nothing missing), value types, allowed
// words, and links between files. TypeScript checks the call signatures at build time.

import { spawnSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import * as live from "../lib/data/live";
import * as engine from "../lib/data/engine";
import { applyView, DEFAULT_VIEW, type BoardView } from "../lib/boardView";
import { formatTimeAgo } from "../lib/format";
import { applyChanges, NO_CHANGES } from "../lib/helpStore";
import * as sample from "../lib/data/sample";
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
  for (const k of ["fragileCount", "surveyedPct", "helpUnanswered", "healthyCount"]) field(x, k, isNum, "a number", p, e);
  field(x, "helpCount", (v) => v === null || isNum(v), "a number or null", p, e);
  for (const k of ["fragileChange", "surveyedChange", "healthyChange"]) field(x, k, isStr, "a string", p, e);
  return e;
}

const ROW_KEYS = ["id", "name", "occupation", "barangay", "tags", "scoreParts", "scoreChange", "lastSurveyDate", "reasonShort"];

// Scoring engine fields: allowed, not required.
const ENGINE_KEYS = ["overallScore", "creditScore", "surveyScore", "basis", "limitedHistory", "partDates", "aiText"];
const PART_KEYS = ["dayToDay", "resilience", "goals", "confidence"];
const orNull = (test: (x: unknown) => boolean) => (x: unknown) => x === null || test(x);

function vRow(x: unknown, p = "MemberRow", extra: string[] = []): string[] {
  const e: string[] = [];
  keys(x, [...ROW_KEYS, ...extra], p, e, ENGINE_KEYS);
  for (const k of ["id", "name", "occupation", "barangay", "reasonShort"]) field(x, k, isStr, "a string", p, e);
  field(x, "scoreChange", orNull(isNum), "null or a number", p, e);
  for (const k of ["overallScore", "creditScore"]) field(x, k, score, "a number from 0 to 100", p, e);
  field(x, "surveyScore", orNull(score), "null or a number from 0 to 100", p, e);
  field(x, "basis", oneOf("credit only", "credit + old survey", "credit + recent survey"), "a known basis", p, e);
  field(x, "limitedHistory", (v) => typeof v === "boolean", "true or false", p, e);
  if (isObj(x) && "partDates" in x) {
    keys(x.partDates, PART_KEYS, `${p}.partDates`, e);
    for (const k of PART_KEYS) field(x.partDates, k, orNull(isIsoDate), "null or an ISO date", `${p}.partDates`, e);
  }
  field(x, "lastSurveyDate", (v) => v === null || isIsoDate(v), "null or an ISO date", p, e);
  if (isObj(x)) {
    const tags = x.tags;
    if (!Array.isArray(tags) || !tags.every(oneOf("Fragile", "Watch", "Healthy", "Exposed", "Surveyed", "Estimated")) || new Set(tags).size !== tags.length)
      e.push(`${p}.tags should be a list of unique Fragile, Watch, Healthy, Exposed, Surveyed, or Estimated`);
    keys(x.scoreParts, PART_KEYS, `${p}.scoreParts`, e);
    for (const k of PART_KEYS) field(x.scoreParts, k, orNull(score), "null or a number from 0 to 100", `${p}.scoreParts`, e);
  }
  return e;
}

function vDetail(x: unknown, p = "MemberDetail"): string[] {
  const extra = ["transactionSummary", "surveyNote", "recommendations"];
  // Optional: only the engine data has suggestions.
  const e = vRow(x, p, [...extra, ...["suggestions", "surveyExcerpts", "servicesOnRecord"].filter((k) => isObj(x) && k in x)]);
  field(x, "transactionSummary", isStr, "a string", p, e);
  field(x, "surveyNote", isStr, "a string", p, e);
  const sugs = isObj(x) ? x.suggestions : undefined;
  const goodSuggestion = (s: unknown) =>
    isObj(s) && typeof s.serviceName === "string" && typeof s.reason === "string" && typeof s.fee === "number" && Object.keys(s).length === 3;
  if (sugs !== undefined && (!Array.isArray(sugs) || !sugs.every(goodSuggestion))) e.push(`${p}.suggestions should be a list of Suggestion`);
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

  console.log("\nThe scoring engine export");
  const engineBoard = await engine.getBoard();
  report("engine getBoard: MemberRow[]", each(engineBoard, vRow, "engine"));
  check("engine getBoard: 225 members, ids are unique", engineBoard.length === 225 && new Set(engineBoard.map((r) => r.id)).size === 225);
  const bandOf = (s: number) => (s < 60 ? "Fragile" : s < 80 ? "Watch" : "Healthy");
  check("engine: each member has the one tag that fits the overall score",
    engineBoard.every((r) => r.tags.length === 1 && r.tags[0] === bandOf(r.overallScore!)));
  check("engine: lowest overall score first",
    engineBoard.every((r, i) => i === 0 || engineBoard[i - 1].overallScore! <= r.overallScore!));
  // The template checks read the export itself, so AI rewording does not affect them.
  type Exported = MemberDetail & { basis: string; creditScore: number; surveyScore: number | null; overallScore: number };
  const noted = JSON.parse(readFileSync(join(process.cwd(), "data", "engine", "members.json"), "utf-8")).data as Exported[];
  const saved = JSON.parse(readFileSync(join(process.cwd(), "data", "engine", "ai_text.json"), "utf-8")).rewrites as Record<string, string>;
  const pairs = await Promise.all(noted.map(async (r) => ({ raw: r, panel: (await engine.getMember(r.id))! })));
  const numbers = (text: string) => (text.match(/\d[\d,]*(\.\d+)?/g) ?? []).map((n) => n.replace(/,/g, "")).join(" ");
  check("engine AI text: each sentence shown is the template or its saved rewording",
    pairs.every(({ raw, panel }) =>
      (["reasonShort", "transactionSummary", "surveyNote"] as const).every((f) => panel[f] === (saved[raw[f]] ?? raw[f]))));
  check("engine AI text: rewording keeps every number",
    Object.entries(saved).every(([from, to]) => numbers(from) === numbers(to)));
  check("engine AI text: rows and panels are marked exactly when their text was reworded",
    pairs.every(({ raw, panel }) =>
      Boolean(panel.aiText) === (panel.transactionSummary !== raw.transactionSummary || panel.surveyNote !== raw.surveyNote) &&
      engineBoard.find((r) => r.id === raw.id)!.aiText === (engineBoard.find((r) => r.id === raw.id)!.reasonShort !== raw.reasonShort || undefined)));
  console.log(`  note  ${Object.keys(saved).length} sentences have a saved AI rewording`);
  check("engine notes: every member has a reason that ends with the overall score",
    noted.every((d) => d.reasonShort.endsWith(`Overall ${d.overallScore}.`)));
  check("engine notes: every payment summary gives that member's score",
    noted.every((d) => d.transactionSummary.startsWith(`Payment and savings score is ${d.creditScore} out of 100.`)));
  check("engine notes: a survey note only where there is a survey, with that score",
    noted.every((d) => (d.basis === "credit only" ? d.surveyNote === "" : d.surveyNote.startsWith(`Survey score is ${d.surveyScore} out of 100.`))));
  check("engine: a blank part has no date, a scored part has one",
    engineBoard.every((r) => PART_KEYS.every((k) => (r.scoreParts[k as keyof MemberRow["scoreParts"]] === null) === (r.partDates![k as keyof MemberRow["scoreParts"]] === null))));
  check("engine: credit only means no survey score, parts, or date",
    engineBoard.every((r) => r.basis !== "credit only" || (r.surveyScore === null && r.lastSurveyDate === null && Object.values(r.scoreParts).every((v) => v === null))));
  const shown = (change: Partial<BoardView>) => applyView(engineBoard, { ...DEFAULT_VIEW, ...change });
  check("board view: starts on the 124 members with a survey", shown({}).length === 124);
  check("board view: survey choices add up", shown({ survey: "recent" }).length === 79 && shown({ survey: "old" }).length === 45 && shown({ survey: "credit" }).length === 101 && shown({ survey: "all" }).length === 225);
  check("board view: all 14 Fragile members with Everyone", shown({ survey: "all", bands: ["Fragile"] }).length === 14);
  check("board view: any part under 40 finds 48", shown({ survey: "all", lowPart: "any" }).length === 48);
  const byGoals = shown({ survey: "all", sort: "goals" }).map((r) => r.scoreParts.goals);
  check("board view: part sort is lowest first, blanks last",
    byGoals.every((v, i) => i === 0 || v === null || (byGoals[i - 1] !== null && byGoals[i - 1]! <= v)));
  const byNewest = shown({ survey: "all", sort: "newest" }).map((r) => r.lastSurveyDate);
  check("board view: newest survey first, blanks last",
    byNewest.every((v, i) => i === 0 || v === null || (byNewest[i - 1] !== null && byNewest[i - 1]! >= v)));
  check("board view: the data is left as it was", engineBoard[0].overallScore === (await engine.getBoard())[0].overallScore && engineBoard.length === 225);
  report("engine getMember: MemberDetail", vDetail(await engine.getMember("M080")));
  check("engine getMember: unknown id gives null", (await engine.getMember("m1")) === null);
  const engineStats = (await engine.getStats())!;
  const engineCoverage = await engine.getCoverage();
  report("engine getStats: Stats", vStats(engineStats));
  const tagged = (tag: string) => engineBoard.filter((r) => r.tags[0] === tag).length;
  const answered = engineBoard.filter((r) => r.basis !== "credit only");
  check("engine stats match the member records",
    engineStats.fragileCount === tagged("Fragile") && engineStats.healthyCount === tagged("Healthy") &&
    engineStats.surveyedPct === Math.round((100 * answered.length) / engineBoard.length));
  check("engine coverage matches the member records",
    engineCoverage.length === new Set(engineBoard.map((r) => r.barangay)).size &&
    engineCoverage.every((c) => {
      const here = engineBoard.filter((r) => r.barangay === c.barangay);
      return c.members === here.length && c.surveyedPct === Math.round((100 * answered.filter((r) => r.barangay === c.barangay).length) / here.length);
    }));
  const areaStats = await engine.getAreaStats();
  const points = await engine.getBarangayStats();
  const fragile = tagged("Fragile");
  check("engine map: region, province, and city each hold every member",
    ["region", "province", "city"].every((level) => {
      const rows = areaStats.filter((a) => a.level === level);
      return rows.reduce((n, a) => n + a.members, 0) === 225 && rows.reduce((n, a) => n + a.fragile, 0) === fragile;
    }));
  check("engine map: 7 barangays that add up to the member records",
    points.length === 7 && points.every((b) => {
      const here = engineBoard.filter((r) => r.barangay === b.barangay);
      return b.members === here.length && b.fragile === here.filter((r) => r.tags[0] === "Fragile").length;
    }));
  check("engine map: one branch, in the city with the members",
    (await engine.getBranches()).length === 1 && (await engine.getBranches())[0].cityPsgc === points[0].cityPsgc);
  const asked = await engine.getHelpRequests();
  report("engine getHelpRequests: HelpRequest[]", each(asked, vHelp, "help"));
  check("engine help: counts match the stat card",
    engineStats.helpCount === asked.length && engineStats.helpUnanswered === asked.filter((h) => h.status === "unanswered").length);
  check("engine help: name and barangay match the member",
    asked.every((h) => engineBoard.some((r) => r.id === h.memberId && r.name === h.name && r.barangay === h.barangay)));
  check("engine help: newest first, one per member",
    asked.every((h, i) => i === 0 || Date.parse(asked[i - 1].createdAt) >= Date.parse(h.createdAt)) &&
    new Set(asked.map((h) => h.memberId)).size === asked.length);
  const saysOverdue = (text: string) => /overdue/i.test(text) && !/no overdue/i.test(text);
  const uses = await engine.getServiceUse();
  const taken = readFileSync(join(process.cwd(), "data", "synthetic", "data", "services_availed.csv"), "utf-8").trim().split(/\r?\n/).length - 1;
  check("engine services: every availed record is counted once",
    uses.reduce((n, s) => n + s.active + s.completed + s.stopped, 0) === taken);
  check("engine services: a change is shown exactly when there is a record to compare",
    uses.every((s) => (s.savingsChange === null) === (s.comparedSavings === 0) && (s.onTimeChange === null) === (s.comparedPayments === 0)));
  check("engine services: nothing is compared that was not taken",
    uses.every((s) => s.comparedSavings <= s.active + s.completed + s.stopped && s.comparedPayments <= s.comparedSavings));
  type Quoted = MemberDetail & { basis: string };
  const quoted = (JSON.parse(readFileSync(join(process.cwd(), "data", "engine", "members.json"), "utf-8")).data as Quoted[])
    .filter((m) => m.surveyExcerpts !== undefined);
  if (quoted.length === 0) console.log("  note  no survey sentences yet: run python -m scoring.export");
  check("engine excerpts: each scored part has sentences, and their average is the score",
    quoted.every((m) => PART_KEYS.every((key) => {
      const mine = m.surveyExcerpts!.filter((e) => e.part === key);
      const value = m.scoreParts[key as keyof MemberRow["scoreParts"]];
      return value === null ? mine.length === 0
        : mine.length > 0 && Math.abs(mine.reduce((n, e) => n + e.rating, 0) / mine.length - value) <= 1;
    })));
  const reasonOf = (id: string) => engineBoard.find((r) => r.id === id)!.reasonShort;
  check("engine help: late payment and low savings requests match the member's figures",
    asked.filter((h) => h.topic === "Late payment").every((h) => saysOverdue(reasonOf(h.memberId))) &&
    asked.filter((h) => h.topic === "Low savings").every((h) => /savings cover under 1 month/i.test(reasonOf(h.memberId))));
  const moved = engineBoard.filter((r) => r.scoreChange !== null);
  check("engine survey change: whole numbers, only for surveyed members, at most 62",
    moved.length <= 62 && moved.every((r) => Number.isInteger(r.scoreChange) && r.basis !== "credit only"));
  const dropped = applyView(engineBoard.slice(), { ...DEFAULT_VIEW, survey: "all", sort: "drop" });
  check("board sort by drop: smallest change first, members without one last",
    dropped.every((r, i) => i === 0 || (r.scoreChange === null) || (dropped[i - 1].scoreChange !== null && dropped[i - 1].scoreChange! <= r.scoreChange)));
  console.log(`  note  ${moved.length} members have a survey change (0 until the export is run again)`);
  const panels = await Promise.all(engineBoard.map((r) => engine.getMember(r.id)));
  const all = panels.flatMap((m) => m?.suggestions?.map((s) => ({ ...s, reasonShort: m.reasonShort })) ?? []);
  const allowed = ["Debt Counselling", "Emergency Share Savings", "Financial Literacy Seminar", "Daily Savings", "MBA Insurance"];
  check("engine suggestions: every panel has a list of at most 3",
    panels.every((m) => Array.isArray(m?.suggestions) && m.suggestions.length <= 3));
  check("engine suggestions: only the approved services, each with a reason",
    all.length > 0 && all.every((s) => allowed.includes(s.serviceName) && s.reason !== "" && s.fee >= 0));
  check("engine suggestions: debt counselling only when something is overdue",
    all.filter((s) => s.serviceName === "Debt Counselling").every((s) => saysOverdue(s.reasonShort)));
  check("engine services on record: every record up to the as of date is in one panel",
    panels.reduce((n, m) => n + (m?.servicesOnRecord?.length ?? 0), 0) === taken);
  check("engine services on record: known status, and only active ones have no end date",
    panels.every((m) => m?.servicesOnRecord?.every((s) =>
      ["active", "completed", "stopped"].includes(s.status) && (s.status === "active") === (s.endDate === null))));
  check("engine board rows carry no service records", engineBoard.every((r) => !("servicesOnRecord" in r)));
  check("engine board rows carry no suggestions", engineBoard.every((r) => !("suggestions" in r)));
  check("engine board rows carry no survey sentences", engineBoard.every((r) => !("surveyExcerpts" in r)));
  const open = asked.find((h) => h.status === "unanswered")!;
  const after = applyChanges(asked, { answered: [open.id], added: [{ ...open, id: "local-1" }] });
  check("help changes: a logged request is listed first and a marked one reads answered",
    after.length === asked.length + 1 && after[0].id === "local-1" &&
    after.find((h) => h.id === open.id)!.status === "answered" && applyChanges(asked, NO_CHANGES).length === asked.length);

  console.log("\nScore history (Did it Work charts)");
  {
    const engine = await import("../lib/data/engine");
    const history = await engine.getScoreHistory();
    const last = history.months.length - 1;
    const board = new Map((await engine.getBoard()).map((m) => [m.id, m]));
    check("six months, ending at the as of month", history.months.length === 6 && engine.asOf.startsWith(history.months[last]));
    check("every member has one value per month", history.members.every((m) => m.scores.length === history.months.length));
    check("latest point equals the member's credit score", history.members.every((m) => m.scores[last] === board.get(m.memberId)!.creditScore));
    check("scores are empty or 0 to 100", history.members.every((m) => m.scores.every((v) => v === null || (v >= 0 && v <= 100))));
    const full = history.members.filter((m) => m.scores.every((v) => v !== null));
    check("branch line is the members with every month", history.branch.members === full.length);
    check("branch average matches the members", history.branch.average.every((v, i) =>
      Math.abs(v - full.reduce((sum, m) => sum + m.scores[i]!, 0) / full.length) < 0.051));
    check("survey scores are empty or 0 to 100", history.members.every((m) => m.surveys.every((s) => s.score === null || (s.score >= 0 && s.score <= 100))));
  }

  console.log("\nlib/data/index.ts follows the switch");
  const asLive = process.argv.includes("--live-index");
  const index = await import("../lib/data/index");
  const names = ["getStats", "getBoard", "getMember", "getHelpRequests", "getDidItWork", "getCoverage", "getAreaStats", "getBranches", "getBarangayStats"] as const;
  check("exports all 9 functions", names.every((n) => typeof index[n] === "function"));
  if (asLive) {
    check("NEXT_PUBLIC_USE_SAMPLE_DATA=false uses live", !index.usingSampleData && (await index.getStats().then(() => "ok", (er: Error) => er.message)) === "Not connected yet.");
  } else {
    check("default uses sample data", index.usingSampleData && JSON.stringify(await index.getStats()) === JSON.stringify(stats));
    const child = spawnSync(process.execPath, [...process.execArgv, process.argv[1], "--live-index"], {
      env: { ...process.env, NEXT_PUBLIC_USE_SAMPLE_DATA: "false", NEXT_PUBLIC_DATA_SOURCE: "" },
      encoding: "utf8",
    });
    const lines = (child.stdout || "").split("\n").filter((l) => l.includes("NEXT_PUBLIC_USE_SAMPLE_DATA=false"));
    check("NEXT_PUBLIC_USE_SAMPLE_DATA=false uses live", lines.some((l) => l.includes("  ok  ")), (child.stderr || lines.join("")).slice(0, 200));
  }

  console.log(`\n${passed} passed, ${failures.length} failed`);
  process.exit(failures.length ? 1 : 0);
}

main();
