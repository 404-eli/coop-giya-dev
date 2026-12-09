// The only place pages and components get data from.
// NEXT_PUBLIC_USE_SAMPLE_DATA=false switches to the live source.

import * as live from "./live";
import * as sample from "./sample";

/** True while the sample data is on. Pages show a small "Sample data" label then. */
export const usingSampleData = process.env.NEXT_PUBLIC_USE_SAMPLE_DATA !== "false";

const source = usingSampleData ? sample : live;

export const getStats = source.getStats;
export const getBoard = source.getBoard;
export const getMember = source.getMember;
export const getHelpRequests = source.getHelpRequests;
export const getDidItWork = source.getDidItWork;
export const getCoverage = source.getCoverage;
export const getAreaStats = source.getAreaStats;
export const getBranches = source.getBranches;
