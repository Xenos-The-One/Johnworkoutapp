// Flatten the per-day habits + log dataset into a CSV that opens cleanly in
// Numbers/Excel. One row per date that exists in either habits OR logs (union),
// sorted ascending (oldest first — natural for time-series).
//
// The intent is human-readable analysis, not round-trip backup. For
// round-tripping, use the JSON export (it preserves the full nested shape).

const escapeCsv = (val) => {
  if (val == null) return ''
  const s = String(val)
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`
  }
  return s
}

const sumTrainerMinutes = (mfrMinutes) => {
  if (!mfrMinutes) return 0
  return Object.values(mfrMinutes).reduce((sum, n) => sum + (Number(n) || 0), 0)
}

const sumTension = (tension) => {
  if (!tension) return 0
  return Object.values(tension).reduce((sum, n) => sum + (Number(n) || 0), 0)
}

export const exportCsv = (habits, logs) => {
  const dateSet = new Set()
  Object.keys(habits || {}).forEach(d => dateSet.add(d))
  ;(logs || []).forEach(l => { if (l?.date) dateSet.add(l.date) })

  const dates = Array.from(dateSet).sort() // oldest first

  const logsByDate = {}
  ;(logs || []).forEach(l => { logsByDate[l.date] = l })

  const headers = [
    'date',
    'phase',
    'completion_percent',
    'sitting_pain',
    'sleep_hours',
    'tightness',
    'day_type',
    'post_session_pain',
    'weight',
    'movement_breaks',
    'mfr_minutes_total',
    'tension_rounds_total',
    'standing_mirror',
    'water',
    'creatine',
    'magnesium',
    'breathing_478',
    'notes',
  ]

  const rows = dates.map(date => {
    const day = (habits || {})[date] || {}
    const log = logsByDate[date] || {}
    const trainer = day.trainer || {}
    const morning = day.morning || {}
    const work = day.work || {}
    const evening = day.evening || {}
    return [
      date,
      day.phase ?? '',
      day.completionPercent ?? '',
      log.sittingPain ?? '',
      log.sleepHours ?? '',
      log.tightness ?? '',
      log.dayType ?? '',
      log.postSessionPain ?? '',
      log.weight ?? '',
      work.movementBreaks ?? 0,
      sumTrainerMinutes(trainer.mfrMinutes),
      sumTension(trainer.tension),
      trainer.standingMirror ? 1 : 0,
      morning.water ? 1 : 0,
      morning.creatine ? 1 : 0,
      evening.magnesium ? 1 : 0,
      evening.breathing478 ? 1 : 0,
      log.notes ?? '',
    ].map(escapeCsv).join(',')
  })

  return [headers.join(','), ...rows].join('\n')
}

export default exportCsv
