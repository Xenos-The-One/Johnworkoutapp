import { getLastNDays } from './dates'

// Derive effective post-session response. When pre/post pain are both present,
// we trust the delta over the legacy boolean so gate logic still works for
// logs that used the new capture form.
const effectivePostResponse = (log) => {
  if (typeof log.preSessionPain === 'number' && typeof log.postSessionPain === 'number') {
    const delta = log.postSessionPain - log.preSessionPain
    if (delta >= 2 || log.postSessionPain >= 7) return 'flare'
    if (delta >= 1 || log.postSessionPain >= 4) return 'mild'
    return 'none'
  }
  return log.postGymResponse || 'none'
}

const hasFlare = (log) => {
  if (effectivePostResponse(log) === 'flare') return true
  if (Array.isArray(log.flareLocations) && log.flareLocations.length > 0) return true
  return false
}

export const checkPhaseGate = (logs, fromPhase = 1, habits = {}) => {
  const last14 = getLastNDays(14)

  const logsMap = {}
  logs.forEach(l => { logsMap[l.date] = l })

  const last14Logs = last14.map(d => logsMap[d]).filter(Boolean)

  if (fromPhase === 1) {
    const painBelow2 = last14Logs.length >= 14 && last14Logs.every(l => l.sittingPain <= 2)

    const tightnessValues = last14Logs.map(l => {
      if (l.morningTightness === 'low') return 1
      if (l.morningTightness === 'medium') return 2
      return 3
    })
    const avgTightness = tightnessValues.length > 0
      ? tightnessValues.reduce((a, b) => a + b, 0) / tightnessValues.length
      : 3
    const tightnessLow = avgTightness <= 1.5 && last14Logs.length >= 10

    const noFlares = last14Logs.length >= 10 && last14Logs.every(l => !hasFlare(l))

    return {
      criteria: [
        {
          label: 'Sitting pain <= 2/10 for 14 consecutive days',
          met: painBelow2,
          description: painBelow2 ? 'Achieved!' : `${last14Logs.filter(l => l.sittingPain <= 2).length}/14 days logged at or below 2`,
        },
        {
          label: 'Morning tightness low or absent most days',
          met: tightnessLow,
          description: tightnessLow ? 'Achieved!' : `Average tightness: ${avgTightness.toFixed(1)}/3`,
        },
        {
          label: 'No post-gym flares in last 2 weeks',
          met: noFlares,
          description: noFlares ? 'Achieved!' : 'Flare detected in the last 14 days',
        },
      ],
      ready: painBelow2 && tightnessLow && noFlares,
    }
  }

  if (fromPhase === 2) {
    const last21 = getLastNDays(21)
    const last14 = getLastNDays(14)

    const last21Logs = last21.map(d => logsMap[d]).filter(Boolean)
    const last14LogsFlare = last14.map(d => logsMap[d]).filter(Boolean)

    // 1. Avg sitting pain <= 1/10 over 21d, needs >= 18 logs
    const painCount = last21Logs.length
    const avgPain = painCount > 0
      ? last21Logs.reduce((a, l) => a + (l.sittingPain || 0), 0) / painCount
      : 10
    const painGood = painCount >= 18 && avgPain <= 1

    // 2. Zero flares in last 14 days (need >= 10 logs)
    const flareFree = last14LogsFlare.length >= 10 && last14LogsFlare.every(l => !hasFlare(l))

    // 3. >= 70% of last 21 nights at sleep >= 7h
    const sleepLogs = last21Logs.filter(l => typeof l.sleepHours === 'number')
    const goodSleepNights = sleepLogs.filter(l => l.sleepHours >= 7).length
    const sleepGood = sleepLogs.length >= 15 && (goodSleepNights / sleepLogs.length) >= 0.7

    // 4. >= 14 of last 21 days at completionPercent >= 80
    const last21Habits = last21.map(d => habits[d]).filter(Boolean)
    const goodDays = last21Habits.filter(h => (h.completionPercent || 0) >= 80).length
    const habitsGood = goodDays >= 14

    return {
      criteria: [
        {
          label: 'Avg sitting pain ≤ 1/10 over 21 days',
          met: painGood,
          description: painGood
            ? 'Achieved!'
            : painCount < 18
              ? `Need 18+ logs (${painCount}/18)`
              : `Avg ${avgPain.toFixed(1)}/10`,
        },
        {
          label: 'Zero flares in last 14 days',
          met: flareFree,
          description: flareFree
            ? 'Achieved!'
            : last14LogsFlare.length < 10
              ? `Need 10+ logs (${last14LogsFlare.length}/10)`
              : 'Flare detected in last 14 days',
        },
        {
          label: '70%+ of nights with 7h+ sleep',
          met: sleepGood,
          description: sleepGood
            ? 'Achieved!'
            : sleepLogs.length < 15
              ? `Need 15+ sleep logs (${sleepLogs.length}/15)`
              : `${Math.round((goodSleepNights / sleepLogs.length) * 100)}% at 7h+`,
        },
        {
          label: '14+ of last 21 days at 80%+ completion',
          met: habitsGood,
          description: habitsGood ? 'Achieved!' : `${goodDays}/21 days`,
        },
      ],
      ready: painGood && flareFree && sleepGood && habitsGood,
    }
  }

  return {
    criteria: [
      { label: 'Phase 3 is the final phase', met: true, description: 'Keep going — consolidate for life.' },
    ],
    ready: false,
  }
}

// Streak counts days at 80%+ completion, walking backwards from today.
// Grace rule: 1 "joker" allowed per rolling 7-day window so a single off-day
// doesn't reset the whole streak. Today itself is skipped (not yet complete).
export const calculateStreak = (habits) => {
  let streak = 0
  let jokerUsedWithin = 0 // counts days since last joker; refills after 7
  const today = new Date()
  for (let i = 0; i < 365; i++) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    const key = d.toISOString().split('T')[0]
    const day = habits[key]
    const pct = day?.completionPercent || 0
    if (i === 0 && pct < 80) continue // today in progress

    if (pct >= 80) {
      streak++
      if (jokerUsedWithin > 0) jokerUsedWithin--
    } else if (jokerUsedWithin === 0) {
      // Spend a joker — streak keeps going, lockout for 7 more backwards days.
      jokerUsedWithin = 7
      streak++
    } else {
      break
    }
  }
  return streak
}
