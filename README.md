# Mend — ACL Prehab → Surgery → Rehab Tracker

A mobile-first, installable PWA that follows the full ACL injury journey — prehab, surgery day, and phase-gated post-op rehab — in one continuous timeline.

## Stack

- React + TypeScript + Vite
- Tailwind CSS v4 for styling
- Dexie (IndexedDB) for local-first, offline storage — no backend required
- `dexie-react-hooks` for reactive queries
- React Router for navigation
- Recharts for trend charts
- `vite-plugin-pwa` for the installable, offline-first service worker

## Getting started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## What's included

- **Onboarding wizard** — injury/surgery dates, rules-based phase-placement questions, confirm/override starting phase
- **Dashboard** — day count, current phase, streak, rotating motivational quote, visual phase strip, quick-log shortcuts, today's combined plan, LSI summary cards
- **Workout plans** — create routines with ordered exercises and sets/reps/hold/weight overrides, schedule by day-of-week / every day / n-times-per-week, multiple plans combine on overlapping days
- **Exercise library** — full custom-exercise CRUD (type, phase tags, defaults, equipment, physio notes, reference link, demo image/video/GIF upload or URL), plus a small built-in phase-tagged starter library
- **Session logging** — run today's combined plan exercise-by-exercise with sets/reps/weight/RPE/notes, or log ad-hoc extras outside any plan
- **Daily metrics** — pain (0–10), swelling (subjective scale or circumference cm), ROM (flexion/extension)
- **Strength & LSI** — per-test injured/uninjured entry with instant Limb Symmetry Index calculation, editable test types and configurable red/amber/green thresholds
- **Phase detail** — entry/exit criteria checklists that log milestones, manual phase override at any time
- **Trends** — phase-filterable charts for pain, ROM, and per-test LSI trends (plus raw uninjured-leg trend), weekly adherence per plan
- **Timeline** — full prehab → return-to-sport journey with milestones
- **CSV import** — historical log migration and bulk exercise-list setup, with a preview/validation step before committing (additive only)
- **Export** — CSV report and a print-friendly report page (save as PDF) for physio appointments, for any date range
- **Editable protocol** — phase names, timing, focus and exit criteria can all be edited in Settings to match a real surgeon/physio protocol

## Data model

Everything is local-first in IndexedDB (see `src/db/types.ts` and `src/db/db.ts`). The schema is intentionally structured as a single-user profile so a login/sync layer could be added later without a rebuild.
