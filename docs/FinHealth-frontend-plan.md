# FinHealth Branch Dashboard: Front-End Plan

**Scope:** front end only. The backend, data schema, score derivation, and AI explanations are planned separately. Sections marked **To be settled later** hold their place in this plan.

**Status:** Draft · **Owner:** _TBD_ · **Target demo date:** _TBD_

---

## 1. Goal

Build every branch dashboard page in Next.js using **sample data**, so the front end is finished and demo-ready before the backend exists. When the backend is ready, only the data layer changes. No page is rebuilt.

**Reference:** the HTML and CSS prototype (`index.html`, `styles.css`, `app.js`, `ph-map-data.js`). This plan copies its look exactly.

## 2. Scope

| In scope (this plan) | Out of scope (settled later) |
| --- | --- |
| Next.js project setup and design system | Database schema and Supabase setup |
| All page layouts and components | Score derivation (the four parts, fragile flag, product effects) |
| Sample JSON data for every page | AI text ("What the transaction data shows," one-line reasons) |
| A data layer with a sample-data switch | Logins, branch access rules |
| The Philippines map, with area zoom and both views | Nightly jobs and data loading |
| Loading, empty, and error states | Settings, Payment, Accounts, and Help page content |
| Responsive layout and basic accessibility | Member app, SMS, and printed receipts |

---

## 3. Tech choices (front end)

| Need | Choice | Notes |
| --- | --- | --- |
| Framework | Next.js (App Router), TypeScript | |
| Styling | Tailwind CSS | Design tokens in section 4 go into the Tailwind config |
| Fonts | `next/font/google`: Lexend, Inter, Space Mono | Same as the prototype |
| Map | Leaflet through `react-leaflet` | Load it in the browser only (`dynamic(..., { ssr: false })`) |
| Map boundaries | `ph-map-data.js` from the prototype, saved as JSON in `public/geo/` | PSGC 3Q 2026, low resolution |
| Charts | Hand-drawn SVG sparklines, as in the prototype | No chart library needed yet |
| Icons | Inline SVG, matching the prototype's bar icon | Swap for a real icon set later if wanted |

---

## 4. Design system

These values come straight from the prototype's `styles.css`. Use these tokens everywhere. Don't type raw colors inside components.

### Colors

| Token | Hex | Used for |
| --- | --- | --- |
| `violet` | `#5359A8` | Side menu background, map member-count darkest steps |
| `violet-ink` | `#5B4BC4` | Active menu item, page subtitles, links |
| `violet-soft` | `#E6E5F6` | Soft buttons ("Book a visit," "Our branches") |
| `bg` | `#F7F7F8` | Page background and the active menu tab |
| `card` | `#FFFFFF` | Cards, panels, search bar |
| `ink` | `#1F2A37` | Main numbers and text |
| `ink-2` | `#2F3542` | Header and page titles |
| `muted` | `#6B7280` | Secondary text |
| `rule` | `#E7E7EA` | Dividers |
| `border` | `#D5D5D8` | Card and button borders |
| `track` | `#E8E7E1` | Empty part of bars |
| `good` | `#2E7D5B` | Rising good numbers, healthy scores, coverage bars |
| `warn` | `#C98A2E` | Middle scores, moderate confidence |
| `bad` | `#B23A2E` | Falling scores, fragile counts, low coverage |
| `card-shadow` | `0 1px 2px rgba(83,89,168,.06), 0 12px 28px -10px rgba(83,89,168,.22)` | Stat card shadow |
| `alert-bg` / `alert-ink` | `#F7E0DC` / `#A33A2D` | Red product alert box |
| `branch-dot` | `#F08A5D` | Branch markers on the map |

**Score colors** (score parts, the DRGC shape, and the bars in the member panel): under 40 is `bad`, 40 to 59 is `warn`, and 60 or more is `good`.

### Tags

| Tag | Background | Text |
| --- | --- | --- |
| Fragile | `#FBEBD3` | `#C98A2E` |
| Exposed | `#FBE1DF` | `#C24A3F` |
| Surveyed | `#E3F1E8` | `#3E8A60` |
| Estimated | `#ECECEA` | `#7A7A72` |
| Topic (Outside debt, Lost income, and others) | `#E4E9F4` | `#44558A` |
| Confidence: High / Moderate / Low | `#EAF4EE` / `#FBF1E2` / `#F1F1F0` | `#3E7F5E` / `#B48434` / `#7C7F84` |

### Map scales

| View | Five steps, light to dark | No members |
| --- | --- | --- |
| Fragile members | `#FDE7D8`, `#F9C3A3`, `#F29A73`, `#E0684A`, `#B23A2E` | `#E6E6EA` |
| Member count | `#E6E5F6`, `#C3C3EA`, `#9A9CD8`, `#6E73C0`, `#4A4F9C` | `#E6E6EA` |

### Type

| Use | Font | Size and weight |
| --- | --- | --- |
| Header greeting | Lexend | 26 px, regular |
| Page title | Lexend | 22 px, medium |
| Page subtitle | Lexend | 13.5 px, `violet-ink` |
| Menu items | Lexend | 14 px, medium |
| Stat card label | Space Mono | 14 px, bold, uppercase, wide letter spacing (0.18em) |
| Stat card number | Inter | 54 px, bold (42 px on Did it Work) |
| Stat card note | Space Mono | 14 px |
| Card titles | Inter | 18 px, semibold |
| Body and table text | Inter | 14 to 16 px |
| Table headers, dates, tags | Space Mono | 10 to 13 px, uppercase where labels |

### Shape and spacing

| Element | Corner radius | Other |
| --- | --- | --- |
| Side menu | 40 px (bottom right) | Width 250 px |
| Active menu tab | 26 px (left side), curved corners above and below | Background matches `bg` |
| Stat card | 36 px | Shadow `card-shadow` |
| List card | 40 px | 1 px `border` |
| Search bar | 10 px | Max width 680 px |
| Buttons and tags | 3 px | Buttons 44 px tall minimum |
| Map frame | 16 px | |
| Gaps | Stat cards 34 px apart. Page padding 48 to 60 px | |

---

## 5. Folder structure

```
app/
  layout.tsx                 fonts, side menu, header
  page.tsx                   redirects to /home
  home/page.tsx              map
  board/page.tsx             FinHealth Board (member panel opens on top)
  help/page.tsx              Asked for Help
  did-it-work/page.tsx
  coverage/page.tsx
  settings/page.tsx          placeholder
  payment/page.tsx           placeholder
  accounts/page.tsx          placeholder
  help-center/page.tsx       placeholder
components/
  layout/    Sidebar, Header, PageTitle
  ui/        StatCard, StatGrid, SearchBar, ListCard, Tag, Button, Toggle, EmptyState
  members/   MemberTable, ScoreShape, MemberDrawer
  help/      HelpRequestItem
  results/   ProductRow, Sparkline, AlertBanner
  coverage/  CoverageBar
  map/       PhilippinesMap, MapControls, MapSummary, MapLegend
lib/
  types.ts                   the data contract (section 7)
  data/index.ts              the only place pages get data from
  data/sample.ts             reads the sample JSON
  data/live.ts               TO BE SETTLED LATER: Supabase version
  format.ts                  numbers, pesos, "2 hours ago"
data/sample/                 one JSON file per page (section 7)
public/geo/                  regions.json, provinces.json, cities.json
```

---

## 6. Pages

Each page lists its parts and the sample data file it reads.

### 6.1 Shared layout (every page)

- **Side menu:** logo placeholder, Home, FinHealth Board, Asked for Help, Did it Work, Coverage, then a gap, then Settings, Payment, Accounts, and Help. The active item shows the curved white tab.
- **Header:** "Good Morning, {branch name}," avatar, branch dropdown, and notification bell.
- **Stat cards:** Fragile members, Surveyed users, Asked for help, and Healthy members, each with a note such as "▲ 38 since May." Data: `stats.json`.

### 6.2 Home

- Stat cards
- **Map card:**
  - Toggle between **Fragile members** and **Member count**
  - Region, province, and city dropdowns, linked so each one only lists areas inside the one above
  - "Whole country" and "Our branches" buttons, plus a clickable trail of area names (Philippines › Region › Province)
  - The map, where clicking an area zooms in one level, with branch markers
  - Side summary: area name, member count, fragile count and share, and the top areas one level down
  - Legend that matches the current view
- Data: `area-stats.json`, `branches.json`, and the boundary files in `public/geo/`

### 6.3 FinHealth Board

- Stat cards and search bar
- **Ranked list:** number, member (name, occupation, barangay, tags), DRGC shape, reason, change, and last survey date
- **Member panel** (opens from the right when a row is clicked):
  - Name, occupation, barangay, and tags
  - Four elements with bars
  - "What the transaction data shows" and the survey age note
  - Recommendations and what came of them
  - "Book a visit" and "Check benefits she can claim"
  - "Not available here" note
  - Closes with ×, the Escape key, or a click outside
- Data: `board.json`, `members/{id}.json`

### 6.4 Asked for Help

- Stat cards and search bar
- Unanswered and All filters
- One item per request: name, barangay, topic tag, time, the member's words, "Book a visit," and "Reply in the app"
- Data: `help.json`

### 6.5 Did it Work

- Its own four stat cards: members on a health-positive product, average score lift, loan losses avoided, and products dragging health down
- Search bar
- **Product table:** number, product (name, type, holders), effect against matched members, confidence tag, six-month sparkline, and note
- Red alert box for flagged products
- Data: `did-it-work.json`

### 6.6 Coverage

- Stat cards and search bar
- Legend, then one bar per barangay with member count and share surveyed. Shares under the cut-off show in red.
- Data: `coverage.json`

### 6.7 Settings, Payment, Accounts, and Help

**To be settled later.** For now each shows the page title and a "Not part of this prototype" card.

---

## 7. Data contract (front-end side)

The front end reads these fields and nothing else. Field names are a **first draft**. Change them here when the schema team settles theirs, and the type checker will point to every component that needs updating.

Source key: **Raw** comes from coop records, **Derived** from the score work, **AI** from the AI call, and **Staff** from staff input. The front end treats all of them the same and only displays them.

```ts
// lib/types.ts — draft contract

export type Stats = {
  fragileCount: number; fragileChange: string;          // Derived
  surveyedPct: number; surveyedChange: string;          // Derived
  helpCount: number; helpUnanswered: number;            // Raw
  healthyCount: number; healthyChange: string;          // Derived
};

export type ScoreParts = {                              // Derived, each 0 to 100
  dayToDay: number; resilience: number; goals: number; confidence: number;
};

export type MemberRow = {
  id: string; name: string; occupation: string; barangay: string;   // Raw
  tags: ('Fragile' | 'Exposed' | 'Surveyed' | 'Estimated')[];      // Derived
  scoreParts: ScoreParts;                                           // Derived
  scoreChange: number;                                              // Derived
  lastSurveyDate: string | null;                                    // Raw, ISO date
  reasonShort: string;                                              // AI
};

export type Recommendation = {
  date: string; productName: string;                                // Staff
  outcomeText: string; outcomeStatus: 'good' | 'bad' | 'pending';  // Staff
};

export type MemberDetail = MemberRow & {
  transactionSummary: string;                                       // AI
  surveyNote: string;                                               // Derived
  recommendations: Recommendation[];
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
```

**Sample files** in `data/sample/`: `stats.json`, `board.json`, `members/{id}.json`, `help.json`, `did-it-work.json`, `coverage.json`, `area-stats.json`, and `branches.json`. Copy the sample values from the prototype's `app.js`.

**To be settled later:** final field names, how dates are formatted from the database, and paging for long lists.

---

## 8. Data layer and the sample-data switch

Pages never import JSON directly. They call functions from `lib/data`:

```ts
// lib/data/index.ts
import * as sample from './sample';
import * as live from './live';

const useSample = process.env.NEXT_PUBLIC_USE_SAMPLE_DATA !== 'false';
const source = useSample ? sample : live;

export const getStats = source.getStats;
export const getBoard = source.getBoard;
export const getMember = source.getMember;
export const getHelpRequests = source.getHelpRequests;
export const getDidItWork = source.getDidItWork;
export const getCoverage = source.getCoverage;
export const getAreaStats = source.getAreaStats;
export const getBranches = source.getBranches;
```

- `sample.ts` returns the sample JSON, with a short delay so loading states can be seen.
- `live.ts` is **to be settled later**. Until then each function throws "Not connected yet."
- Keep `NEXT_PUBLIC_USE_SAMPLE_DATA=true` until the backend is ready.
- Every page shows "Sample data" in small text while the switch is on.

---

## 9. States every page must handle

| State | What shows |
| --- | --- |
| Loading | Grey placeholder shapes the size of the cards and rows |
| Empty | A plain line, such as "No unanswered requests" or "No members in this area" |
| Error | "Couldn't load this. Try again," with a retry button |
| Missing AI text | "Explanation not ready yet" in muted text, never a blank space |
| Missing survey | The Estimated tag and "No survey on file" |

---

## 10. Build order

| Step | Work | Done when | Owner | Target |
| --- | --- | --- | --- | --- |
| 1 | Project setup: Next.js, Tailwind tokens, fonts, folder structure | `npm run dev` shows a blank page in the right fonts and colors | _TBD_ | _TBD_ |
| 2 | Layout: side menu with curved tab, header, page title | Clicking menu items changes pages, with the right tab active | _TBD_ | _TBD_ |
| 3 | Shared parts: StatCard, SearchBar, ListCard, Tag, Button, Toggle | Each matches the prototype side by side | _TBD_ | _TBD_ |
| 4 | Types, sample JSON, and data layer | Every page's data loads through `lib/data` | _TBD_ | _TBD_ |
| 5 | FinHealth Board and member panel | Rows open the right member. The panel closes three ways | _TBD_ | _TBD_ |
| 6 | Asked for Help | Filters switch between Unanswered and All | _TBD_ | _TBD_ |
| 7 | Coverage | Bars and red low-coverage labels match the data | _TBD_ | _TBD_ |
| 8 | Did it Work | Sparklines, confidence tags, and the alert box match the prototype | _TBD_ | _TBD_ |
| 9 | Home map | Zooms region › province › city by dropdown and click. Both views and the summary update | _TBD_ | _TBD_ |
| 10 | States, phone and tablet layouts, keyboard use | Section 9 states shown. Works at 360 px wide. Rows and panel work by keyboard | _TBD_ | _TBD_ |
| 11 | Demo polish | Full walkthrough runs with no console errors | _TBD_ | _TBD_ |

Steps 5 to 9 can run in parallel once step 4 is done.

---

## 11. Definition of done (front end)

- [ ] Every page matches the prototype's colors, fonts, and spacing
- [ ] All data comes through `lib/data`. No component imports JSON
- [ ] No raw hex colors inside components. Only tokens
- [ ] Loading, empty, error, and missing-AI states all exist
- [ ] Works on a 360 px phone screen and a 1440 px laptop screen
- [ ] All buttons and rows work by keyboard, with a visible focus ring
- [ ] "Sample data" label shows while the switch is on
- [ ] Map boundary credit shown: NAMRIA and PSA, through OCHA COD-AB (CC BY-IGO)

---

## 12. To be settled later

These are outside this plan. Each has a slot so it can be added without reworking the front end.

| Topic | Front-end slot waiting for it |
| --- | --- |
| Database schema | `lib/types.ts` field names |
| Supabase connection | `lib/data/live.ts` |
| Score derivation | `scoreParts`, `scoreChange`, `tags`, product effects |
| AI explanations | `reasonShort`, `transactionSummary`, product `note` |
| Logins and branch access | Header branch dropdown, a login page under `app/(auth)/` |
| Settings, Payment, Accounts, and Help pages | Placeholder pages already in the menu |
| Actions such as "Book a visit" and "Reply in the app" | Buttons exist. Click handlers do nothing yet |
| Manager dashboard (all branches) | Branch dropdown in the header |
| Member check-in or survey entry | _Add a page and menu item when decided_ |
| Notifications | Bell icon in the header |

## 13. Open questions

- Who owns each build step? (section 10)
- Target date for the demo?
- Should "Healthy members" stay a count, or become a share like "Surveyed users"?
- Should the logo placeholder be replaced before the demo?