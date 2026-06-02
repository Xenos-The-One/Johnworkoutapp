import React, { useMemo } from 'react'
import { todayKey, formatShort } from '../utils/dates'

// Pure-derive view of the streak-keeping rules from calculateStreak:
//   • 1 "freeze" (joker) per rolling 7-day window
//   • Today is in-progress until 80%
//
// Surfaces three states so the user knows where they stand without having
// to mentally simulate the algorithm.

const evaluateFreeze = (habits) => {
  let freezeAvailable = true
  let freezeUsedDate = null
  const today = new Date()
  // Walk back 7 days starting from yesterday — today doesn't break the streak
  // until midnight rolls over.
  for (let i = 1; i <= 7; i++) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    const key = d.toISOString().slice(0, 10)
    const pct = habits[key]?.completionPercent || 0
    if (pct < 80) {
      freezeAvailable = false
      freezeUsedDate = key
      break
    }
  }
  return { freezeAvailable, freezeUsedDate }
}

export default function StreakStatus({ habits }) {
  const status = useMemo(() => {
    const todayPct = habits[todayKey()]?.completionPercent || 0
    const now = new Date()
    const afterSix = now.getHours() >= 18
    const { freezeAvailable, freezeUsedDate } = evaluateFreeze(habits)
    return { todayPct, afterSix, freezeAvailable, freezeUsedDate }
  }, [habits])

  const chips = []
  if (status.afterSix && status.todayPct < 80) {
    chips.push({
      key: 'risk',
      icon: '⚠️',
      text: `Today's ${status.todayPct}% — log to hold your streak`,
      cls: 'bg-amber/15 text-amber border border-amber/30',
    })
  }
  if (status.freezeAvailable) {
    chips.push({
      key: 'freeze',
      icon: '❄️',
      text: '1 freeze available this week',
      cls: 'bg-sky-500/10 text-sky-300 border border-sky-400/20',
    })
  } else if (status.freezeUsedDate) {
    chips.push({
      key: 'used',
      icon: '🛟',
      text: `Saved by a freeze on ${formatShort(status.freezeUsedDate)}`,
      cls: 'bg-charcoal-700 text-gray-400 border border-charcoal-600',
    })
  }

  if (chips.length === 0) return null

  return (
    <div className="flex flex-wrap gap-2">
      {chips.map(c => (
        <span
          key={c.key}
          className={`inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-full font-medium ${c.cls}`}
        >
          <span aria-hidden>{c.icon}</span>
          {c.text}
        </span>
      ))}
    </div>
  )
}
