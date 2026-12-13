// Sample data source. Reads the JSON in data/sample/ and answers after a short
// delay so loading states can be seen. Only lib/data may import these files.

import { headers } from "next/headers";

import type {
  AreaStat,
  BarangayStat,
  Branch,
  CoverageRow,
  DidItWorkSummary,
  HelpRequest,
  MemberDetail,
  MemberRow,
  ProductResult,
  Stats,
} from "@/lib/types";

import areaStatsFile from "@/data/sample/area-stats.json";
import boardFile from "@/data/sample/board.json";
import branchesFile from "@/data/sample/branches.json";
import coverageFile from "@/data/sample/coverage.json";
import didItWorkFile from "@/data/sample/did-it-work.json";
import helpFile from "@/data/sample/help.json";
import m1 from "@/data/sample/members/m1.json";
import m2 from "@/data/sample/members/m2.json";
import m3 from "@/data/sample/members/m3.json";
import m4 from "@/data/sample/members/m4.json";
import m5 from "@/data/sample/members/m5.json";
import statsFile from "@/data/sample/stats.json";

const DELAY_MS = 300;

const wait = () => new Promise<void>((resolve) => setTimeout(resolve, DELAY_MS));

// ---------- Test states: add ?state=loading, empty, error, or missing to any page's address ----------
//
// For looking at the states in section 9 of the plan without changing any data file.
// The address is only visible to the root proxy.ts, which copies it into a request
// header. This file reads that header and nothing else does. A page opened without
// ?state= behaves normally. Nothing here applies to live data.
//
//   loading  the answer comes after LOADING_DELAY_MS, so the grey placeholders stay up
//   empty    every list is empty and every count is zero
//   error    every function fails
//   missing  AI text, survey dates, and request messages are blank, and the Estimated tag replaces Surveyed

const STATE_HEADER = "x-sample-state";
const SAMPLE_STATES = ["loading", "empty", "error", "missing"] as const;
type SampleState = (typeof SAMPLE_STATES)[number];

const LOADING_DELAY_MS = 20_000;

async function currentState(): Promise<SampleState | null> {
  try {
    const value = (await headers()).get(STATE_HEADER);
    return SAMPLE_STATES.find((state) => state === value) ?? null;
  } catch {
    // Called outside a request, such as the check:data script. There is no address to read.
    return null;
  }
}

type Variants<T> = {
  /** What the function returns in the empty state. */
  empty: unknown;
  /** Blanks the AI text and survey dates in a copy of the data. Leave out when there is none. */
  missing?: (copy: T) => T;
};

// Each call gets its own copy, so a caller can't change the sample for the next one.
async function respond<T>(data: unknown, variants: Variants<T>): Promise<T> {
  const state = await currentState();
  if (state === "loading") await new Promise<void>((resolve) => setTimeout(resolve, LOADING_DELAY_MS));
  await wait();
  if (state === "error") throw new Error("Sample data: state=error asked for a failure.");
  if (state === "empty") return structuredClone(variants.empty) as T;
  const copy = structuredClone(data) as T;
  return state === "missing" && variants.missing ? variants.missing(copy) : copy;
}

/** The survey fields of a member who has not been surveyed: no date, and Estimated in place of Surveyed. */
function unsurveyed<R extends { tags: MemberRow["tags"]; lastSurveyDate: string | null }>(row: R): R {
  return {
    ...row,
    lastSurveyDate: null,
    tags: row.tags.map((tag) => (tag === "Surveyed" ? "Estimated" : tag)),
  };
}

// One file per member, as in section 7. Add a line here when you add a file.
const MEMBER_FILES = new Map<string, { data: unknown }>([
  ["m1", m1],
  ["m2", m2],
  ["m3", m3],
  ["m4", m4],
  ["m5", m5],
]);

const EMPTY_STATS: Stats = {
  fragileCount: 0,
  fragileChange: "",
  surveyedPct: 0,
  surveyedChange: "",
  helpCount: 0,
  helpUnanswered: 0,
  healthyCount: 0,
  healthyChange: "",
};

export function getStats(): Promise<Stats> {
  return respond<Stats>(statsFile.data, { empty: EMPTY_STATS });
}

export function getBoard(): Promise<MemberRow[]> {
  return respond<MemberRow[]>(boardFile.data, {
    empty: [],
    missing: (rows) => rows.map((row) => ({ ...unsurveyed(row), reasonShort: "" })),
  });
}

/** Returns null when there is no member with this id. */
export async function getMember(id: string): Promise<MemberDetail | null> {
  const file = MEMBER_FILES.get(id);
  if (!file) {
    // Still honors ?state=error and ?state=loading, so the panel's states can be seen too.
    return respond<MemberDetail | null>(null, { empty: null });
  }
  return respond<MemberDetail | null>(file.data, {
    empty: null,
    missing: (member) =>
      member && { ...unsurveyed(member), reasonShort: "", transactionSummary: "", surveyNote: "" },
  });
}

export async function getHelpRequests(): Promise<HelpRequest[]> {
  // The sample times are fixed in the file. Shift them so the newest request
  // always reads "2 hours ago", as in the prototype, whenever the demo runs.
  const shift = Date.now() - new Date(helpFile.asOf).getTime();
  const requests = await respond<HelpRequest[]>(helpFile.data, {
    empty: [],
    missing: (list) => list.map((request) => ({ ...request, message: "" })),
  });
  return requests.map((request) => ({
    ...request,
    createdAt: new Date(new Date(request.createdAt).getTime() + shift).toISOString(),
  }));
}

type DidItWorkResult = { summary: DidItWorkSummary; products: ProductResult[] };

export function getDidItWork(): Promise<DidItWorkResult> {
  return respond<DidItWorkResult>(didItWorkFile.data, {
    empty: {
      summary: {
        membersOnPositive: 0,
        membersOnPositivePct: 0,
        avgLift: 0,
        avgLiftChange: 0,
        lossesAvoided: 0,
        productsDragging: 0,
      },
      products: [],
    },
    missing: (result) => ({
      ...result,
      products: result.products.map((product) => ({
        ...product,
        note: "",
        flagged: product.flagged && { ...product.flagged, text: "" },
      })),
    }),
  });
}

export function getCoverage(): Promise<CoverageRow[]> {
  return respond<CoverageRow[]>(coverageFile.data, { empty: [] });
}

export function getAreaStats(): Promise<AreaStat[]> {
  return respond<AreaStat[]>(areaStatsFile.data, { empty: [] });
}

export function getBranches(): Promise<Branch[]> {
  return respond<Branch[]>(branchesFile.data, { empty: [] });
}

/** The sample data has no barangay points. */
export function getBarangayStats(): Promise<BarangayStat[]> {
  return respond<BarangayStat[]>([], { empty: [] });
}
