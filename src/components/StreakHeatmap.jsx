import React, { useMemo, useState } from 'react'
import { format, subDays, startOfDay } from 'date-fns'

// GitHub-contributions-style heatmap.
// `habits` is the same `{ yyyy-mm-dd: { completionPercent } }` map produced by useHabits.
// We render `weeks` columns × 7 rows (Sun → Sat), each cell colored by completion%.

const INTENSITY = [
  { min: 0,   bg: 'bg-charcoal-700/60' },
  { min: 1,   bg: 'bg-amber/15' },
  { min: 40,  bg: 'bg-amber/30' },
  { min: 70,  bg: 'bg-amber/55' },
  { min: 90,  bg: 'bg-amber/85' },
]

const bucketClass = (pct) => {
  if (!pct || pct <= 0) return INTENSITY[0].bg
  for (let i = INTENSITY.length - 1; i >= 0; i--) {
    if (pct >= INTENSITY[i].min) return INTENSITY[i].bg
  }
  return INTENSITY[0].bg
}

export default function StreakHeatmap({ habits, weeks = 13 }) {
  const [hover, setHover] = useState(null)

  const grid = useMemo(() => {
    const today = startOfDay(new Date())
    const totalDays = weeks * 7
    // Align so today is the last cell. Walk back N days.
    const days = []
    for (let i = totalDays - 1; i >= 0; i--) {
      const d = subDays(today, i)
      const key = format(d, 'yyyy-MM-dd')
      const pct = habits?.[key]?.completionPercent || 0
      days.push({ key, pct, isToday: i === 0 })
    }
    // Reshape into [weeks][7]
    const cols = []
    for (let w = 0; w < weeks; w++) {
      cols.push(days.slice(w * 7, w * 7 + 7))
    }
    return cols
  }, [habits, weeks])

  return (
    <div className="space-y-2">
      <div className="flex items-start gap-1">
        <div className="flex flex-col gap-1 text-[9px] text-gray-600 pr-1 pt-px">
          <span>S</span><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span>
        </div>
        <div className="flex-1 grid gap-1 grid-flow-col auto-cols-fr">
          {grid.map((col, wIdx) => (
            <div key={wIdx} className="flex flex-col gap-1">
              {col.map(cell => {
                const label = `${cell.key} — ${cell.pct}% complete`
                return (
                  <button
                    key={cell.key}
                    type="button"
                    aria-label={label}
                    onMouseEnter={() => setHover(cell)}
                    onMouseLeave={() => setHover(null)}
                    onFocus={() => setHover(cell)}
                    onBlur={() => setHover(null)}
                    className={`w-full aspect-square rounded-sm ${bucketClass(cell.pct)} ${cell.isToday ? 'ring-1 ring-amber/80' : ''}`}
                  />
                )
              })}
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-between text-[10px] text-gray-500">
        <div className="min-h-[1em] truncate">
          {hover ? `${hover.key} · ${hover.pct}%` : `Last ${weeks} weeks`}
        </div>
        <div className="flex items-center gap-1">
          <span>less</span>
          {INTENSITY.map(b => <span key={b.min} className={`w-2.5 h-2.5 rounded-sm ${b.bg}`} />)}
          <span>more</span>
        </div>
      </div>
    </div>
  )
}
