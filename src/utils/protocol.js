// src/utils/protocol.js
//
// Single source of truth for the trainer's daily protocol — MFR releases,
// Time-Under-Tension exercises, and the merged custom list the user has added.
//
// The hardcoded "baseline" lists live here. Custom exercises (category 'mfr'
// or 'tension') are merged in so completion %, pet evolution, and the Today
// view all see one unified list. The user can soft-disable any item (default
// or custom) via `enabled: false` — disabled items don't count toward the
// day's target so removing an MFR site automatically rescales the goal.

import { getDayOfWeek } from './dates'

// ── Baseline MFR sites ───────────────────────────────────────────────────
// Mirror of TRAINER_MFR_SITES + the per-site metadata Today/Progress need.
// `bilateral: true` means the user logs each side separately and minutes
// double accordingly.
export const BASELINE_MFR = [
  { id: 'gluteAnt',     label: 'Glute ant.',     minutesPerSide: 3, bilateral: true },
  { id: 'glutePost',    label: 'Glute post.',    minutesPerSide: 3, bilateral: true },
  { id: 'glutealFold',  label: 'Gluteal fold',   minutesPerSide: 3, bilateral: true },
  { id: 'itBand',       label: 'IT band',        minutesPerSide: 3, bilateral: true },
  { id: 'tfl',          label: 'TFL',            minutesPerSide: 3, bilateral: true },
  { id: 'calf',         label: 'Calf rolls',     minutesPerSide: 2, bilateral: true },
  { id: 'plantar',      label: 'Plantar rolls',  minutesPerSide: 2, bilateral: true },
  { id: 'pec',          label: 'Pec release',    minutesPerSide: 2, bilateral: true },
  { id: 'lat',          label: 'Lat release',    minutesPerSide: 2, bilateral: true },
  { id: 'abdominal',    label: 'Abdominal',      minutesPerSide: 2, bilateral: false },
]

// ── Baseline Time-Under-Tension exercises ────────────────────────────────
export const BASELINE_TENSION = [
  { id: 'plank',        label: 'Plank',           rounds: 5, secondsPerRound: 15 },
  { id: 'tspine',       label: 'T-spine ext.',    rounds: 5, secondsPerRound: 12 },
  { id: 'abduction',    label: 'Abduction',       rounds: 5, secondsPerRound: 15 },
  { id: 'hamstring',    label: 'Hamstring + ball', rounds: 5, secondsPerRound: 25 },
  { id: 'ballSmash',    label: 'Ball smash',      rounds: 5, secondsPerRound: 10 },
  { id: 'runningMan',   label: 'Running man',     rounds: 5, secondsPerRound: 20 },
]

// "Pick N" daily targets — the trainer prescribes hitting N of the full list
// per day. These cap the daily contribution so a user with 12 MFR sites
// doesn't have to clear all 12 to feel done.
export const DEFAULT_MFR_PICK_N = 5
export const DEFAULT_TUT_PICK_N = 3

// ── Override-aware helpers ───────────────────────────────────────────────
// Per-item overrides live in settings.protocolOverrides[id]: a partial object
// of fields to merge over the baseline (e.g. { enabled: false } to soft-hide
// a default MFR site, or { minutesPerSide: 4 } to bump the default duration).
const applyOverrides = (item, overrides) => {
  if (!overrides || !overrides[item.id]) return item
  return { ...item, ...overrides[item.id] }
}

const dayMatch = (ex, day) => {
  if (!ex.days) return true            // default-baseline items have no day filter — fire every weekday
  if (ex.days === 'all') return true
  if (Array.isArray(ex.days)) return ex.days.includes(day) || ex.days.includes('all')
  return true
}

const phaseMatch = (ex, phase) => {
  if (!ex.phases || ex.phases.length === 0) return true
  return ex.phases.includes(phase)
}

// Merge baseline + custom MFRs for a given date/phase. Disabled items
// (enabled === false) are excluded. The result is in baseline-first order
// with custom items appended.
export const getMFRForDate = (customs, dateStr, phase = 1, overrides = {}) => {
  const day = getDayOfWeek(dateStr)
  // Weekends are full rest days — no MFR, no TUT, no training block.
  if (day === 'saturday' || day === 'sunday') return []

  const baseline = BASELINE_MFR
    .map(item => applyOverrides({ ...item, source: 'baseline', category: 'mfr' }, overrides))
    .filter(item => item.enabled !== false)

  const customList = Array.isArray(customs) ? customs : []
  const customMFR = customList
    .filter(ex => ex.category === 'mfr' && ex.enabled !== false)
    .filter(ex => dayMatch(ex, day))
    .filter(ex => phaseMatch(ex, phase))
    .map(ex => ({
      id: ex.id,
      label: ex.name,
      minutesPerSide: Number(ex.minutesPerSide) || 3,
      bilateral: ex.bilateral !== false,
      source: 'custom',
      category: 'mfr',
      desc: ex.desc || '',
    }))

  return [...baseline, ...customMFR]
}

export const getTUTForDate = (customs, dateStr, phase = 1, overrides = {}) => {
  const day = getDayOfWeek(dateStr)
  // Weekends are rest days — no Time-Under-Tension on Sat/Sun.
  if (day === 'saturday' || day === 'sunday') return []

  const baseline = BASELINE_TENSION
    .map(item => applyOverrides({ ...item, source: 'baseline', category: 'tension' }, overrides))
    .filter(item => item.enabled !== false)

  const customList = Array.isArray(customs) ? customs : []
  const customTUT = customList
    .filter(ex => ex.category === 'tension' && ex.enabled !== false)
    .filter(ex => dayMatch(ex, day))
    .filter(ex => phaseMatch(ex, phase))
    .map(ex => ({
      id: ex.id,
      label: ex.name,
      rounds: Number(ex.rounds) || 5,
      secondsPerRound: Number(ex.secondsPerRound) || 15,
      source: 'custom',
      category: 'tension',
      desc: ex.desc || '',
    }))

  return [...baseline, ...customTUT]
}

// Read protocol overrides from settings. Defensive against parse errors.
export const loadProtocolOverrides = () => {
  try {
    const s = JSON.parse(localStorage.getItem('cpps_settings') || '{}')
    return (s.protocol && s.protocol.overrides) || {}
  } catch {
    return {}
  }
}

export const loadProtocolPickN = () => {
  try {
    const s = JSON.parse(localStorage.getItem('cpps_settings') || '{}')
    const p = s.protocol || {}
    return {
      mfrPickN: Number(p.mfrPickN) || DEFAULT_MFR_PICK_N,
      tutPickN: Number(p.tutPickN) || DEFAULT_TUT_PICK_N,
    }
  } catch {
    return { mfrPickN: DEFAULT_MFR_PICK_N, tutPickN: DEFAULT_TUT_PICK_N }
  }
}

// Aggregate MFR minutes target across the active list. Bilateral items
// double their per-side minutes.
export const computeMFRMinutesTarget = (mfrList) =>
  mfrList.reduce((sum, ex) => sum + (ex.bilateral ? ex.minutesPerSide * 2 : ex.minutesPerSide), 0)
