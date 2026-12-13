// Scoring engine data source. Reads the files in data/engine/, written by
// `python -m scoring.export`. All of it is synthetic. Only lib/data may import it.
// Reasons and notes are fixed sentences filled in by scoring/notes.py. Help requests
// are made up by scoring/help_requests.py. scoreChange is how the survey score moved
// between two answers. Suggestions come from the fixed rules in scoring/suggest.py.
// There are no staff records yet, so those stay empty.
// Nothing here is taken from the sample files.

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

import helpFile from "@/data/engine/help.json";
import membersFile from "@/data/engine/members.json";
import summaryFile from "@/data/engine/summary.json";

/** The date the scores were worked out for. */
export const asOf: string = membersFile.asOf;

type EngineRecord = Omit<MemberDetail, "recommendations">;

const records = membersFile.data as EngineRecord[];

/** The notes belong to the member panel only, so a board row leaves them out. */
function toRow(record: EngineRecord): MemberRow {
  const row = structuredClone(record) as Partial<EngineRecord>;
  delete row.transactionSummary;
  delete row.surveyNote;
  delete row.suggestions;
  return { ...(row as Omit<EngineRecord, "transactionSummary" | "surveyNote" | "suggestions">), scoreChange: record.scoreChange ?? null };
}

export async function getStats(): Promise<Stats | null> {
  return { ...summaryFile.stats };
}

/** Every member, lowest overall score first. Equal scores go by member id. */
export async function getBoard(): Promise<MemberRow[]> {
  return records
    .map(toRow)
    .sort((a, b) => a.overallScore! - b.overallScore! || a.id.localeCompare(b.id));
}

/** Returns null when there is no member with this id. */
export async function getMember(id: string): Promise<MemberDetail | null> {
  const record = records.find((r) => r.id === id);
  if (!record) return null;
  const { transactionSummary, surveyNote } = record;
  const suggestions = structuredClone(record.suggestions);
  return { ...toRow(record), transactionSummary, surveyNote, recommendations: [], suggestions };
}

/** Newest first. */
export async function getHelpRequests(): Promise<HelpRequest[]> {
  return structuredClone(helpFile.data) as HelpRequest[];
}

export async function getDidItWork(): Promise<{
  summary: DidItWorkSummary;
  products: ProductResult[];
}> {
  throw new Error("The scoring engine has no results for this yet.");
}

/** Lowest share surveyed first. */
export async function getCoverage(): Promise<CoverageRow[]> {
  return structuredClone(summaryFile.coverage);
}

export async function getAreaStats(): Promise<AreaStat[]> {
  return structuredClone(summaryFile.areaStats) as AreaStat[];
}

export async function getBranches(): Promise<Branch[]> {
  return structuredClone(summaryFile.branches);
}

export async function getBarangayStats(): Promise<BarangayStat[]> {
  return structuredClone(summaryFile.barangays);
}
