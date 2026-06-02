# CPPS Tracker — Session Notes

**Session:** 2026-05-30
**Status:** Vite 5 production build clean · Deployed to https://cpps-tracker.vercel.app

> CPPS Recovery Tracker is a daily habit + symptom tracker scoped to a chronic pelvic pain recovery protocol. Mobile-first, offline-first, local-only. See [`README.md`](README.md) for the full intro and [`ARCHITECTURE.md`](ARCHITECTURE.md) for the evergreen design reference. This file is the current session's working scratchpad — completed sessions are rolled into [`CHANGELOG.md`](CHANGELOG.md).

---

## 1. Documentation pass

> TL;DR — Split the single SESSION_NOTES.md into README + ARCHITECTURE + CHANGELOG so each surface has a clear job.

- New [`README.md`](README.md) — what the app is, quickstart, stack, privacy posture.
- New [`ARCHITECTURE.md`](ARCHITECTURE.md) — evergreen data model, completion scoring, theming, animation system, hook-order discipline.
- New [`CHANGELOG.md`](CHANGELOG.md) — session-by-session log, newest first. Today's session and the prior pet-rewrite session are both captured there.
- This `SESSION_NOTES.md` now starts with date + status, has TL;DR pull-quotes per section, and links to live anchors.

→ verify: open [`README.md`](README.md) — should be a quick-scan landing page.

---

## 2. Safety — ErrorBoundary + reduced-motion

> TL;DR — Hard crashes now degrade gracefully, and the user-OS reduced-motion preference is fully respected across pet animations.

- New `src/components/ErrorBoundary.jsx`. Wraps the root tree in [`src/main.jsx`](src/main.jsx). On crash, shows a recoverable card with **Reload** and **Reset all data** buttons. Solves the same class of black-screen as the prior session's hook-order + TDZ crashes.
- Extended `@media (prefers-reduced-motion: reduce)` block in [`src/index.css`](src/index.css). Previously only ambient drifts were guarded. Now also disables pet idle/wander/step/tap/dizzy/anger/fall, speech bubbles, evolution flashes/sparkles/banners, confetti, the `view-enter` transition, and timer pulses. Functional UI (taps, selection states, completion fills) is unaffected.

---

## 3. Accessibility

> TL;DR — ARIA labels on every interactive element + visible focus rings.

- `aria-label` and `aria-current` on `BottomNav` tab buttons.
- `aria-label` on `QuickNav` chips and all icon-only buttons.
- `role="dialog"` + `aria-modal="true"` + labelled close on modals (Reset, Import, Command Palette).
- Global `:focus-visible` outline added to `index.css` so keyboard users can see where they are.

---

## 4. Cmd+K command palette

> TL;DR — Keyboard-driven jump-to-anything: ⌘K (or Ctrl+K, or `/`) opens a Linear-style palette.

- New `src/components/CommandPalette.jsx` — built without a dependency (lightweight portal + input + filtered list, arrow-key nav + Enter to fire).
- Commands: jump to Today / Log / Progress / Settings, increment Movement Break, log Water / Creatine / Magnesium, toggle Dark/Light mode, switch theme, export JSON.
- Closes on Esc, click-outside, or command fire.

---

## 5. Toast notifications + haptics

> TL;DR — Silent state changes now confirm with a toast + (mobile) haptic buzz.

- New `src/components/Toast.jsx` — context provider + `useToast()` hook. Bottom-anchored, stacks, auto-dismisses, click to clear. ~80 lines.
- New `src/utils/haptics.js` — `tap()`, `success()`, `warn()` wrappers around `navigator.vibrate` with `prefers-reduced-motion` short-circuit.
- Wired into: Settings import / export, theme switches, command palette fires, BottomNav taps.

---

## 6. Progress — streak calendar heatmap

> TL;DR — github-contributions-style 13×7 grid coloring the last quarter by completion %.

- New `src/components/StreakHeatmap.jsx` — pure-SVG, 13 weeks × 7 days, day-cells colored by `cpps_habits[date].completionPercent` bucketed into 5 intensity steps.
- Tap a cell → tooltip with date + completion %. Respects the accent theme.
- Lives above the existing StatCard row so the streak number has visual context.

---

## 7. Data — CSV export

> TL;DR — JSON export already existed; CSV now joins it for spreadsheet pivoting.

- `src/views/Settings.jsx` Data block now has both **Export as JSON** (full snapshot, restorable) and **Export as CSV** (flat rows: date, completion %, sitting pain, sleep hours, tightness, day type, post-session pain, breaks count, mfr-min total, tension-rounds total, notes).
- CSV is human-readable in Numbers/Excel; JSON is the canonical backup format.

---

## 8. Share card generator

> TL;DR — One-tap PNG share card showing current streak, week %, and last-7-days bar chart.

- New `src/utils/shareCard.js` — Canvas-rendered 1080×1350 PNG with the user's accent color, streak, completion %, week mini-chart, app name. Triggered from Progress → "Share progress" button.
- Uses `canvas.toBlob(blob => …)` + an `<a download>` click. No third-party deps.

---

## 9. PWA — offline shell + maskable icons

> TL;DR — Service worker now keeps a real offline shell and the install prompt has proper maskable icons.

- `public/sw.js` rewritten to cache the offline shell (index.html, manifest.json, favicon.svg, Google Fonts) on install, then serve stale-while-revalidate for everything else. Falls back to the cached index when offline.
- `public/manifest.json` now declares `purpose: "any maskable"` on the SVG icon, plus `scope`, `orientation`, `categories`, and home-screen shortcuts (Today / Log / Progress).

---

## 10. Build & deploy

- Vite 5 production build clean.
- Bundle size: see `npm run build` summary.
- Deploy: `vercel --prod` (or auto via main branch).

---

## File index

| File | Role this session |
| --- | --- |
| `README.md` | new — project landing page |
| `ARCHITECTURE.md` | new — evergreen design reference |
| `CHANGELOG.md` | new — session log, this session at the top |
| `SESSION_NOTES.md` | restructured — date, status, TL;DRs |
| `src/main.jsx` | wraps `<App />` in `<ErrorBoundary />` |
| `src/components/ErrorBoundary.jsx` | new — recoverable crash card |
| `src/components/Toast.jsx` | new — toast provider + `useToast()` hook |
| `src/components/CommandPalette.jsx` | new — Cmd+K jump-to palette |
| `src/components/StreakHeatmap.jsx` | new — 13-week SVG calendar |
| `src/utils/haptics.js` | new — `navigator.vibrate` wrapper |
| `src/utils/shareCard.js` | new — Canvas → PNG share card |
| `src/index.css` | extended reduced-motion block, `:focus-visible` outline |
| `src/views/Settings.jsx` | CSV export button + toast wiring |
| `src/views/Progress.jsx` | streak heatmap + share button |
| `src/components/BottomNav.jsx` | ARIA labels, `aria-current` |
| `src/components/QuickNav.jsx` | ARIA labels |
| `public/sw.js` | offline-shell precache + stale-while-revalidate |
| `public/manifest.json` | maskable 192/512 icons |
