// Scoring engine data source. Reads the files in data/engine/, written by
// `python -m scoring.export`. All of it is synthetic. Only lib/data may import it.
// Reasons and notes are fixed sentences filled in by scoring/notes.py. Help requests
// are made up by scoring/help_requests.py. scoreChange is how the survey score moved
// between two answers. Suggestions come from the fixed rules in scoring/suggest.py.
// Sentences are swapped for the AI rewording saved by scoring/ai_text.py, where
// there is one. There are no staff records yet, so those stay empty.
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
  ScoreHistory,
  ProductResult,
  ServiceRecord,
  ServiceUse,
  Stats,
  SurveyExcerpt,
} from "@/lib/types";

import aiTextFile from "@/data/engine/ai_text.json";
import answersFile from "@/data/engine/answers.json";
import helpFile from "@/data/engine/help.json";
import historyFile from "@/data/engine/history.json";
import membersFile from "@/data/engine/members.json";
import serviceRecordsFile from "@/data/engine/service_records.json";
import servicesFile from "@/data/engine/services.json";
import summaryFile from "@/data/engine/summary.json";

/** The date the scores were worked out for. */
export const asOf: string = membersFile.asOf;

type EngineRecord = Omit<MemberDetail, "recommendations">;

const records = membersFile.data as EngineRecord[];

const rewrites = aiTextFile.rewrites as Record<string, string | undefined>;

/** The saved rewording of a template sentence, or the sentence itself. */
function reword(text: string): string {
  return rewrites[text] ?? text;
}

/** The notes belong to the member panel only, so a board row leaves them out. */
function toRow(record: EngineRecord): MemberRow {
  const row = structuredClone(record) as Partial<EngineRecord>;
  delete row.transactionSummary;
  delete row.surveyNote;
  delete row.suggestions;
  delete row.surveyExcerpts;
  const reasonShort = reword(record.reasonShort);
  return {
    ...(row as Omit<EngineRecord, "transactionSummary" | "surveyNote" | "suggestions" | "surveyExcerpts">),
    scoreChange: record.scoreChange ?? null,
    reasonShort,
    ...(reasonShort !== record.reasonShort && { aiText: true }),
  };
}

export async function getStats(): Promise<Stats | null> {
  return { ...summaryFile.stats };
}

/** How many members carry each band tag. */
export async function getBandCounts(): Promise<{ fragile: number; watch: number; healthy: number }> {
  const count = (tag: string) => records.filter((r) => (r.tags as string[]).includes(tag)).length;
  return { fragile: count("Fragile"), watch: count("Watch"), healthy: count("Healthy") };
}

/** The figures behind each stat card. Shares are whole percents of all members. */
export async function getStatDetails() {
  const total = records.length;
  const share = (n: number) => (total === 0 ? 0 : Math.round((n / total) * 100));
  const { fragile, healthy } = await getBandCounts();
  const surveyed = records.filter((r) => r.basis !== "credit only").length;
  const oldAnswers = records.filter((r) => r.basis === "credit + old survey").length;
  return {
    total,
    fragileShare: share(fragile),
    healthyShare: share(healthy),
    surveyed,
    surveyedShare: share(surveyed),
    oldAnswers,
  };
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
  const transactionSummary = reword(record.transactionSummary);
  const surveyNote = reword(record.surveyNote);
  // In the panel the mark is about the two notes shown there, not the Board reason.
  const aiText = transactionSummary !== record.transactionSummary || surveyNote !== record.surveyNote;
  const suggestions = structuredClone(record.suggestions);
  // Missing until the export that writes them has been run.
  const surveyExcerpts = structuredClone(record.surveyExcerpts) as SurveyExcerpt[] | undefined;
  const held = serviceRecordsFile.data as Record<string, ServiceRecord[] | undefined>;
  const servicesOnRecord = structuredClone(held[record.id] ?? []);
  return {
    ...toRow(record), transactionSummary, surveyNote, recommendations: [], suggestions, surveyExcerpts,
    servicesOnRecord, aiText,
  };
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

/** Service use, most records first. The sample shape (getDidItWork) needs a matched effect. */
export async function getServiceUse(): Promise<ServiceUse[]> {
  return structuredClone(servicesFile.data);
}

/**
 * Monthly credit scores, from scoring/history.py. The survey score on each answer
 * comes from the export, and stays empty until an export has written it.
 */
export async function getScoreHistory(): Promise<ScoreHistory> {
  const answers = answersFile.data as Record<string, number | undefined>;
  return {
    months: [...historyFile.months],
    branch: structuredClone(historyFile.branch),
    members: historyFile.members.map((m) => ({
      memberId: m.memberId,
      name: m.name,
      scores: [...m.scores],
      surveys: m.surveys.map((s) => ({ date: s.date, score: answers[s.id] ?? null })),
      services: structuredClone(m.services),
    })),
  };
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
