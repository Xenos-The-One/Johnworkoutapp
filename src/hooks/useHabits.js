import { useState, useCallback, useRef } from 'react'
import { todayKey, getDayOfWeek } from '../utils/dates'
import { loadCustomExercises, getCustomExercisesForDate } from './useCustomExercises'
import {
  getMFRForDate,
  getTUTForDate,
  loadProtocolOverrides,
  loadProtocolPickN,
} from '../utils/protocol'

const STORAGE_KEY = 'cpps_habits'
const SETTINGS_KEY = 'cpps_settings'

const loadHabits = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) return JSON.parse(stored)
  } catch {}
  return {}
}

const readCurrentPhase = () => {
  try {
    const s = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}')
    return s.currentPhase || 1
  } catch {
    return 1
  }
}

// MFR = single check per site, with a duration toggle the user picks (2–5 min).
// Site counts as "done" when the checkbox is true; minutes is informational
// (tracked in storage so Progress tab can chart it).
export const MFR_DURATION_OPTIONS = [2, 3, 4, 5]
export const DEFAULT_MFR_DURATION = 3
// Per-exercise under-tension target: 5 rounds each.
export const TENSION_ROUND_TARGET = 5
// "Pick 3" is the trainer's daily ask — surfaced as a badge in the UI, but
// every completed exercise still contributes to the daily completion % so
// extras reward the user instead of being dropped on the floor.
export const TENSION_DAILY_TARGET = 3
// Movement-break daily target. Each break contributes 1 point to the
// completion %, capped at this target (so going beyond 4 doesn't inflate
// the day artificially).
export const WORK_BREAK_TARGET = 4
// MFR: summed minutes across checked sites. 30 min total is the trainer's
// recommended daily dose.
export const MFR_DAILY_MINUTES_TARGET = 30

// Centralised lists so calcCompletion + UI stay in sync.
// Eight MFR sites — full upper + lower-body myofascial protocol. Daily target
// is to clear 5 of the 8 (MFR_DAILY_TARGET); anything past that is bonus.
export const TRAINER_MFR_SITES = ['gluteAnt', 'glutePost', 'glutealFold', 'itBand', 'tfl', 'calf', 'plantar', 'pec', 'lat', 'abdominal']
// Daily MFR target — pick 5 sites and you've done the day's work. Mirrors
// the "pick 3" pattern on under-tension exercises.
export const MFR_DAILY_TARGET = 5
// Under-tension exercises. Daily target is 3, but every completed exercise
// contributes to the daily completion %. (standingDist removed — it
// overlapped too much with the standing-mirror check in Coach's Focus.)
// Estimated seconds-per-round used by the Progress tab's Time Under
// Tension calculation. The trainer's protocol calls for 10–20s contractions
// per round, so 15s is the midpoint estimate. Per-exercise overrides exist
// for outliers (hamstring's stretch is longer, runningMan alternates sides).
export const TENSION_SECONDS_PER_ROUND = 15
export const TENSION_SECONDS_OVERRIDES = {
  hamstring:  25,  // active hamstring + med ball stretch holds longer
  runningMan: 20,  // each round = one side, slower controlled tempo
  tspine:     12,  // quicker barbell extensions
  ballSmash:  10,  // explosive smash drills are short
}
export const tensionSecondsPerRound = (id) =>
  TENSION_SECONDS_OVERRIDES[id] || TENSION_SECONDS_PER_ROUND

export const TRAINER_TENSION_EXERCISES = [
  'plank',
  'tspine',
  'abduction',
  'hamstring',
  'ballSmash',
  'runningMan',
]

const calcCompletion = (dayData, dateStr) => {
  let total = 0
  let done = 0

  // Morning — breathing, water, creatine. Myofascial moved to Coach's Focus.
  const morning = dayData.morning || {}
  total++; if (morning.water) done++
  total++; if (morning.creatine) done++

  // Work — movement breaks. Each break contributes 1 point up to
  // WORK_BREAK_TARGET so the % ticks upward progressively as you hit them.
  // Skipped on Sat/Sun (no work on weekends → not part of the daily target).
  const dow = getDayOfWeek(dateStr)
  const isWeekend = dow === 'saturday' || dow === 'sunday'
  if (!isWeekend) {
    const work = dayData.work || {}
    total += WORK_BREAK_TARGET
    done += Math.min(WORK_BREAK_TARGET, work.movementBreaks || 0)
  }

  // Coach's Focus — the trainer's weekly protocol.
  //   • MFR list: baseline sites + user-added custom MFR releases (merged
  //     from src/utils/protocol.js). The day's target is the configured
  //     "pick N" (default 5) capped at the active list length — so disabling
  //     a baseline site or adding a custom one automatically rescales the
  //     goal, and the pet's evolution thresholds re-anchor with it.
  //   • Under-tension list: same merge pattern, default pick = 3.
  //   • Standing mirror check: single toggle, 1 point.
  const trainer = dayData.trainer || {}
  const mfrDone = trainer.mfrDone || {}
  const phase = dayData.phase || readCurrentPhase()
  const customs = (() => { try { return loadCustomExercises() } catch { return [] } })()
  const overrides = loadProtocolOverrides()
  const { mfrPickN, tutPickN } = loadProtocolPickN()
  const activeMFR = getMFRForDate(customs, dateStr, phase, overrides)
  const activeTUT = getTUTForDate(customs, dateStr, phase, overrides)

  const mfrCheckedCount = activeMFR.reduce(
    (sum, site) => sum + (mfrDone[site.id] ? 1 : 0), 0,
  )
  const mfrTarget = Math.min(mfrPickN, activeMFR.length || mfrPickN)
  total += mfrTarget
  done += Math.min(mfrTarget, mfrCheckedCount)

  const tension = trainer.tension || {}
  let tensionPoints = 0
  activeTUT.forEach(ex => {
    const target = ex.rounds || TENSION_ROUND_TARGET
    const rounds = Math.min(target, tension[ex.id] || 0)
    tensionPoints += rounds / target
  })
  const tutTarget = Math.min(tutPickN, activeTUT.length || tutPickN)
  total += tutTarget
  done += Math.min(tutTarget, tensionPoints)
  total++; if (trainer.standingMirror) done++

  // Custom strength exercises scheduled for this date count toward completion
  // too. (Custom MFR / TUT exercises are already merged into the activeMFR /
  // activeTUT lists above — they're scored in the trainer block.)
  const exercises = dayData.training?.exercises || {}
  try {
    const todaysStrength = getCustomExercisesForDate(customs, dateStr, phase)
    todaysStrength.forEach(ex => {
      total++
      if (exercises[ex.id]) done++
    })
  } catch {}

  // Evening — magnesium + 4-7-8 only. Evening release rolled into trainer MFR.
  const evening = dayData.evening || {}
  total++; if (evening.magnesium) done++
  total++; if (evening.breathing478) done++

  return total > 0 ? Math.round((done / total) * 100) : 0
}

export const useHabits = () => {
  const [habits, setHabits] = useState(loadHabits)
  // Ref-held latest habits snapshot, so stable-identity callbacks (e.g.
  // setCounter called from a setInterval tick) always see the newest state.
  const habitsRef = useRef(habits)
  habitsRef.current = habits

  const save = (updated) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
    setHabits(updated)
  }

  const getDay = useCallback((dateStr) => {
    const key = dateStr || todayKey()
    return habits[key] || {}
  }, [habits])

  const toggleHabit = useCallback((path, dateStr) => {
    const key = dateStr || todayKey()
    const updated = { ...habits }
    if (!updated[key]) updated[key] = { phase: readCurrentPhase() }

    const parts = path.split('.')
    let obj = updated[key]
    for (let i = 0; i < parts.length - 1; i++) {
      if (!obj[parts[i]]) obj[parts[i]] = {}
      obj = obj[parts[i]]
    }
    const lastKey = parts[parts.length - 1]
    obj[lastKey] = !obj[lastKey]

    updated[key].completionPercent = calcCompletion(updated[key], key)
    save(updated)
  }, [habits])

  const updatePerformance = useCallback((exerciseId, setIndex, field, value, dateStr) => {
    const key = dateStr || todayKey()
    const updated = { ...habits }
    if (!updated[key]) updated[key] = { phase: readCurrentPhase() }
    if (!updated[key].training) updated[key].training = {}
    if (!updated[key].training.performance) updated[key].training.performance = {}
    if (!updated[key].training.performance[exerciseId]) updated[key].training.performance[exerciseId] = {}
    if (!updated[key].training.performance[exerciseId][setIndex]) updated[key].training.performance[exerciseId][setIndex] = {}
    updated[key].training.performance[exerciseId][setIndex][field] = value
    updated[key].completionPercent = calcCompletion(updated[key], key)
    save(updated)
  }, [habits])

  const importSnapshot = useCallback((snapshot) => {
    const safe = snapshot && typeof snapshot === 'object' ? snapshot : {}
    localStorage.setItem(STORAGE_KEY, JSON.stringify(safe))
    setHabits(safe)
  }, [])

  const getPerformance = useCallback((exerciseId, dateStr) => {
    const key = dateStr || todayKey()
    return habits[key]?.training?.performance?.[exerciseId] || {}
  }, [habits])

  const incrementBreaks = useCallback((dateStr) => {
    const key = dateStr || todayKey()
    const updated = { ...habits }
    if (!updated[key]) updated[key] = { phase: readCurrentPhase() }
    if (!updated[key].work) updated[key].work = {}
    updated[key].work.movementBreaks = (updated[key].work.movementBreaks || 0) + 1
    updated[key].completionPercent = calcCompletion(updated[key], key)
    save(updated)
  }, [habits])

  const decrementBreaks = useCallback((dateStr) => {
    const key = dateStr || todayKey()
    const updated = { ...habits }
    if (!updated[key]?.work?.movementBreaks) return
    updated[key].work.movementBreaks = Math.max(0, updated[key].work.movementBreaks - 1)
    updated[key].completionPercent = calcCompletion(updated[key], key)
    save(updated)
  }, [habits])

  // Generic integer counter adjuster.
  // Example: adjustCounter('trainer.mfrMinutes', 5, dateStr) → bumps by 5, floored at 0.
  const adjustCounter = useCallback((path, delta, dateStr) => {
    const key = dateStr || todayKey()
    const updated = { ...habits }
    if (!updated[key]) updated[key] = { phase: readCurrentPhase() }

    const parts = path.split('.')
    let obj = updated[key]
    for (let i = 0; i < parts.length - 1; i++) {
      if (!obj[parts[i]]) obj[parts[i]] = {}
      obj = obj[parts[i]]
    }
    const lastKey = parts[parts.length - 1]
    const current = Number(obj[lastKey] || 0)
    obj[lastKey] = Math.max(0, current + delta)

    updated[key].completionPercent = calcCompletion(updated[key], key)
    save(updated)
  }, [habits])

  const getCompletion = useCallback((dateStr) => {
    const key = dateStr || todayKey()
    return habits[key]?.completionPercent || 0
  }, [habits])

  // Generic value setter at an arbitrary nested path. Stable identity so it
  // can be safely closed over inside long-lived callbacks. Used for the
  // per-day starter override and the MFR minutes-toggle.
  const setValue = useCallback((path, value, dateStr) => {
    const key = dateStr || todayKey()
    const current = habitsRef.current
    const updated = { ...current }
    if (!updated[key]) updated[key] = { phase: readCurrentPhase() }
    else updated[key] = { ...updated[key] }

    const parts = path.split('.')
    let obj = updated[key]
    for (let i = 0; i < parts.length - 1; i++) {
      obj[parts[i]] = { ...(obj[parts[i]] || {}) }
      obj = obj[parts[i]]
    }
    obj[parts[parts.length - 1]] = value

    updated[key].completionPercent = calcCompletion(updated[key], key)
    save(updated)
  }, [])

  // Absolute-value counter setter. Stable identity (empty deps, reads via ref)
  // so it can be closed over inside setIntervals / long-lived effects without
  // re-subscribing every render.
  const setCounter = useCallback((path, value, dateStr) => {
    const key = dateStr || todayKey()
    const current = habitsRef.current
    const updated = { ...current }
    if (!updated[key]) updated[key] = { phase: readCurrentPhase() }
    else updated[key] = { ...updated[key] }

    const parts = path.split('.')
    let obj = updated[key]
    for (let i = 0; i < parts.length - 1; i++) {
      obj[parts[i]] = { ...(obj[parts[i]] || {}) }
      obj = obj[parts[i]]
    }
    obj[parts[parts.length - 1]] = Math.max(0, Math.floor(Number(value) || 0))

    updated[key].completionPercent = calcCompletion(updated[key], key)
    save(updated)
  }, [])

  return { habits, getDay, toggleHabit, updatePerformance, getPerformance, incrementBreaks, decrementBreaks, adjustCounter, setCounter, setValue, getCompletion, importSnapshot }
}
