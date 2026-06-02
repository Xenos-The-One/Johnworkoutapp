import React, { useState, useMemo, useRef, useCallback } from 'react'
import QuickNav from '../components/QuickNav'
import { LineChart, Line, BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ResponsiveContainer } from 'recharts'
import StatCard from '../components/StatCard'
import InsightsCard from '../components/InsightsCard'
import StreakHeatmap from '../components/StreakHeatmap'
import WeeklyReview from '../components/WeeklyReview'
import StreakStatus from '../components/StreakStatus'
import { useToast } from '../components/Toast'
import { generateShareCard } from '../utils/shareCard'
import { tap as hapticTap, success as hapticSuccess } from '../utils/haptics'

// Progress view ditches the collapsible pattern — user wants everything
// visible on scroll, no tap-to-expand friction. This is a flat card that
// mirrors CollapsibleCard's title / subtitle / badge contract but always
// renders its children.
function StaticCard({ title, subtitle, badge, noPad = false, children }) {
  return (
    <section className={`bg-charcoal-800 rounded-2xl ${noPad ? '' : 'p-4'}`}>
      <div className={`w-full flex items-center justify-between gap-2 ${noPad ? 'p-4 pb-0' : ''}`}>
        <div className="flex items-center gap-2 min-w-0">
          <h3 className="font-heading text-base font-semibold text-gray-100">{title}</h3>
          {subtitle && <span className="text-[11px] text-gray-500">{subtitle}</span>}
        </div>
        {badge && (
          <span className={`text-[10px] px-2 py-0.5 rounded-full flex-shrink-0 ${badge.className || 'bg-charcoal-600 text-gray-400'}`}>
            {badge.label}
          </span>
        )}
      </div>
      <div className={`space-y-3 pt-3 ${noPad ? 'px-4 pb-4' : ''}`}>
        {children}
      </div>
    </section>
  )
}
import { getLastNDays, formatShort } from '../utils/dates'
import { checkPhaseGate, calculateStreak } from '../utils/gateCheck'
import { getTrendableExercises, getPRs } from '../utils/performance'
import { getTrainingForDate } from '../utils/schedule'
import { generateInsights } from '../utils/insights'
import {
  TRAINER_MFR_SITES,
  TRAINER_TENSION_EXERCISES,
  TENSION_ROUND_TARGET,
  tensionSecondsPerRound,
} from '../hooks/useHabits'

// Mirrors of the labels in Today.jsx so the Progress legend matches what the
// user sees while logging. Kept private here to avoid pulling Today.jsx into
// Progress's import graph.
const MFR_SITE_LABELS = {
  gluteAnt:  'Glute ant.',
  glutePost: 'Glute post.',
  tfl:       'TFL',
  calf:      'Calf rolls',
  plantar:   'Plantar rolls',
}
const TENSION_LABELS = {
  plank:        'Plank',
  tspine:       'T-spine ext.',
  abduction:    'Abduction',
  hamstring:    'Hamstring + ball',
  standingDist: 'Standing dist.',
  ballSmash:    'Ball smash',
  runningMan:   'Running man',
}

// Palette for day-type dots on the pain trend.
const DAY_TYPE_COLORS = {
  lift: '#d4a853',      // amber
  mobility: '#6366f1',  // indigo
  recovery: '#22c55e',  // green
  rest: '#525252',      // gray
  flare: '#ef4444',     // red override
}

const DAY_TYPE_LABELS = {
  lift: 'Lift',
  mobility: 'Mobility',
  recovery: 'Recovery',
  rest: 'Rest',
  flare: 'Flare',
}

const RANGES = [
  { label: '7d', days: 7 },
  { label: '30d', days: 30 },
  { label: 'All', days: 365 },
]

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-charcoal-700 border border-charcoal-500 rounded-lg px-3 py-2 text-xs">
      <p className="text-gray-400">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }} className="font-medium">{p.name}: {p.value}</p>
      ))}
    </div>
  )
}

const PainTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="bg-charcoal-700 border border-charcoal-500 rounded-lg px-3 py-2 text-xs space-y-0.5">
      <p className="text-gray-400">{label}</p>
      <p className="text-red-400 font-medium">Pain: {d.pain}/10</p>
      <p className="text-gray-500">{DAY_TYPE_LABELS[d.dayType] || 'Log'}</p>
      {d.isFlare && <p className="text-red-400">Flare</p>}
    </div>
  )
}

// Render a colored dot on the pain line based on day type.
const PainDot = (props) => {
  const { cx, cy, payload } = props
  if (cx == null || cy == null) return null
  const fill = payload.isFlare ? DAY_TYPE_COLORS.flare : (DAY_TYPE_COLORS[payload.dayType] || '#ef4444')
  return <circle cx={cx} cy={cy} r={payload.isFlare ? 5 : 4} fill={fill} stroke="#111" strokeWidth={1} />
}

// Mini sparkline for a single exercise's top-weight progression.
const ExerciseSpark = ({ points }) => {
  const data = points.map(p => ({ date: p.date.slice(5), weight: p.topWeight }))
  return (
    <ResponsiveContainer width="100%" height={80}>
      <LineChart data={data} margin={{ top: 6, right: 6, bottom: 0, left: -20 }}>
        <XAxis dataKey="date" tick={{ fontSize: 9, fill: '#555' }} interval="preserveStartEnd" />
        <YAxis tick={{ fontSize: 9, fill: '#555' }} width={30} domain={['auto', 'auto']} />
        <Tooltip content={<CustomTooltip />} />
        <Line type="monotone" dataKey="weight" stroke="#d4a853" strokeWidth={2} dot={{ fill: '#d4a853', r: 2 }} name="Top weight" />
      </LineChart>
    </ResponsiveContainer>
  )
}

function ShareButton({ habits, streak, settings }) {
  const toast = useToast()
  const [busy, setBusy] = React.useState(false)
  const handle = async () => {
    if (busy) return
    setBusy(true)
    hapticTap()
    try {
      const result = await generateShareCard({ habits, streak, settings })
      if (result?.shared) {
        hapticSuccess()
        toast.success('Share sheet opened')
      } else if (result?.downloaded) {
        hapticSuccess()
        toast.success('Share card saved')
      } else {
        toast.warn('Share card generated — check downloads')
      }
    } catch (e) {
      toast.error(`Couldn't generate card: ${e?.message || 'unknown error'}`)
    } finally {
      setBusy(false)
    }
  }
  return (
    <button
      onClick={handle}
      disabled={busy}
      aria-label="Generate a shareable progress card"
      className="w-full mt-2 bg-charcoal-700 text-gray-200 py-2.5 rounded-xl text-xs font-medium active:bg-charcoal-600 transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-4 h-4">
        <path d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8" /><polyline points="16,6 12,2 8,6" /><line x1="12" y1="2" x2="12" y2="15" />
      </svg>
      {busy ? 'Generating…' : 'Share progress card'}
    </button>
  )
}

export default function Progress({ habits, logs, settings }) {
  const [rangeIdx, setRangeIdx] = useState(0)
  const range = RANGES[rangeIdx]

  const streak = useMemo(() => calculateStreak(habits.habits), [habits.habits])
  const gate = useMemo(
    () => checkPhaseGate(logs.logs, settings.currentPhase, habits.habits),
    [logs.logs, settings.currentPhase, habits.habits],
  )

  const days = useMemo(() => getLastNDays(range.days), [range.days])

  const logsMap = useMemo(() => {
    const m = {}
    logs.logs.forEach(l => { m[l.date] = l })
    return m
  }, [logs.logs])

  const painData = useMemo(() =>
    days.map(d => {
      const log = logsMap[d]
      if (log?.sittingPain == null) return null
      const dayPhase = habits.habits[d]?.phase || settings.currentPhase
      const training = getTrainingForDate(d, dayPhase)
      const isFlare =
        log.postGymResponse === 'flare' ||
        (typeof log.postSessionPain === 'number' && log.postSessionPain >= 7) ||
        (Array.isArray(log.flareLocations) && log.flareLocations.length > 0)
      return {
        date: formatShort(d),
        pain: log.sittingPain,
        dayType: training?.type || 'rest',
        isFlare,
      }
    }).filter(Boolean),
  [days, logsMap, habits.habits, settings.currentPhase])

  const tightnessData = useMemo(() =>
    days.map(d => {
      const t = logsMap[d]?.morningTightness
      if (!t) return null
      return { date: formatShort(d), tightness: t === 'low' ? 1 : t === 'medium' ? 2 : 3 }
    }).filter(Boolean),
  [days, logsMap])

  const sleepData = useMemo(() =>
    days.map(d => ({
      date: formatShort(d),
      hours: logsMap[d]?.sleepHours ?? null,
    })).filter(d => d.hours !== null),
  [days, logsMap])

  const habitData = useMemo(() =>
    days.map(d => ({
      date: formatShort(d),
      completion: habits.habits[d]?.completionPercent ?? 0,
    })),
  [days, habits.habits])

  // Coach's Focus consistency over the visible range.
  //   • MFR: % of days in range each site was checked + average held minutes
  //     (only averaging days the site was actually checked)
  //   • Tension: % of days each exercise hit its 5-round target
  // Renders as a simple horizontal bar chart per site/exercise.
  const mfrConsistency = useMemo(() => {
    return TRAINER_MFR_SITES.map(site => {
      let doneDays = 0
      let minutesSum = 0
      let minutesCount = 0
      days.forEach(d => {
        const trainer = habits.habits[d]?.trainer || {}
        const checked = !!(trainer.mfrDone || {})[site]
        if (checked) doneDays++
        const m = (trainer.mfrMinutes || {})[site]
        if (checked && typeof m === 'number' && m > 0) {
          minutesSum += m
          minutesCount++
        }
      })
      const total = days.length || 1
      return {
        id: site,
        label: MFR_SITE_LABELS[site] || site,
        pct: Math.round((doneDays / total) * 100),
        doneDays,
        totalDays: total,
        avgMinutes: minutesCount > 0 ? +(minutesSum / minutesCount).toFixed(1) : null,
      }
    })
  }, [days, habits.habits])

  const tensionConsistency = useMemo(() => {
    return TRAINER_TENSION_EXERCISES.map(id => {
      let metDays = 0
      days.forEach(d => {
        const t = (habits.habits[d]?.trainer?.tension || {})[id] || 0
        if (t >= TENSION_ROUND_TARGET) metDays++
      })
      const total = days.length || 1
      return {
        id,
        label: TENSION_LABELS[id] || id,
        pct: Math.round((metDays / total) * 100),
        doneDays: metDays,
        totalDays: total,
      }
    })
  }, [days, habits.habits])

  // Time Under Tension — total rounds × seconds-per-round across the range.
  // Per-exercise estimates live in useHabits.js (15s default with overrides
  // for hamstring/running-man/etc). Sorted by most time-spent first.
  const tensionTUT = useMemo(() => {
    const rows = TRAINER_TENSION_EXERCISES.map(id => {
      let totalRounds = 0
      let logDays = 0
      days.forEach(d => {
        const t = (habits.habits[d]?.trainer?.tension || {})[id] || 0
        totalRounds += t
        if (t > 0) logDays++
      })
      const secPerRound = tensionSecondsPerRound(id)
      const totalSec = totalRounds * secPerRound
      return {
        id,
        label: TENSION_LABELS[id] || id,
        totalRounds,
        totalSec,
        logDays,
        secPerRound,
      }
    })
    return rows.sort((a, b) => b.totalSec - a.totalSec)
  }, [days, habits.habits])

  const tensionTUTTotalSec = useMemo(
    () => tensionTUT.reduce((sum, r) => sum + r.totalSec, 0),
    [tensionTUT],
  )
  const tensionTUTMax = useMemo(
    () => Math.max(1, ...tensionTUT.map(r => r.totalSec)),
    [tensionTUT],
  )

  // Helper: format a duration in seconds as "Xm Ys" (or "Ys" if < 60).
  const fmtDur = (s) => {
    if (!s || s < 1) return '—'
    const m = Math.floor(s / 60)
    const r = Math.round(s % 60)
    if (m === 0) return `${r}s`
    if (r === 0) return `${m}m`
    return `${m}m ${r}s`
  }

  const bodyWeightData = useMemo(() =>
    days.map(d => {
      const bw = logsMap[d]?.bodyWeight
      if (bw == null || bw === '') return null
      return { date: formatShort(d), weight: Number(bw) }
    }).filter(Boolean),
  [days, logsMap])

  // Quick stats for the bodyweight card (delta over the visible range).
  const bodyWeightStats = useMemo(() => {
    if (bodyWeightData.length < 2) return null
    const first = bodyWeightData[0].weight
    const last = bodyWeightData[bodyWeightData.length - 1].weight
    return { first, last, delta: +(last - first).toFixed(1) }
  }, [bodyWeightData])

  const trendableExercises = useMemo(
    () => getTrendableExercises(habits.habits, 3),
    [habits.habits],
  )

  const prs = useMemo(() => getPRs(habits.habits, 7), [habits.habits])

  const insights = useMemo(
    () => generateInsights(logs.logs || [], habits.habits || {}, settings),
    [logs.logs, habits.habits, settings],
  )

  const chartHeight = 200

  // ─── Quick-nav: sticky chip strip with scroll-to-section ───
  // Same pattern as Today.jsx — tap a chip to jump to that analytics block
  // without manually scrolling through the whole page.
  const sectionRefs = {
    pain: useRef(null),
    tightness: useRef(null),
    sleep: useRef(null),
    weight: useRef(null),
    habits: useRef(null),
    training: useRef(null),
    strength: useRef(null),
    gate: useRef(null),
  }
  const [activeSection, setActiveSection] = useState(null)
  const scrollToSection = useCallback((id) => {
    setActiveSection(id)
    requestAnimationFrame(() => {
      const el = sectionRefs[id]?.current
      if (el) {
        const rect = el.getBoundingClientRect()
        // 88px = sticky header (title + range + chips) approx height
        const offset = rect.top + window.scrollY - 100
        window.scrollTo({ top: offset, behavior: 'smooth' })
      }
    })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const navSections = [
    { id: 'weight',    icon: '⚖️', label: 'Weight' },
    { id: 'pain',      icon: '📈', label: 'Pain' },
    { id: 'tightness', icon: '💪', label: 'Tight' },
    { id: 'sleep',     icon: '😴', label: 'Sleep' },
    { id: 'habits',    icon: '✅', label: 'Habits' },
    { id: 'training',  icon: '🎯', label: 'Training' },
    { id: 'strength',  icon: '🏋️', label: 'Strength' },
    { id: 'gate',      icon: '🚪', label: 'Gate' },
  ]

  // Richer weight stats for the promoted Weight card.
  const weightHeadline = useMemo(() => {
    if (!bodyWeightData.length) return null
    const last = bodyWeightData[bodyWeightData.length - 1]
    const sevenDayIdx = Math.max(0, bodyWeightData.length - 8)
    const sevenAgo = bodyWeightData[sevenDayIdx]
    const first = bodyWeightData[0]
    return {
      current: last.weight,
      sevenDelta: sevenAgo ? +(last.weight - sevenAgo.weight).toFixed(1) : null,
      baselineDelta: first ? +(last.weight - first.weight).toFixed(1) : null,
    }
  }, [bodyWeightData])

  // Tiny sparkline data for the promoted card — last 30 visible points.
  const weightSpark = useMemo(
    () => bodyWeightData.slice(-30),
    [bodyWeightData]
  )

  return (
    <div className="px-4 pt-6 space-y-6">
      {/* Sticky header — title + range selector + jump chips */}
      <div className="sticky top-0 z-40 -mx-4 px-4 pt-safe py-2 bg-charcoal-900/95 backdrop-blur-sm border-b border-white/5 space-y-2">
        <h1 className="font-heading text-2xl font-bold text-gray-100">Progress</h1>
        <div className="flex gap-2">
          {RANGES.map((r, i) => (
            <button
              key={r.label}
              onClick={() => setRangeIdx(i)}
              className={`px-4 py-2 rounded-xl text-xs font-medium transition-all ${
                rangeIdx === i ? 'bg-amber text-charcoal-900' : 'bg-charcoal-700 text-gray-400'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
        <QuickNav sections={navSections} openId={activeSection} onOpen={scrollToSection} />
      </div>

      {/* Streak */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard label="Current Streak" value={`${streak} days`} sublabel="80%+ completion" highlight={streak >= 7} />
        <StatCard label="Logs Recorded" value={logs.logs.length} sublabel="symptom entries" />
      </div>
      <StreakStatus habits={habits.habits} />

      {/* Promoted Body Weight headline — current weight + delta + sparkline */}
      <div ref={sectionRefs.weight} className="scroll-mt-28">
        <section className="bg-charcoal-800 rounded-2xl p-4 space-y-4">
          <div className="flex items-baseline justify-between gap-3">
            <div>
              <h3 className="text-[11px] text-gray-500 uppercase tracking-wider">Body Weight</h3>
              {weightHeadline ? (
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="font-heading text-4xl font-bold text-gray-100 tabular-nums">
                    {weightHeadline.current}
                  </span>
                  <span className="text-xs text-gray-500">{settings.weightUnit || 'lb'}</span>
                </div>
              ) : (
                <p className="text-sm text-gray-400 mt-1">Log your weight to start tracking</p>
              )}
            </div>
            {weightHeadline && (
              <div className="flex flex-col items-end gap-1 text-right">
                {weightHeadline.sevenDelta !== null && (
                  <span className={`text-xs font-medium ${weightHeadline.sevenDelta < 0 ? 'text-green-400' : weightHeadline.sevenDelta > 0 ? 'text-amber' : 'text-gray-500'}`}>
                    {weightHeadline.sevenDelta > 0 ? '+' : ''}{weightHeadline.sevenDelta} {settings.weightUnit || 'lb'} <span className="text-gray-600">· 7d</span>
                  </span>
                )}
                {weightHeadline.baselineDelta !== null && (
                  <span className={`text-[10px] ${weightHeadline.baselineDelta < 0 ? 'text-green-400/80' : weightHeadline.baselineDelta > 0 ? 'text-amber/80' : 'text-gray-600'}`}>
                    {weightHeadline.baselineDelta > 0 ? '+' : ''}{weightHeadline.baselineDelta} <span className="text-gray-600">vs baseline</span>
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Inline 30-day sparkline */}
          {weightSpark.length > 1 && (
            <div className="h-14 -mx-1">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weightSpark} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
                  <Line type="monotone" dataKey="weight" stroke="#d4a853" strokeWidth={2} dot={false} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Collapsible deeper view */}
          {bodyWeightData.length > 0 && (
            <details className="group">
              <summary className="cursor-pointer list-none text-[11px] text-gray-500 hover:text-gray-300 transition-colors inline-flex items-center gap-1">
                <span className="group-open:hidden">Show full trend ↓</span>
                <span className="hidden group-open:inline">Hide full trend ↑</span>
              </summary>
              <div className="mt-3">
                <ResponsiveContainer width="100%" height={chartHeight}>
                  <LineChart data={bodyWeightData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                    <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#666' }} />
                    <YAxis domain={['auto', 'auto']} tick={{ fontSize: 10, fill: '#666' }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Line type="monotone" dataKey="weight" stroke="#d4a853" strokeWidth={2} dot={{ fill: '#d4a853', r: 3 }} name={`Weight (${settings.weightUnit || 'lb'})`} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </details>
          )}
        </section>
      </div>

      {/* Weekly review — Sun → Sat aggregates of the current ISO week */}
      <WeeklyReview habits={habits.habits} logs={logs.logs} weightUnit={settings.weightUnit || 'lb'} />

      {/* Calendar heatmap */}
      <StaticCard title="Activity" subtitle="Last 13 weeks">
        <StreakHeatmap habits={habits.habits} weeks={13} />
        <ShareButton habits={habits.habits} streak={streak} settings={settings} />
      </StaticCard>

      {/* AI-style insights */}
      <InsightsCard insights={insights} />

      {/* Pain Trend */}
      <div ref={sectionRefs.pain} className="scroll-mt-28">
      <StaticCard title="Pain Trend" badge={settings.baseline?.sittingPain != null && painData.length > 0 ? { label: `Baseline ${settings.baseline.sittingPain}/10`, className: 'bg-charcoal-600 text-gray-500' } : undefined}>
        {painData.length > 0 ? (
          <>
            <ResponsiveContainer width="100%" height={chartHeight}>
              <LineChart data={painData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#666' }} />
                <YAxis domain={[0, 10]} tick={{ fontSize: 10, fill: '#666' }} />
                <Tooltip content={<PainTooltip />} />
                <ReferenceLine y={2} stroke="#d4a853" strokeDasharray="6 4" label={{ value: 'Phase 2 gate', position: 'right', fill: '#d4a853', fontSize: 10 }} />
                {settings.baseline?.sittingPain != null && (
                  <ReferenceLine y={settings.baseline.sittingPain} stroke="#555" strokeDasharray="2 4" />
                )}
                <Line type="monotone" dataKey="pain" stroke="#ef4444" strokeWidth={2} dot={<PainDot />} activeDot={{ r: 6 }} name="Sitting Pain" />
              </LineChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 text-[10px] text-gray-500">
              {['lift', 'mobility', 'recovery', 'rest', 'flare'].map(t => (
                <span key={t} className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: DAY_TYPE_COLORS[t] }} />
                  {DAY_TYPE_LABELS[t]}
                </span>
              ))}
            </div>
          </>
        ) : (
          <p className="text-sm text-gray-600 py-8 text-center">No pain data yet. Log your first entry.</p>
        )}
      </StaticCard>
      </div>

      <div ref={sectionRefs.tightness} className="scroll-mt-28">
      <StaticCard title="Tightness Trend">
        {tightnessData.length > 0 ? (
          <ResponsiveContainer width="100%" height={chartHeight}>
            <BarChart data={tightnessData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#666' }} />
              <YAxis domain={[0, 3]} ticks={[1, 2, 3]} tickFormatter={v => ['', 'Low', 'Med', 'High'][v]} tick={{ fontSize: 10, fill: '#666' }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="tightness" fill="#d4a853" radius={[4, 4, 0, 0]} name="Tightness" />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-sm text-gray-600 py-8 text-center">No tightness data yet.</p>
        )}
      </StaticCard>
      </div>

      <div ref={sectionRefs.sleep} className="scroll-mt-28">
      <StaticCard title="Sleep Hours">
        {sleepData.length > 0 ? (
          <ResponsiveContainer width="100%" height={chartHeight}>
            <AreaChart data={sleepData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#666' }} />
              <YAxis domain={[4, 12]} tick={{ fontSize: 10, fill: '#666' }} />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine y={7} stroke="#22c55e" strokeDasharray="6 4" label={{ value: '7h target', position: 'right', fill: '#22c55e', fontSize: 10 }} />
              <Area type="monotone" dataKey="hours" stroke="#6366f1" fill="rgba(99,102,241,0.15)" strokeWidth={2} name="Sleep" />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-sm text-gray-600 py-8 text-center">No sleep data yet.</p>
        )}
      </StaticCard>

      </div>

      <div ref={sectionRefs.habits} className="scroll-mt-28">
      <StaticCard title="Habit Completion">
        <ResponsiveContainer width="100%" height={chartHeight}>
          <BarChart data={habitData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
            <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#666' }} />
            <YAxis domain={[0, 100]} tickFormatter={v => `${v}%`} tick={{ fontSize: 10, fill: '#666' }} />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine y={80} stroke="#d4a853" strokeDasharray="6 4" />
            <Bar dataKey="completion" fill="#22c55e" radius={[4, 4, 0, 0]} name="Completion %" />
          </BarChart>
        </ResponsiveContainer>
      </StaticCard>

      </div>

      {/* Training — MFR + Tension consistency grouped under one nav anchor */}
      <div ref={sectionRefs.training} className="scroll-mt-28 space-y-6">
      <StaticCard
        title="MFR Consistency"
        subtitle={`Last ${days.length}d · % of days each site was hit`}
      >
        <div className="space-y-2">
          {mfrConsistency.map(row => (
            <div key={row.id} className="space-y-1">
              <div className="flex items-baseline justify-between text-xs">
                <span className="text-gray-300">{row.label}</span>
                <span className="text-gray-500 tabular-nums">
                  {row.doneDays}/{row.totalDays}
                  {row.avgMinutes != null && (
                    <span className="text-gray-600 ml-1.5">· {row.avgMinutes}m avg</span>
                  )}
                </span>
              </div>
              <div className="h-2 bg-charcoal-700 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${row.pct >= 80 ? 'bg-green-500' : row.pct >= 50 ? 'bg-amber' : 'bg-red-500/60'}`}
                  style={{ width: `${row.pct}%`, transition: 'width 280ms cubic-bezier(0.23, 1, 0.32, 1)' }}
                />
              </div>
            </div>
          ))}
        </div>
      </StaticCard>

      {/* Coach's Focus — Under-tension exercise consistency */}
      <StaticCard
        title="Under-Tension Consistency"
        subtitle={`% of days each exercise hit ${TENSION_ROUND_TARGET} rounds`}
      >
        <div className="space-y-2">
          {tensionConsistency.map(row => (
            <div key={row.id} className="space-y-1">
              <div className="flex items-baseline justify-between text-xs">
                <span className="text-gray-300">{row.label}</span>
                <span className="text-gray-500 tabular-nums">{row.doneDays}/{row.totalDays}</span>
              </div>
              <div className="h-2 bg-charcoal-700 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${row.pct >= 80 ? 'bg-green-500' : row.pct >= 50 ? 'bg-amber' : 'bg-red-500/60'}`}
                  style={{ width: `${row.pct}%`, transition: 'width 280ms cubic-bezier(0.23, 1, 0.32, 1)' }}
                />
              </div>
            </div>
          ))}
        </div>
      </StaticCard>

      {/* Time Under Tension — total seconds spent per exercise across range.
          Rounds are multiplied by an estimated seconds-per-round (15s default,
          with per-exercise overrides in useHabits.js). */}
      <StaticCard
        title="Time Under Tension"
        subtitle={`Last ${days.length}d · est. — ${fmtDur(tensionTUTTotalSec)} total`}
        badge={{ label: 'est.', className: 'bg-charcoal-600 text-gray-500' }}
      >
        {tensionTUTTotalSec < 1 ? (
          <p className="text-sm text-gray-600 py-6 text-center">
            No tension rounds logged yet — tap a round in Today to start tracking time under tension.
          </p>
        ) : (
          <div className="space-y-2">
            {tensionTUT.map(row => {
              const pct = Math.round((row.totalSec / tensionTUTMax) * 100)
              return (
                <div key={row.id} className="space-y-1">
                  <div className="flex items-baseline justify-between text-xs gap-2">
                    <span className="text-gray-300 truncate">{row.label}</span>
                    <span className="text-gray-500 tabular-nums flex-shrink-0">
                      <span className="text-gray-200 font-semibold">{fmtDur(row.totalSec)}</span>
                      <span className="text-gray-600 ml-1.5">
                        · {row.totalRounds} rd × {row.secPerRound}s
                      </span>
                    </span>
                  </div>
                  <div className="h-2 bg-charcoal-700 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-rose-400/70"
                      style={{ width: `${pct}%`, transition: 'width 280ms cubic-bezier(0.23, 1, 0.32, 1)' }}
                    />
                  </div>
                </div>
              )
            })}
            <p className="text-[10px] text-gray-600 pt-1 leading-relaxed">
              Estimate based on the trainer's 10–20s/round protocol. Use it for
              trend direction, not exact dosage.
            </p>
          </div>
        )}
      </StaticCard>

      </div>

      {/* Strength — PRs + progression grouped */}
      <div ref={sectionRefs.strength} className="scroll-mt-28 space-y-6">
      <StaticCard title="Personal Records" subtitle={prs.length > 0 ? `${prs.length} lifts` : ''}>
        {prs.length === 0 ? (
          <p className="text-sm text-gray-600 py-6 text-center">Log a lift with weight to start tracking PRs.</p>
        ) : (
          <ul className="space-y-2">
            {prs.slice(0, 8).map(pr => (
              <li key={pr.id} className="flex items-center justify-between bg-charcoal-700/60 rounded-xl px-3 py-2">
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-gray-200 truncate">{pr.name}</p>
                  <p className="text-[10px] text-gray-500">{pr.date}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="text-sm font-heading font-bold text-gray-100">{pr.weight}</span>
                  {pr.isRecent && (
                    <span className="text-[9px] uppercase tracking-wider bg-amber/15 text-amber px-1.5 py-0.5 rounded-full">New</span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </StaticCard>

      <StaticCard title="Strength Progression">
        {trendableExercises.length === 0 ? (
          <p className="text-sm text-gray-600 py-6 text-center">Log weights on 3+ sessions of the same lift to see a trend.</p>
        ) : (
          <div className="space-y-4">
            {trendableExercises.slice(0, 6).map(ex => {
              const first = ex.points[0]
              const last = ex.points[ex.points.length - 1]
              const delta = last.topWeight - first.topWeight
              const deltaLabel = delta > 0 ? `+${delta}` : `${delta}`
              const deltaColor = delta > 0 ? 'text-green-400' : delta < 0 ? 'text-red-400' : 'text-gray-500'
              return (
                <div key={ex.id} className="bg-charcoal-700/40 rounded-xl p-3">
                  <div className="flex items-baseline justify-between mb-1">
                    <p className="text-xs text-gray-300 font-medium truncate">{ex.name}</p>
                    <div className="flex items-baseline gap-2 text-[10px] flex-shrink-0">
                      <span className="text-gray-500">{ex.points.length} sessions</span>
                      <span className={`${deltaColor} font-semibold`}>{deltaLabel}</span>
                    </div>
                  </div>
                  <ExerciseSpark points={ex.points} />
                </div>
              )
            })}
          </div>
        )}
      </StaticCard>

      </div>

      <div ref={sectionRefs.gate} className="scroll-mt-28">
      <StaticCard title={`Phase ${settings.currentPhase} → ${settings.currentPhase + 1} Gate`}>
        <div className="space-y-2">
          {gate.criteria.map((c, i) => (
            <div key={i} className="flex items-start gap-3">
              <div className={`flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 ${
                c.met ? 'bg-green-500 border-green-500' : 'border-gray-600'
              }`}>
                {c.met && (
                  <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" className="w-3 h-3">
                    <polyline points="20,6 9,17 4,12"/>
                  </svg>
                )}
              </div>
              <div>
                <p className={`text-sm ${c.met ? 'text-green-400' : 'text-gray-300'}`}>{c.label}</p>
                <p className="text-xs text-gray-500">{c.description}</p>
              </div>
            </div>
          ))}
        </div>
        {gate.ready && (
          <div className="bg-amber/10 border border-amber/30 rounded-xl px-4 py-3 text-center mt-3">
            <p className="text-amber font-heading font-semibold">Ready for Phase {settings.currentPhase + 1}!</p>
            <p className="text-xs text-amber/60 mt-1">All gate criteria have been met.</p>
          </div>
        )}
      </StaticCard>

      </div>

      <div className="h-4" />
    </div>
  )
}
