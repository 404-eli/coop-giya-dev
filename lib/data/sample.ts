// Sample data source. Reads the JSON in data/sample/ and answers after a short
// delay so loading states can be seen. Only lib/data may import these files.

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

// Each call gets its own copy, so a caller can't change the sample for the next one.
async function respond<T>(data: unknown): Promise<T> {
  await wait();
  return structuredClone(data) as T;
}

// One file per member, as in section 7. Add a line here when you add a file.
const MEMBER_FILES = new Map<string, { data: unknown }>([
  ["m1", m1],
  ["m2", m2],
  ["m3", m3],
  ["m4", m4],
  ["m5", m5],
]);

export function getStats(): Promise<Stats> {
  return respond<Stats>(statsFile.data);
}

export function getBoard(): Promise<MemberRow[]> {
  return respond<MemberRow[]>(boardFile.data);
}

/** Returns null when there is no member with this id. */
export async function getMember(id: string): Promise<MemberDetail | null> {
  const file = MEMBER_FILES.get(id);
  if (!file) {
    await wait();
    return null;
  }
  return respond<MemberDetail>(file.data);
}

export async function getHelpRequests(): Promise<HelpRequest[]> {
  // The sample times are fixed in the file. Shift them so the newest request
  // always reads "2 hours ago", as in the prototype, whenever the demo runs.
  const shift = Date.now() - new Date(helpFile.asOf).getTime();
  const requests = await respond<HelpRequest[]>(helpFile.data);
  return requests.map((request) => ({
    ...request,
    createdAt: new Date(new Date(request.createdAt).getTime() + shift).toISOString(),
  }));
}

export function getDidItWork(): Promise<{
  summary: DidItWorkSummary;
  products: ProductResult[];
}> {
  return respond(didItWorkFile.data);
}

export function getCoverage(): Promise<CoverageRow[]> {
  return respond<CoverageRow[]>(coverageFile.data);
}

export function getAreaStats(): Promise<AreaStat[]> {
  return respond<AreaStat[]>(areaStatsFile.data);
}

export function getBranches(): Promise<Branch[]> {
  return respond<Branch[]>(branchesFile.data);
}

/** The sample data has no barangay points. */
export function getBarangayStats(): Promise<BarangayStat[]> {
  return respond<BarangayStat[]>([]);
}
