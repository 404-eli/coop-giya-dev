# FinHealth Branch Dashboard

The front end of a dashboard that shows a cooperative branch how healthy its members' finances are. The partner is Tagum Cooperative. It runs on **sample data** only. The backend, the scores, and the AI text come later.

Built with Next.js (App Router), TypeScript, and Tailwind CSS. The map uses Leaflet. Charts are drawn by hand in SVG.

## How to run it

You need Node.js 20 or newer.

```bash
npm install
cp .env.example .env.local   # skip this if .env.local already exists
npm run dev                  # open http://localhost:3000
```

Other commands:

| Command | What it does |
| --- | --- |
| `npm run build` | Makes the production build. |
| `npm start` | Runs the production build. Run `npm run build` first. |
| `npm run lint` | Checks the code style. |
| `npx tsc --noEmit` | Checks the types. |
| `npm run check:data` | Calls every data function and checks the results against `lib/types.ts`. |

## The sample-data switch

`.env.local` holds one switch:

```
NEXT_PUBLIC_USE_SAMPLE_DATA=true
```

- `true` (or not set): the pages read the sample files in `data/sample/`, after a short 300 ms delay. A small "Sample data" label shows at the bottom of every page.
- `false`: the pages use `lib/data/live.ts`, which isn't connected yet, so every page shows its error screen.

Restart the dev server after you change it.

To see the loading, empty, error, and missing-text screens while the switch is on, add a query to any data page:

- `/board?state=loading`
- `/board?state=empty`
- `/board?state=error`
- `/board?state=missing` (blank AI text and no survey date)

## Where the backend connects later

Every page and component gets its data through the functions in `lib/data/` and nowhere else. Nothing imports the JSON directly.

- [lib/data/index.ts](lib/data/index.ts) picks the source from the switch above.
- [lib/data/sample.ts](lib/data/sample.ts) is the sample source.
- **[lib/data/live.ts](lib/data/live.ts) is where the backend connects.** It has the same functions as `sample.ts`, and each one throws "Not connected yet." Fill them in with the real calls, keeping the same names and return types.
- [lib/types.ts](lib/types.ts) is the contract. The backend returns these shapes, and the front end only displays the fields. It never works out scores, tags, or explanations.

## Map boundaries

The map boundary files are in `public/geo/`. They are map shapes, not member data, so `lib/geo.ts` loads them separately. The credit under the map reads: NAMRIA and PSA, through OCHA COD-AB (CC BY-IGO).

## Not built yet

Logins, score derivation, AI calls, the "Book a visit" and "Reply in the app" actions, and the content of the Settings, Payment, Accounts, and Help pages.

## More

- The full plan is in [docs/FinHealth-frontend-plan.md](docs/FinHealth-frontend-plan.md).
- `reference/` holds the HTML prototype the design follows. It is for reading only.
