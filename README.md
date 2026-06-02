# CPPS Recovery Tracker

A daily habit + symptom tracker built around a chronic pelvic pain recovery protocol. Mobile-first, offline-first, local-only — your data never leaves your device.

[![Live](https://img.shields.io/badge/live-cpps--tracker.vercel.app-amber)](https://cpps-tracker.vercel.app)
[![Built with Vite](https://img.shields.io/badge/vite-5-blueviolet)](https://vitejs.dev)
[![React 18](https://img.shields.io/badge/react-18-61dafb)](https://react.dev)

## What it does

- **Today** — a daily checklist scoped to the current phase (Downregulate → Rebuild → Consolidate). Morning routine, training block, work-time movement breaks, evening wind-down.
- **Log** — symptom journaling: sitting pain (0–10), tightness, sleep, post-session response, free-text notes.
- **Progress** — pain trend, weight progression, MFR consistency, time-under-tension, sleep, streak heatmap, and a phase-gate readiness check.
- **Settings** — appearance (5 accent themes × dark/light), starter companion, schedule, JSON/CSV backup + restore.

A drag-around starter companion (Charmander / Bulbasaur / Squirtle / Rayquaza) lives in the Today header and evolves as you hit your completion percentage. It can also be flipped, spun dizzy, and provoked into running off.

## Quickstart

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production bundle into ./dist
npm run preview  # serve the production bundle locally
```

No environment variables, no backend, no auth. Open the URL and you're tracking.

## Stack

| Layer | Tool |
| --- | --- |
| Framework | React 18 |
| Bundler | Vite 5 |
| Styling | Tailwind 3.4 + CSS custom-properties for theming |
| Charts | Recharts |
| Dates | date-fns |
| Persistence | `localStorage` (JSON snapshots) |
| Deploy | Vercel |

No UI component library — all components are hand-rolled in `src/components/`. All animations are hand-written CSS keyframes in `src/index.css` (with `prefers-reduced-motion` respected).

## Documentation

| File | What's in it |
| --- | --- |
| [`README.md`](README.md) | This file — what the app is, how to run it |
| [`ARCHITECTURE.md`](ARCHITECTURE.md) | How the pieces fit together (data model, state, animation system) |
| [`CHANGELOG.md`](CHANGELOG.md) | Session-by-session feature/fix log |
| [`SESSION_NOTES.md`](SESSION_NOTES.md) | The most recent session's working notes (rolled into CHANGELOG when the next session starts) |

## Data ownership

Everything lives in five `localStorage` keys: `cpps_settings`, `cpps_habits`, `cpps_logs`, `cpps_custom_exercises`, `cpps_exercise_overrides`. Settings → Data → **Export All Data as JSON** writes a complete snapshot you can keep anywhere. Import re-hydrates the same five keys.

If you clear your browser data, the app forgets you. Export weekly.

## Privacy

There is no server. There are no analytics. There is no telemetry. The only network requests this app makes are to load the page assets, Google Fonts (DM Sans + Fraunces), and your browser's PWA install prompt. No data ever leaves the device.
