import React, { useMemo } from 'react'
import { formatShort } from '../utils/dates'

// Sunday → Saturday ISO week. Returns array of YYYY-MM-DD strings.
const currentWeekDays = () => {
  const out = []
  const now = new Date()
  const day = now.getDay() // 0 = Sun
  const sunday = new Date(now)
  sunday.setDate(now.getDate() - day)
  for (let i = 0; i < 7; i++) {
    const d = new Date(sunday)
    d.setDate(sunday.getDate() + i)
    out.push(d.toISOString().slice(0, 10))
  }
  return out
}

const bucketColor = (pct) => {
  if (pct >= 80) return 'bg-green-500'
  if (pct >= 50) return 'bg-amber'
  if (pct >= 20) return 'bg-amber/40'
  if (pct > 0)   return 'bg-charcoal-500'
  return 'bg-charcoal-700'
}

const DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

export default function WeeklyReview({ habits, logs, weightUnit = 'lb' }) {
  const week = useMemo(() => currentWeekDays(), [])

  const stats = useMemo(() => {
    const dayPcts = week.map(d => habits[d]?.completionPercent || 0)
    const logged = week.filter(d => habits[d] || logs.some(l => l.date === d)).length

    let bestDay = null
    let bestPct = -1
    week.forEach((d, i) => {
      if (dayPcts[i] > bestPct && dayPcts[i] > 0) { bestPct = dayPcts[i]; bestDay = d }
    })

    let lowestPainDay = null
    let lowestPain = Infinity
    const sleepHrs = []
    week.forEach(d => {
      const log = logs.find(l => l.date === d)
      if (!log) return
      if (typeof log.sittingPain === 'number' && log.sittingPain < lowestPain) {
        lowestPain = log.sittingPain
        lowestPainDay = d
      }
      if (typeof log.sleepHours === 'number') sleepHrs.push(log.sleepHours)
    })
    const avgSleep = sleepHrs.length ? +(sleepHrs.reduce((a, b) => a + b, 0) / sleepHrs.length).toFixed(1) : null

    let tensionMinutes = 0
    week.forEach(d => {
      const t = habits[d]?.trainer?.tension || {}
      for (const id in t) {
        // 15s/round as a midpoint estimate (matches Today's display)
        tensionMinutes += (t[id] || 0) * 0.25
      }
    })
    tensionMinutes = Math.round(tensionMinutes)

    const weights = week
      .map(d => logs.find(l => l.date === d)?.bodyWeight)
      .filter(w => w != null && w !== '')
      .map(Number)
    const weightDelta = weights.length >= 2
      ? +(weights[weights.length - 1] - weights[0]).toFixed(1)
      : null

    return { dayPcts, logged, bestDay, bestPct, lowestPainDay, lowestPain, avgSleep, tensionMinutes, weightDelta }
  }, [week, habits, logs])

  return (
    <section className="bg-charcoal-800 rounded-2xl p-4 space-y-4">
      <div className="flex items-baseline justify-between">
        <div>
          <h3 className="font-heading text-base font-semibold text-gray-100">This week</h3>
          <p className="text-[11px] text-gray-500 mt-0.5">{stats.logged} / 7 days logged</p>
        </div>
        {stats.weightDelta !== null && (
          <span className={`text-xs font-medium ${stats.weightDelta < 0 ? 'text-green-400' : stats.weightDelta > 0 ? 'text-amber' : 'text-gray-500'}`}>
            {stats.weightDelta > 0 ? '+' : ''}{stats.weightDelta} {weightUnit}
          </span>
        )}
      </div>

      {/* 7-cell mini row */}
      <div className="grid grid-cols-7 gap-1">
        {week.map((d, i) => (
          <div key={d} className="flex flex-col items-center gap-1">
            <div
              className={`w-full h-9 rounded-lg ${bucketColor(stats.dayPcts[i])}`}
              title={`${formatShort(d)} · ${stats.dayPcts[i]}%`}
              aria-label={`${formatShort(d)} ${stats.dayPcts[i]}% complete`}
            />
            <span className="text-[10px] text-gray-600">{DAY_LABELS[i]}</span>
          </div>
        ))}
      </div>

      {/* Highlights row */}
      <div className="grid grid-cols-2 gap-3 pt-1">
        <div className="bg-charcoal-700/50 rounded-lg p-2.5">
          <p className="text-[9px] uppercase tracking-wider text-gray-500">Best day</p>
          {stats.bestDay ? (
            <p className="text-xs text-gray-200 mt-0.5">{formatShort(stats.bestDay)} <span className="text-amber/80">· {stats.bestPct}%</span></p>
          ) : (
            <p className="text-xs text-gray-600 mt-0.5">—</p>
          )}
        </div>
        <div className="bg-charcoal-700/50 rounded-lg p-2.5">
          <p className="text-[9px] uppercase tracking-wider text-gray-500">Lowest pain</p>
          {stats.lowestPainDay ? (
            <p className="text-xs text-gray-200 mt-0.5">{formatShort(stats.lowestPainDay)} <span className="text-green-400/80">· {stats.lowestPain}/10</span></p>
          ) : (
            <p className="text-xs text-gray-600 mt-0.5">—</p>
          )}
        </div>
        <div className="bg-charcoal-700/50 rounded-lg p-2.5">
          <p className="text-[9px] uppercase tracking-wider text-gray-500">Avg sleep</p>
          <p className="text-xs text-gray-200 mt-0.5">{stats.avgSleep != null ? `${stats.avgSleep}h` : '—'}</p>
        </div>
        <div className="bg-charcoal-700/50 rounded-lg p-2.5">
          <p className="text-[9px] uppercase tracking-wider text-gray-500">Tension</p>
          <p className="text-xs text-gray-200 mt-0.5">{stats.tensionMinutes > 0 ? `~${stats.tensionMinutes} min` : '—'}</p>
        </div>
      </div>
    </section>
  )
}
