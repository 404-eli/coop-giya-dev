// TO BE SETTLED LATER: the Supabase version. Until then every function throws.
// Keep these signatures the same as sample.ts.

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

function notConnected(): never {
  throw new Error("Not connected yet.");
}

export async function getStats(): Promise<Stats> {
  return notConnected();
}

export async function getBoard(): Promise<MemberRow[]> {
  return notConnected();
}

export async function getMember(id: string): Promise<MemberDetail | null> {
  void id;
  return notConnected();
}

export async function getHelpRequests(): Promise<HelpRequest[]> {
  return notConnected();
}

export async function getDidItWork(): Promise<{
  summary: DidItWorkSummary;
  products: ProductResult[];
}> {
  return notConnected();
}

export async function getCoverage(): Promise<CoverageRow[]> {
  return notConnected();
}

export async function getAreaStats(): Promise<AreaStat[]> {
  return notConnected();
}

export async function getBranches(): Promise<Branch[]> {
  return notConnected();
}

export async function getBarangayStats(): Promise<BarangayStat[]> {
  return notConnected();
}
