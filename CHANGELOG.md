# Changelog

Session-by-session feature/fix log for CPPS Tracker. Newest first.

---

## 2026-05-30 — Doc + a11y + offline pass

> README + CHANGELOG + ARCHITECTURE split out, ErrorBoundary, full reduced-motion coverage, CSV export, streak heatmap, share cards, Cmd+K, lightweight toasts + haptics, PWA cache hardening.

### Documentation
- New [`README.md`](README.md), [`ARCHITECTURE.md`](ARCHITECTURE.md), [`CHANGELOG.md`](CHANGELOG.md). `SESSION_NOTES.md` is now a per-session working doc that gets rolled into this changelog.

### Safety
- `src/components/ErrorBoundary.jsx` (new) wraps the root tree in [`src/main.jsx`](src/main.jsx). White-screen crashes now show a recoverable error card with a Reload / Reset button instead of an empty viewport.
- `prefers-reduced-motion` coverage extended in [`src/index.css`](src/index.css) — all pet idle/wander/tap/dizzy/anger/fall animations, speech bubbles, evolution flashes, confetti, and view-enter transitions now disable cleanly under the user OS preference.

### Accessibility
- ARIA labels and roles added to `BottomNav`, `QuickNav`, ring/check toggles, theme picker, and key modal close affordances.
- Visible focus-ring style added globally to `index.css` so keyboard nav is followable.

### Quality-of-life
- **Cmd+K command palette** ([`src/components/CommandPalette.jsx`](src/components/CommandPalette.jsx)) — keyboard-driven jump-to-view, log-a-habit, theme switching. Activates on `⌘K` / `Ctrl+K` and `/`. Built without a dependency.
- **Toast notifications** ([`src/components/Toast.jsx`](src/components/Toast.jsx)) — lightweight, context-based, with a `useToast()` hook. Wired up to imports, exports, and major check-offs.
- **Haptic feedback** ([`src/utils/haptics.js`](src/utils/haptics.js)) — `tap()`, `success()`, `warn()` wrappers around `navigator.vibrate`. Used on the BottomNav and check-offs.
- **Streak calendar heatmap** on Progress — github-contributions-style grid of the last 13 weeks colored by completion %.
- **CSV export** alongside JSON. Pulls daily completion %, sitting pain, sleep, and trainer block scores into a flat row-per-day file you can pivot in Numbers/Excel.
- **Share card generator** ([`src/utils/shareCard.js`](src/utils/shareCard.js)) — canvas-rendered PNG you can save or share, showing your current streak, week-completion %, and last-7-days mini bar chart.

### PWA
- Service worker `public/sw.js` now caches an offline shell (HTML + manifest + favicon + Google Fonts), uses stale-while-revalidate for assets, and falls back to the cached index when offline.
- Manifest updated with `purpose: "any maskable"` on the SVG icon, `scope`, `orientation`, `categories`, and three home-screen shortcuts (Today / Log / Progress).

---

## Prior session — Schedule + pet rewrite

> Rest days, Today screen re-layout, MFR bilateral doubling, Running Man, Time Under Tension card, sticky chip-nav on Progress, full pet drag/flip/dizzy/anger/gravity rewrite, two black-screen crashes fixed.

### Schedule
- Saturday → `{ name: 'Rest — Dance Comp', type: 'rest', exercises: [] }` in [`src/utils/schedule.js`](src/utils/schedule.js). Sunday stays `rest`.
- `useHabits.calcCompletion` skips the work/movement-break target on weekends.
- `useCustomExercises` early-returns `[]` for Sat/Sun.
- `Today.jsx` wraps the Work block in `{!isWeekend && (…)}`.

### Today screen content cleanup
- Block order: Morning → Training → Work (weekdays only) → Evening.
- "Coach's Focus" → "Training" (block title + nav chip).
- Morning is now "Morning — Water, Creatine" (breathing removed from UI + scoring).
- MFR rename pass: Glute Anterior 45 / Glute Posterior 45 / Calves / Latissimus Dorsi. Added Gluteal Fold and Iliotibial Band (Side Thigh).
- MFR per-side minutes get doubled in the Today aggregator (`/30 min` bilateral target).

### Progress tab — sticky chip-nav
- New shared component [`src/components/QuickNav.jsx`](src/components/QuickNav.jsx).
- 8 jump targets: Pain · Tight · Sleep · Weight · Habits · Training · Strength · Gate.
- Each `StaticCard` wrapped in `scroll-mt-28` so the sticky header clears the anchored title.

### Under-Tension — Running Man + TUT card
- `runningMan` added to `TRAINER_TENSION_EXERCISES`.
- New `TENSION_SECONDS_PER_ROUND = 15` constant + `TENSION_SECONDS_OVERRIDES` for hamstring (25s), runningMan (20s), tspine (12s), ballSmash (10s).
- New "Time Under Tension" StaticCard on Progress.

### Starter pet — full gesture rewrite
- Position model split into `dropOffset` (persistent) + `dragDelta` (live).
- Gestures: drop-in-place, upward-fling flip, dizzy spin, hold-too-long anger escape, gravity fall, landing squish.
- Wander-lock pattern prevents idle timer yanks during gestures.
- ResizeObserver-derived bounds clamp.
- Bubbles re-tuned: 3 keyframes, ease-out-quint, GPU-composited, bottom-anchored origin.

### Bug fixes
- Black-screen crash #1: Rules-of-Hooks violation in `App.jsx`. The `isLight` `useEffect` lived below the onboarding early-return. Hoisted above.
- Black-screen crash #2: TDZ in `GrowthTree.jsx`. `triggerAnger`'s `useCallback` deps referenced `containerW` before its `const` declaration. Hoisted the container refs.
- "Pet teleports somewhere on drop" — idle wander timer was firing mid-drag. Fixed via wander-lock.
- Choppy emoji bubbles — replaced 8-step center-scaled keyframes with 3-step bottom-anchored ease-out-quint.

### Build & deploy
- Vite 5 production build clean.
- Deployed to https://cpps-tracker.vercel.app
