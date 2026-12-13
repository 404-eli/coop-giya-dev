// The only place pages and components get data from.
// NEXT_PUBLIC_DATA_SOURCE=engine reads the scoring engine's export. Otherwise,
// NEXT_PUBLIC_USE_SAMPLE_DATA=false switches to the live source.

import type { Stats } from "@/lib/types";

import * as engine from "./engine";
import * as live from "./live";
import * as sample from "./sample";

/** True while the scoring engine's export is on. Pages show a synthetic data label then. */
export const usingEngineData = process.env.NEXT_PUBLIC_DATA_SOURCE === "engine";

/** True while the sample data is on. Pages show a small "Sample data" label then. */
export const usingSampleData = !usingEngineData && process.env.NEXT_PUBLIC_USE_SAMPLE_DATA !== "false";

export const engineAsOf = engine.asOf;

const source = usingEngineData ? engine : usingSampleData ? sample : live;

/** null when the source has no branch figures. The stat cards are left out then. */
export const getStats: () => Promise<Stats | null> = source.getStats;
export const getBoard = source.getBoard;
export const getMember = source.getMember;
export const getHelpRequests = source.getHelpRequests;
export const getDidItWork = source.getDidItWork;
/** Only the engine has this. Pages ask for it when usingEngineData is true. */
export const getServiceUse = engine.getServiceUse;
export const getScoreHistory = engine.getScoreHistory;
/** Made up product results, shown beside engine data only under an "Example" label. */
export const getExampleProducts = async () => (await sample.getDidItWork()).products;
export const getBandCounts = engine.getBandCounts;
export const getStatDetails = engine.getStatDetails;
export const getCoverage = source.getCoverage;
export const getAreaStats = source.getAreaStats;
export const getBranches = source.getBranches;
export const getBarangayStats = source.getBarangayStats;
