# Architecture

Evergreen reference for how the pieces fit together. If something has been true for more than one session, it belongs here. If it's a one-shot bug fix, it belongs in [`CHANGELOG.md`](CHANGELOG.md).

---

## Data model

All state lives in `localStorage` under five keys:

| Key | Shape | Owner hook |
| --- | --- | --- |
| `cpps_settings` | object | [`src/hooks/useSettings.js`](src/hooks/useSettings.js) |
| `cpps_habits` | `{ [yyyy-mm-dd]: dayObject }` | [`src/hooks/useHabits.js`](src/hooks/useHabits.js) |
| `cpps_logs` | `dayLog[]` (newest first) | [`src/hooks/useLogs.js`](src/hooks/useLogs.js) |
| `cpps_custom_exercises` | `customExercise[]` | [`src/hooks/useCustomExercises.js`](src/hooks/useCustomExercises.js) |
| `cpps_exercise_overrides` | `{ [exerciseId]: overrides }` | [`src/hooks/useExerciseOverrides.js`](src/hooks/useExerciseOverrides.js) |

Each hook exposes a matching `importSnapshot(payload)` that swaps the entire keyspace — used by the Settings → Import flow.

### Day object (`cpps_habits[date]`)

```
{
  phase: 1 | 2 | 3,
  completionPercent: 0-100,
  morning: { water: bool, creatine: bool },
  work:    { movementBreaks: int },
  trainer: { mfrDone: { [site]: bool },
             mfrMinutes: { [site]: int },
             tension:  { [exerciseId]: int },  // rounds completed
             standingMirror: bool },
  training: { exercises: { [id]: bool },
              performance: { [id]: { [setIdx]: { weight, reps, …} } } },
  evening: { magnesium: bool, breathing478: bool }
}
```

`completionPercent` is recomputed via `calcCompletion(dayObject, dateStr)` on every mutation. The function is the single source of truth for what counts toward the daily bar.

### Day log (`cpps_logs[i]`)

Flat object with `date`, `sittingPain` (0-10), `tightness` ('low'|'med'|'high'), `sleepHours`, `dayType` ('lift'|'mobility'|'recovery'|'rest'|'flare'), `postSessionPain`, `postGymResponse`, `weight`, `notes`.

---

## Completion scoring

`calcCompletion` in [`src/hooks/useHabits.js`](src/hooks/useHabits.js) accumulates `total` and `done` counters across the day's targets, then returns `Math.round(done/total*100)`.

Key constants:
- `WORK_BREAK_TARGET = 4` (weekdays only)
- `MFR_DAILY_TARGET = 5` (pick 5 of the 8 sites)
- `TENSION_DAILY_TARGET = 3` (pick 3 exercises × 5 rounds)
- `TENSION_ROUND_TARGET = 5` (rounds per exercise)

The "pick N" pattern is intentional: extras count toward storage (Progress shows them) but don't inflate the bar.

### Time Under Tension estimate

```js
TENSION_SECONDS_PER_ROUND = 15
TENSION_SECONDS_OVERRIDES = { hamstring: 25, runningMan: 20, tspine: 12, ballSmash: 10 }
tensionSecondsPerRound(id)  // → seconds estimate
```

Progress computes `tensionTUT` as `rounds × secPerRound` per exercise, sorts descending, badges with `est.`.

---

## Schedule + rest days

[`src/utils/schedule.js`](src/utils/schedule.js) holds the weekly training rotation. Saturday is `Rest — Dance Comp`, Sunday is `Rest`. Three downstream rules:

1. `useHabits.calcCompletion` — `if (!isWeekend) { total += WORK_BREAK_TARGET; … }`. Weekends don't have the work block in the denominator.
2. `useCustomExercises.getCustomExercisesForDate` — early-returns `[]` on weekends.
3. `views/Today.jsx` — wraps the Work block in `{!isWeekend && (…)}` so the UI matches.

These three must stay in sync. If you re-enable weekend work, update all three.

### MFR bilateral doubling

The trainer's daily MFR target is `30 min` *bilateral*. Each per-site duration the user logs in [`Today.jsx`](src/views/Today.jsx) is doubled in the daily aggregator (`perSide * 2`) so logging 2 minutes on the right glute counts as 4 minutes toward the daily total.

---

## Phase model

Three phases with strict gates between them:

| Phase | Label | Window |
| --- | --- | --- |
| 1 | Downregulate | Weeks 1–8 |
| 2 | Rebuild | Weeks 9–20 |
| 3 | Consolidate | Week 21+ |

Gate criteria live in [`src/utils/gateCheck.js`](src/utils/gateCheck.js). The Progress view's Gate card surfaces met / not-met criteria with concrete numbers (`14/21 days`, `Avg 3.2/10`).

---

## Streak

`calculateStreak(habits)` in [`src/utils/gateCheck.js`](src/utils/gateCheck.js) walks backwards from today counting days at ≥80% completion. **Grace rule:** one "joker" per rolling 7-day window — a single off-day doesn't reset the streak, but two within a week do. Today itself is skipped if still under 80%.

---

## Theming

CSS custom properties on `:root`, swapped via class names on `<html>`:

- `.app-light` — light mode (default is dark).
- `.theme-ocean | .theme-forest | .theme-sunset | .theme-rose | .theme-violet` — accent color override. Default (no class) is amber.

Each accent theme defines `--accent-rgb` so utility classes like `bg-amber/15` (Tailwind) and inline `rgb(var(--accent-rgb))` styles pick up the swap.

Font scale is a `data-font-size="regular|large|xlarge"` on `<html>` that scales `:root { font-size }` — every rem unit cascades.

---

## Animation system

All animations are hand-written CSS keyframes in [`src/index.css`](src/index.css). No framer-motion, no GSAP.

### Pet (GrowthTree) — position model

The pet is a button (positioned absolutely) with an inner wrapper div that hosts gesture animations.

- `dropOffset` — persistent px offset stored in `left` / `bottom`. Where the pet lives between gestures.
- `dragDelta` — live px delta applied through `transform` while the pointer is down.
- The inner wrapper hosts all gesture animations so they never collide with the outer button's positional transform.

### Gestures

| Gesture | Trigger | Effect |
| --- | --- | --- |
| Drop-in-place | pointer up on ground | commits `dragDelta` into `dropOffset`, no teleport |
| Flip | upward fling, vy < −800 px/s | `pet-flip-inner` backflip with arc |
| Dizzy | cumulative signed angle ≥ 4π during drag | `pet-dizzy-inner` wobble + orbiting ⭐ ✨ 💫 |
| Angry | hold > 2.8 s | escapes to clamped opposite-half spot, `pet-fight-away-inner` shake + recoil |
| Gravity fall | release with `nextY < −2` | `setIsFalling(true)`, rAF schedules `setDropOffset({y: 0})` → CSS transition with gravity easing |
| Landing squish | end of fall (520 ms) | `petLandedSquish` (scaleY 0.78 / scaleX 1.18) |

### Easing curves

- Gravity (accelerate down): `cubic-bezier(0.55, 0.06, 0.68, 0.19)`
- Spring return (ease-out-quint): `cubic-bezier(0.22, 1, 0.36, 1)`
- Speech bubbles use the spring curve, bottom-anchored origin (`transform-origin: 50% 100%`), GPU-composited (`will-change`, `translateZ(0)`).

### Wander-lock

`wanderLockRef` + `lockWanderFor(ms)` prevents the idle wander timer from yanking the pet mid-drag or right after release. The timer body reads the ref and reschedules without moving when locked.

### Bounds clamping

`clampDropX` / `clampDropY` derived from a `ResizeObserver` on the container keep the pet from being dragged off-screen.

### Reduced motion

`@media (prefers-reduced-motion: reduce)` block at the bottom of `index.css` disables all ambient drifts, all pet idle/tap/dizzy/anger/fall animations, speech bubbles, evolution flashes, confetti, and the view-enter transition. Functional state changes (selection, completion fills) still happen — only motion is suppressed.

---

## Hook-order discipline

`App.jsx` has an early return for onboarding:

```js
if (!settings.onboardingComplete) return <Onboarding … />
```

Every `useEffect` / `useState` / `useMemo` in `App` must live **above** that return. The first session-notes bug fix documented this — toggling onboarding mid-session changes the hook count and React aborts the tree (black screen).

The pattern: declare ALL hooks (and their derived constants), then early-return, then assemble the layout.

---

## Routing

There is no router. View state is a single `useState('today')` in `App.jsx`, swapped by `BottomNav` and (now) by the command palette. The `<div key={view} className="view-enter">` re-keys on change to trigger the CSS view-enter transition.

---

## Persistence rules

1. Hooks own a `useState` initializer that hydrates from `localStorage`. SSR-safe (we don't SSR), but the initializer must `try/catch` JSON parse failures and fall back to defaults.
2. Every mutation goes through a `save(updated)` helper that writes the new state to `localStorage` *and* calls `setState`. Don't `setState` without persisting.
3. `importSnapshot` exists on every state-owning hook for the Settings → Import flow. It replaces wholesale, not merges.

---

## Notifications

`App.jsx` mounts `<NotificationSetup />` which:
1. Requests notification permission on mount if `default`.
2. Sets a 60-second interval that checks the clock against user-configured wake/work/movement-break/magnesium/lights-out times and fires a `new Notification(...)` when one matches.

The handler reads settings from `localStorage` on each tick (not from React state) so it stays accurate across settings changes without re-subscribing.

---

## Build & deploy

- Vite 5 SPA build.
- Vercel host. `vercel.json` rewrites all routes to `/index.html` (SPA fallback).
- PWA: `public/manifest.json`, `public/sw.js`, registered from `main.jsx`. Offline-first cache strategy with stale-while-revalidate.
