// ─────────────────────────────────────────────────────────────
// Insights engine
// Deterministic, rule-based analysis of logs + habits that produces
// day / week / month narrative summaries and personalized recommendations.
// No network, no LLM — just readable facts distilled from the user's data.
// ─────────────────────────────────────────────────────────────

import { getLastNDays, todayKey } from './dates'
import { calculateStreak } from './gateCheck'

// ---- small helpers --------------------------------------------------------

const avg = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null)
const round1 = (n) => (n == null ? null : Math.round(n * 10) / 10)

const getLog = (logsMap, date) => logsMap[date]
const getDay = (habitsMap, date) => habitsMap[date]

// Is the training type for a given day a flare (post-session or flagged)?
const isFlareLog = (log) => {
  if (!log) return false
  if (log.postGymResponse === 'flare') return true
  if (Array.isArray(log.flareLocations) && log.flareLocations.length > 0) return true
  if (typeof log.preSessionPain === 'number' && typeof log.postSessionPain === 'number') {
    const delta = log.postSessionPain - log.preSessionPain
    if (delta >= 2 || log.postSessionPain >= 7) return true
  }
  return false
}

// Convert morningTightness to a 1-3 numeric so we can average it
const tightnessValue = (t) => {
  if (t === 'low') return 1
  if (t === 'medium') return 2
  if (t === 'high') return 3
  return null
}

// Window aggregate — pulls every relevant stat from a range of logs + habits.
const windowStats = (logs, habitsMap, windowDays) => {
  const days = getLastNDays(windowDays)
  const logMap = {}
  logs.forEach(l => { logMap[l.date] = l })

  const dayLogs = days.map(d => logMap[d]).filter(Boolean)
  const dayHabits = days.map(d => habitsMap[d]).filter(Boolean)

  const painVals = dayLogs.map(l => l.sittingPain).filter(v => typeof v === 'number')
  const sleepVals = dayLogs.map(l => l.sleepHours).filter(v => typeof v === 'number')
  const stressVals = dayLogs.map(l => l.stressLevel).filter(v => typeof v === 'number')
  const tightnessVals = dayLogs.map(l => tightnessValue(l.morningTightness)).filter(v => v != null)
  const toleranceVals = dayLogs.map(l => l.sittingTolerance).filter(v => typeof v === 'number' && v > 0)
  const weightVals = dayLogs.map(l => l.bodyWeight).filter(v => typeof v === 'number' && v > 0)

  const completionVals = dayHabits.map(h => h.completionPercent || 0)

  const flares = dayLogs.filter(isFlareLog)

  return {
    windowDays,
    daysLogged: dayLogs.length,
    daysHabitsTracked: dayHabits.length,
    logs: dayLogs,
    habits: dayHabits,
    avgPain: avg(painVals),
    minPain: painVals.length ? Math.min(...painVals) : null,
    maxPain: painVals.length ? Math.max(...painVals) : null,
    avgSleep: avg(sleepVals),
    nightsBelow7: sleepVals.filter(v => v < 7).length,
    avgStress: avg(stressVals),
    highStressDays: stressVals.filter(v => v >= 4).length,
    avgTightness: avg(tightnessVals),
    avgTolerance: avg(toleranceVals),
    avgCompletion: avg(completionVals),
    daysAt80Plus: completionVals.filter(v => v >= 80).length,
    flareCount: flares.length,
    flareDays: flares.map(f => f.date),
    avgBodyWeight: avg(weightVals),
    bodyWeightFirst: weightVals.length ? weightVals[0] : null,
    bodyWeightLast: weightVals.length ? weightVals[weightVals.length - 1] : null,
  }
}

// Compare current window vs prior window of same length for trend detection.
const compareWindows = (logs, habitsMap, windowDays) => {
  const current = windowStats(logs, habitsMap, windowDays)

  // Prior window: shift back by windowDays.
  const allDates = getLastNDays(windowDays * 2).slice(0, windowDays)
  const priorLogs = logs.filter(l => allDates.includes(l.date))
  const priorHabitsMap = {}
  allDates.forEach(d => { if (habitsMap[d]) priorHabitsMap[d] = habitsMap[d] })
  const prior = windowStats(priorLogs, priorHabitsMap, windowDays)

  const painDelta =
    current.avgPain != null && prior.avgPain != null
      ? current.avgPain - prior.avgPain
      : null
  const sleepDelta =
    current.avgSleep != null && prior.avgSleep != null
      ? current.avgSleep - prior.avgSleep
      : null
  const completionDelta =
    current.avgCompletion != null && prior.avgCompletion != null
      ? current.avgCompletion - prior.avgCompletion
      : null

  return { current, prior, painDelta, sleepDelta, completionDelta }
}

// ---- narrative builders ---------------------------------------------------

const trendWord = (delta, { betterIsLower = true, threshold = 0.15 } = {}) => {
  if (delta == null) return null
  if (Math.abs(delta) < threshold) return 'holding steady'
  const isBetter = betterIsLower ? delta < 0 : delta > 0
  return isBetter ? 'improving' : 'slipping'
}

// ---- day summary ----------------------------------------------------------

const buildDaySummary = (logs, habitsMap, settings) => {
  const date = todayKey()
  const logsMap = {}
  logs.forEach(l => { logsMap[l.date] = l })
  const log = getLog(logsMap, date)
  const day = getDay(habitsMap, date)
  const completion = day?.completionPercent || 0

  const lines = []
  const baseline = settings?.baseline

  if (!log) {
    lines.push("You haven't logged today yet — add a pain + sleep entry so tomorrow's insights land.")
  } else {
    const painPhrase = log.sittingPain <= 2
      ? 'pain is low'
      : log.sittingPain <= 5
      ? 'pain is in the middle range'
      : 'pain is elevated'
    lines.push(`Today you're at ${log.sittingPain}/10 sitting pain — ${painPhrase}.`)

    if (baseline?.sittingPain != null) {
      const delta = log.sittingPain - baseline.sittingPain
      if (delta <= -1) lines.push(`That's ${Math.abs(delta)} points below your baseline of ${baseline.sittingPain}/10. Progress.`)
      else if (delta >= 1) lines.push(`That's ${delta} above baseline (${baseline.sittingPain}/10). Note what changed.`)
    }

    if (typeof log.sleepHours === 'number') {
      if (log.sleepHours < 6.5) lines.push(`Only ${log.sleepHours}h of sleep last night — expect pain sensitivity to be up.`)
      else if (log.sleepHours >= 8) lines.push(`Solid ${log.sleepHours}h of sleep — this is the single biggest lever for pain tolerance.`)
    }

    if (log.stressLevel >= 4) lines.push('Stress is high today — prioritize a 5-minute diaphragmatic breathing reset before lunch.')
  }

  lines.push(`Today's protocol completion: ${Math.round(completion)}%${completion >= 80 ? ' — locked in.' : completion >= 50 ? ' — keep chipping.' : ' — plenty of day left.'}`)

  return lines
}

// ---- week summary ---------------------------------------------------------

const buildWeekSummary = (logs, habitsMap) => {
  const { current, prior, painDelta, sleepDelta, completionDelta } = compareWindows(logs, habitsMap, 7)
  const lines = []

  if (current.daysLogged === 0) {
    lines.push('No logs this week — everything below is a guess until you start logging.')
    return lines
  }

  lines.push(`Logged ${current.daysLogged} of 7 days this week.`)

  if (current.avgPain != null) {
    const trend = trendWord(painDelta, { betterIsLower: true })
    const trendText = trend ? ` (${trend} vs last week)` : ''
    lines.push(`Average sitting pain ${round1(current.avgPain)}/10${trendText}.`)
  }

  if (current.avgSleep != null) {
    const trend = trendWord(sleepDelta, { betterIsLower: false, threshold: 0.25 })
    const trendText = trend ? ` · ${trend}` : ''
    lines.push(`Sleep averaged ${round1(current.avgSleep)}h${trendText}. ${current.nightsBelow7} night(s) below 7h.`)
  }

  if (current.avgCompletion != null) {
    const trend = trendWord(completionDelta, { betterIsLower: false, threshold: 3 })
    const trendText = trend ? ` · ${trend}` : ''
    lines.push(`Protocol completion averaged ${Math.round(current.avgCompletion)}%${trendText}. ${current.daysAt80Plus}/7 days hit 80%+.`)
  }

  if (current.flareCount > 0) {
    lines.push(`${current.flareCount} flare event(s) this week. ${current.flareCount >= 2 ? 'That is a pattern — pull back training intensity.' : 'Note the trigger.'}`)
  } else if (current.daysLogged >= 5) {
    lines.push('Zero flares this week — stay the course.')
  }

  if (current.avgStress != null && current.avgStress >= 3.5) {
    lines.push(`Stress is running high (avg ${round1(current.avgStress)}/5). Nervous-system load is likely amplifying symptoms.`)
  }

  return lines
}

// ---- month summary --------------------------------------------------------

const buildMonthSummary = (logs, habitsMap) => {
  const { current, prior, painDelta } = compareWindows(logs, habitsMap, 30)
  const streak = calculateStreak(habitsMap)
  const lines = []

  if (current.daysLogged === 0) {
    lines.push('No symptom logs in the last 30 days — there is nothing to summarize yet.')
    return lines
  }

  lines.push(`${current.daysLogged} symptom logs and ${current.daysAt80Plus} high-completion days in the last 30.`)

  if (current.avgPain != null) {
    const trend = trendWord(painDelta, { betterIsLower: true, threshold: 0.3 })
    if (trend === 'improving') {
      lines.push(`Average pain dropped from ${round1(prior.avgPain)} to ${round1(current.avgPain)}/10 — a real downward trend.`)
    } else if (trend === 'slipping') {
      lines.push(`Average pain is up from ${round1(prior.avgPain)} to ${round1(current.avgPain)}/10. Look for a pattern: sleep? stress? new exercise?`)
    } else if (current.avgPain != null && prior.avgPain != null) {
      lines.push(`Average pain is flat at ${round1(current.avgPain)}/10. Plateau, not failure — adjust one variable at a time.`)
    }
  }

  if (current.avgSleep != null) {
    lines.push(`Monthly sleep average: ${round1(current.avgSleep)}h. Target is 7.5+.`)
  }

  if (current.flareCount === 0 && current.daysLogged >= 15) {
    lines.push('No flares in the last 30 days. That is the most important signal of the whole protocol.')
  } else if (current.flareCount > 0) {
    lines.push(`${current.flareCount} flare day(s) in the last 30.`)
  }

  lines.push(`Current streak: ${streak} day(s).`)

  if (current.bodyWeightFirst != null && current.bodyWeightLast != null) {
    const delta = +(current.bodyWeightLast - current.bodyWeightFirst).toFixed(1)
    if (Math.abs(delta) >= 1) {
      lines.push(`Body weight ${delta > 0 ? 'up' : 'down'} ${Math.abs(delta)} over the last 30 days.`)
    }
  }

  return lines
}

// ---- recommendations ------------------------------------------------------

// Each rule inspects the data and returns either null or a {priority, text} object.
// Priorities: 1 (critical) → 5 (nice-to-have). We sort and take top 4.
const RULES = [
  // Data hygiene
  ({ week }) => {
    if (week.current.daysLogged < 3) {
      return { priority: 1, icon: '📝', text: 'Log daily this week. Your future self needs the data — gaps are invisible to the trend line.' }
    }
    return null
  },

  // Sleep
  ({ week }) => {
    if (week.current.avgSleep != null && week.current.avgSleep < 7) {
      return {
        priority: 1,
        icon: '🌙',
        text: `Sleep is the single biggest pain modulator, and you're averaging ${round1(week.current.avgSleep)}h. Push lights-out 30 min earlier for 7 nights and re-check.`,
      }
    }
    return null
  },

  // Pain trend
  ({ month }) => {
    if (month.painDelta != null && month.painDelta >= 0.5 && month.current.daysLogged >= 10) {
      return {
        priority: 1,
        icon: '⚠️',
        text: 'Average pain is trending up over the last 30 days. Drop your heaviest compound by one set and add a second decompression walk for the next 7 days.',
      }
    }
    if (month.painDelta != null && month.painDelta <= -0.5 && month.current.daysLogged >= 10) {
      return {
        priority: 3,
        icon: '✅',
        text: "Pain is trending down month-over-month. Don't change anything — consistency is the compound interest.",
      }
    }
    return null
  },

  // Flares
  ({ week }) => {
    if (week.current.flareCount >= 2) {
      return {
        priority: 1,
        icon: '🚨',
        text: `${week.current.flareCount} flares this week. Cut training volume 30% next week and identify the trigger exercise from the sets you marked hard.`,
      }
    }
    if (week.current.flareCount === 1) {
      return {
        priority: 2,
        icon: '🔍',
        text: 'One flare this week. Re-read the log entry — what was different that day? Stress, sleep, a new exercise?',
      }
    }
    return null
  },

  // Stress
  ({ week }) => {
    if (week.current.avgStress != null && week.current.avgStress >= 3.5) {
      return {
        priority: 2,
        icon: '🧘',
        text: 'Stress is elevated this week. Add a midday 4-7-8 breathing block — nervous-system downregulation is not optional in CPPS recovery.',
      }
    }
    return null
  },

  // Sitting tolerance
  ({ week }) => {
    if (week.current.avgTolerance != null && week.current.avgTolerance < 20) {
      return {
        priority: 2,
        icon: '⏱️',
        text: `Sitting tolerance is averaging ${Math.round(week.current.avgTolerance)} min. Shorten your work blocks to that number minus 5 — never sit into discomfort.`,
      }
    }
    return null
  },

  // Consistency
  ({ week }) => {
    if (week.current.avgCompletion != null && week.current.avgCompletion < 60 && week.current.daysLogged >= 4) {
      return {
        priority: 2,
        icon: '🎯',
        text: `Protocol completion averaging ${Math.round(week.current.avgCompletion)}% this week. Pick the single habit you're skipping and fix that one — don't try to fix everything.`,
      }
    }
    return null
  },

  // Streak celebration
  ({ streak }) => {
    if (streak >= 21) {
      return {
        priority: 4,
        icon: '🔥',
        text: `${streak}-day streak. Compound effects are engaged. Do not break chain — even a half-effort day beats a zero day.`,
      }
    }
    if (streak >= 7) {
      return {
        priority: 4,
        icon: '🌱',
        text: `${streak}-day streak. You've crossed the friction barrier — keep the inertia working for you.`,
      }
    }
    return null
  },

  // Gate readiness (simple heuristic — phase-specific thresholds)
  ({ week, month, settings }) => {
    const phase = settings?.currentPhase || 1
    if (phase === 1 && month.current.daysLogged >= 14 && month.current.avgPain != null && month.current.avgPain <= 2 && month.current.flareCount === 0) {
      return {
        priority: 1,
        icon: '🎖️',
        text: 'You meet the Phase 1→2 gate criteria (pain ≤ 2 average, zero flares, 14+ logs). Head to Progress and advance the phase when you feel ready.',
      }
    }
    return null
  },

  // Morning block
  ({ week }) => {
    const skipped = week.current.habits.filter(h => !h?.morning?.breathing || !h?.morning?.sunlight).length
    if (skipped >= 3) {
      return {
        priority: 3,
        icon: '🌅',
        text: `Morning block skipped ${skipped} of ${week.current.daysHabitsTracked || 7} days. It's non-negotiable in Phase 1 — it sets the nervous-system tone for the day.`,
      }
    }
    return null
  },
]

const buildRecommendations = (logs, habitsMap, settings) => {
  const week = compareWindows(logs, habitsMap, 7)
  const month = compareWindows(logs, habitsMap, 30)
  const streak = calculateStreak(habitsMap)

  const context = { week, month, streak, settings, habitsMap, logs }
  const recs = RULES.map(rule => {
    try { return rule(context) } catch { return null }
  }).filter(Boolean)

  recs.sort((a, b) => a.priority - b.priority)
  return recs.slice(0, 4)
}

// ---- public API -----------------------------------------------------------

export const generateInsights = (logs = [], habitsMap = {}, settings = {}) => {
  const safeLogs = Array.isArray(logs) ? logs : []
  const safeHabits = habitsMap && typeof habitsMap === 'object' ? habitsMap : {}

  return {
    day: buildDaySummary(safeLogs, safeHabits, settings),
    week: buildWeekSummary(safeLogs, safeHabits),
    month: buildMonthSummary(safeLogs, safeHabits),
    recommendations: buildRecommendations(safeLogs, safeHabits, settings),
    generatedAt: new Date().toISOString(),
  }
}
