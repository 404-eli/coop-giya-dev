@AGENTS.md

# FinHealth Branch Dashboard (front end)

Next.js front end (project folder: `coop_giya`) for a cooperative branch dashboard that tracks member financial health. Partner: Tagum Cooperative. This repo is **front end only**, running on **sample data**. The backend, scores, and AI text come later.

Full plan: `docs/FinHealth-frontend-plan.md`. Read it before starting any step.
Visual reference: `reference/` holds the HTML and CSS prototype (`index.html`, `styles.css`, `app.js`, `ph-map-data.js`). Match it exactly. `reference/` is for reading only: never import from it or move it into `public/`.
AGENTS.md (loaded above) came with the Next.js project. Follow it for Next.js specifics. Where it conflicts with this file, this file wins.

## Stack

- Next.js (App Router), TypeScript (strict), Tailwind CSS
- Fonts through `next/font/google`: Lexend, Inter, Space Mono
- Map: Leaflet through `react-leaflet`, loaded with `dynamic(..., { ssr: false })`
- Charts: hand-drawn SVG, no chart library

## Commands

- `npm run dev`: start locally
- `npm run build`: must pass before any step is called done
- `npm run lint` and `npx tsc --noEmit`: must pass with no errors

## Rules

### Design
- Use only the design tokens from section 4 of the plan, defined in the `@theme` block of `app/globals.css` (Tailwind v4) or in `tailwind.config.ts` (Tailwind v3). **Never write raw hex colors in components.**
- Score colors: under 40 `bad`, 40 to 59 `warn`, 60 or more `good`. Use the helper in `lib/format.ts`. Don't repeat the logic.
- Copy spacing, corner radius, and shadows from `reference/styles.css`. When unsure, the prototype wins.

### Data
- Pages and components get data **only** through `lib/data` functions. Never import JSON directly.
- Types in `lib/types.ts` are the contract. **Don't add, rename, or remove fields without asking.**
- Never calculate scores, tags, or explanations in the front end. Only display the fields.
- Sample data lives in `data/sample/`. Copy values from `reference/app.js`.
- `lib/data/live.ts` stays a stub that throws "Not connected yet." Don't connect Supabase.

### Components
- Server components by default. Use `'use client'` only for the map, the member panel, toggles, filters, and dropdowns.
- One component per file, in the folders listed in section 5 of the plan.
- Every page handles loading, empty, error, and missing-AI-text states (section 9 of the plan).

### Accessibility
- Buttons and clickable rows work by keyboard. Focus rings stay visible.
- The member panel closes with ×, Escape, or a click outside, and returns focus to the row.
- Buttons are at least 44 px tall.

### Out of scope: don't build
Supabase, logins, score derivation, AI calls from the website, or any content for the Settings, Payment, Accounts, and Help pages. If a task seems to need one of these, stop and ask.

### AI-written text (agreed 13 Dec 2026)
`python -m scoring.ai_text` rewords the template sentences ahead of time with Gemini and saves them in `data/engine/ai_text.json`. The website only reads that file. A rewording is used only if it passes the script's checks. Keys stay in `.env.local`, never in the code or with a `NEXT_PUBLIC_` name.

## Working style

- Do one build step at a time (section 10 of the plan). Make a plan first, then build.
- Show a short summary of the files changed when done.
- After each step: run build, lint, and type check, then compare the page with the prototype.
- Plain words in user-facing text. Oxford commas.