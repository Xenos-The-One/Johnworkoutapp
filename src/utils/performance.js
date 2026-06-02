// Pure aggregators over habits[date].training.performance for the Progress view.
// All functions are alias-aware: when an exercise ID is renamed, add it to
// LEGACY_EXERCISE_ALIASES in schedule.js and these aggregators will join the
// histories under the new ID automatically.

import { LEGACY_EXERCISE_ALIASES, getScheduleForPhase } from './schedule'

// Resolve any historic exercise ID to its current canonical ID (if aliased).
const buildReverseAliasMap = () => {
  const reverse = {}
  for (const [canonical, oldIds] of Object.entries(LEGACY_EXERCISE_ALIASES)) {
    for (const oldId of oldIds) {
      reverse[oldId] = canonical
    }
  }
  return reverse
}

const REVERSE_ALIASES = buildReverseAliasMap()
const canonicalId = (id) => REVERSE_ALIASES[id] || id

// Build a friendly display name lookup by walking all phase schedules.
const buildExerciseNameMap = () => {
  const map = {}
  ;[1, 2, 3].forEach(phase => {
    const sched = getScheduleForPhase(phase)
    Object.values(sched).forEach(day => {
      if (!day.exercises) return
      day.exercises.forEach(ex => {
        if (ex.id && !map[ex.id]) map[ex.id] = ex.name
        if (ex.sub) {
          ex.sub.forEach(sub => {
            if (sub.id && !map[sub.id]) map[sub.id] = sub.name
          })
        }
      })
    })
  })
  return map
}

const EXERCISE_NAMES = buildExerciseNameMap()

export const getExerciseName = (id) => EXERCISE_NAMES[id] || id

// Returns { [canonicalId]: [{ date, topWeight, totalVolume, totalReps }] }
// sorted by date ascending. Days where the exercise has no numeric data
// (no weight AND no reps) are skipped.
export const getExerciseSeries = (habitsMap) => {
  const series = {}
  for (const [date, day] of Object.entries(habitsMap || {})) {
    const perf = day?.training?.performance
    if (!perf) continue
    for (const [rawId, sets] of Object.entries(perf)) {
      const id = canonicalId(rawId)
      let topWeight = 0
      let totalReps = 0
      let totalVolume = 0
      let hasData = false
      for (const setData of Object.values(sets)) {
        const reps = Number(setData.reps) || 0
        const weight = Number(setData.weight) || 0
        if (reps > 0 || weight > 0) hasData = true
        if (weight > topWeight) topWeight = weight
        totalReps += reps
        totalVolume += reps * weight
      }
      if (!hasData) continue
      if (!series[id]) series[id] = []
      // If the canonical key already has an entry for this date (from an
      // alias merge), pick the heavier top set and sum the volume.
      const existing = series[id].find(p => p.date === date)
      if (existing) {
        existing.topWeight = Math.max(existing.topWeight, topWeight)
        existing.totalReps += totalReps
        existing.totalVolume += totalVolume
      } else {
        series[id].push({ date, topWeight, totalReps, totalVolume })
      }
    }
  }
  for (const id of Object.keys(series)) {
    series[id].sort((a, b) => a.date.localeCompare(b.date))
  }
  return series
}

// Returns sorted array: [{ id, name, weight, date, isRecent }]
// where isRecent = PR set in the last 7 days.
export const getPRs = (habitsMap, recentWindowDays = 7) => {
  const series = getExerciseSeries(habitsMap)
  const cutoff = new Date()
  cutoff.setDate(cutoff.getDate() - recentWindowDays)
  const cutoffStr = cutoff.toISOString().split('T')[0]

  const prs = []
  for (const [id, points] of Object.entries(series)) {
    let bestWeight = 0
    let bestDate = null
    for (const p of points) {
      if (p.topWeight > bestWeight) {
        bestWeight = p.topWeight
        bestDate = p.date
      }
    }
    if (bestWeight > 0) {
      prs.push({
        id,
        name: getExerciseName(id),
        weight: bestWeight,
        date: bestDate,
        isRecent: bestDate >= cutoffStr,
      })
    }
  }
  prs.sort((a, b) => (b.isRecent - a.isRecent) || b.weight - a.weight)
  return prs
}

// Returns the most recent session's per-set performance for a single exercise,
// excluding `excludeDate` (typically today). Used to show "last session" hints.
// Shape: { date, sets: [{ reps, weight }, ...] } or null if no prior session.
export const getLastSession = (habitsMap, exerciseId, excludeDate = null) => {
  if (!habitsMap || !exerciseId) return null
  const id = canonicalId(exerciseId)
  const candidates = []
  for (const [date, day] of Object.entries(habitsMap)) {
    if (excludeDate && date === excludeDate) continue
    const perf = day?.training?.performance
    if (!perf) continue
    // Match by canonical id OR any aliased id.
    const aliases = Object.entries(REVERSE_ALIASES)
      .filter(([, canonical]) => canonical === id)
      .map(([oldId]) => oldId)
    const possibleIds = [id, exerciseId, ...aliases]
    let sets = null
    for (const tryId of possibleIds) {
      if (perf[tryId]) {
        sets = perf[tryId]
        break
      }
    }
    if (!sets) continue
    // Only count if there's any numeric data.
    const setArr = Object.entries(sets)
      .map(([k, v]) => ({
        idx: Number(k),
        reps: Number(v.reps) || 0,
        weight: Number(v.weight) || 0,
        effort: v.effort || null,
      }))
      .filter(s => s.reps > 0 || s.weight > 0)
      .sort((a, b) => a.idx - b.idx)
    if (setArr.length === 0) continue
    candidates.push({ date, sets: setArr })
  }
  if (candidates.length === 0) return null
  candidates.sort((a, b) => b.date.localeCompare(a.date))
  return candidates[0]
}

// Most-recent-first list of exercise series with at least N data points.
export const getTrendableExercises = (habitsMap, minPoints = 3) => {
  const series = getExerciseSeries(habitsMap)
  const result = []
  for (const [id, points] of Object.entries(series)) {
    if (points.length < minPoints) continue
    const lastDate = points[points.length - 1].date
    result.push({
      id,
      name: getExerciseName(id),
      points,
      lastDate,
    })
  }
  result.sort((a, b) => b.lastDate.localeCompare(a.lastDate))
  return result
}
