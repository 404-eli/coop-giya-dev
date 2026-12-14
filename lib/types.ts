// lib/types.ts — draft contract

export type Stats = {
  fragileCount: number; fragileChange: string;          // Derived
  surveyedPct: number; surveyedChange: string;          // Derived
  helpCount: number | null; helpUnanswered: number;     // Raw. null: not tracked
  healthyCount: number; healthyChange: string;          // Derived
};

export type ScoreParts = {                              // Derived, each 0 to 100. null: not mentioned
  dayToDay: number | null; resilience: number | null;
  goals: number | null; confidence: number | null;
};

export type Basis = 'credit only' | 'credit + old survey' | 'credit + recent survey';

export type MemberRow = {
  id: string; name: string; occupation: string; barangay: string;   // Raw
  tags: ('Fragile' | 'Watch' | 'Healthy' | 'Exposed' | 'Surveyed' | 'Estimated')[];      // Derived
  scoreParts: ScoreParts;                                           // Derived
  scoreChange: number | null;                                       // Derived. null: no history
  lastSurveyDate: string | null;                                    // Raw, ISO date
  reasonShort: string;                                              // AI

  // Scoring engine fields. Sample data leaves them out.
  overallScore?: number; creditScore?: number;                      // Derived, 0 to 100
  surveyScore?: number | null;                                      // Derived, null: no survey
  basis?: Basis;                                                    // Derived
  limitedHistory?: boolean;                                         // Derived
  partDates?: Record<keyof ScoreParts, string | null>;              // Raw, ISO dates
  aiText?: boolean;                                                 // true: the text shown was reworded by AI
};

export type Recommendation = {
  date: string; productName: string;                                // Staff
  outcomeText: string; outcomeStatus: 'good' | 'bad' | 'pending';  // Staff
};

export type Suggestion = {
  serviceName: string; reason: string; fee: number;                 // Derived: fixed rules
};

// A service the member has taken, from the coop's records.
export type ServiceRecord = {
  serviceName: string; startDate: string; endDate: string | null;  // Raw, ISO dates
  status: 'active' | 'completed' | 'stopped';                     // Raw
  remarks: string | null;                                         // Raw
};

export type MemberDetail = MemberRow & {
  transactionSummary: string;                                       // AI
  surveyNote: string;                                               // Derived
  recommendations: Recommendation[];
  suggestions?: Suggestion[];                                       // Derived: not in the sample
  surveyExcerpts?: SurveyExcerpt[];                                 // engine only
  servicesOnRecord?: ServiceRecord[];                               // engine only, newest first
};

export type HelpRequest = {
  id: string; memberId: string; name: string; barangay: string;     // Raw
  topic: string; message: string; createdAt: string;                // Raw
  status: 'unanswered' | 'answered';                                // Staff
};

export type ProductResult = {
  id: string; name: string; type: string; holders: number;          // Raw
  effectMatched: number; effectRaw: number;                         // Derived
  confidence: 'High' | 'Moderate' | 'Low';                          // Derived
  trend: { takers: number[]; matched: number[]; months: string[] }; // Derived
  note: string;                                                     // AI or Staff
  flagged?: { text: string; date: string; referredTo: string };     // Derived and Staff
};

export type DidItWorkSummary = {
  membersOnPositive: number; membersOnPositivePct: number;
  avgLift: number; avgLiftChange: number;
  lossesAvoided: number; productsDragging: number;               // all Derived
};

// Scoring engine only, written by scoring/services.py. Counts are records.
export type ServiceUse = {
  serviceName: string; active: number; completed: number; stopped: number;  // Raw
  comparedSavings: number; savingsChange: number | null;            // Derived, PHP. null: none to compare
  comparedPayments: number; onTimeChange: number | null;            // Derived, percentage points
};

// Scoring engine only. One sentence from a survey answer, behind one of the four parts.
export type SurveyExcerpt = {
  part: keyof ScoreParts; text: string; date: string;               // Raw, ISO date
  rating: number;                                                   // Derived, 0 to 100
};

// Scoring engine only. Month-end history behind the Did it Work charts.
export type MemberHistory = {
  memberId: string; name: string;                                  // Raw
  scores: (number | null)[];          // Derived, credit score per month. null: too little history
  surveys: { date: string; score: number | null }[];    // date Raw. score Derived, null: not available
  services: { name: string; date: string }[];                      // Raw
};

export type ScoreHistory = {
  months: string[];                                      // "2026-06"
  branch: {                                              // one fixed group of members
    members: number; average: number[];                  // Derived
    servicesStarted: number[];                           // Derived
  };
  members: MemberHistory[];
};

export type CoverageRow = {
  barangay: string; members: number;                              // Raw
  surveyedPct: number;                                            // Derived
};

export type AreaStat = {
  psgc: number; level: 'region' | 'province' | 'city';            // Raw
  members: number;                                                // Raw
  fragile: number;                                                // Derived
};

export type Branch = { name: string; cityPsgc: number };          // Raw

export type BarangayStat = {
  barangay: string; cityPsgc: number;                             // Raw
  latitude: number; longitude: number;                            // Raw
  members: number;                                                // Raw
  fragile: number;                                                // Derived
};
