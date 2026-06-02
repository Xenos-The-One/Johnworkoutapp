import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react'
import CompletionRing from '../components/CompletionRing'
import PhaseBadge from '../components/PhaseBadge'
import CheckItem from '../components/CheckItem'
import ExerciseList from '../components/ExerciseList'
import GrowthTree, { STARTERS } from '../components/GrowthTree'
import QuickNav from '../components/QuickNav'
import { todayKey, formatDisplay, weeksInPhase, getDayOfWeek } from '../utils/dates'
import { getCustomExercisesForDate } from '../hooks/useCustomExercises'
import { getLastSession } from '../utils/performance'
import { calculateStreak } from '../utils/gateCheck'
import { useCelebration } from '../hooks/useCelebration'
import {
  MFR_DURATION_OPTIONS,
  DEFAULT_MFR_DURATION,
  TENSION_ROUND_TARGET,
  TENSION_DAILY_TARGET,
  WORK_BREAK_TARGET,
  MFR_DAILY_MINUTES_TARGET,
  MFR_DAILY_TARGET,
} from '../hooks/useHabits'
import { getMFRForDate, getTUTForDate, loadProtocolOverrides, loadProtocolPickN, BASELINE_MFR, BASELINE_TENSION } from '../utils/protocol'
import ExerciseEditSheet from '../components/ExerciseEditSheet'

// ─── Trainer protocol — static metadata paired with state paths ───
// Each MFR site is one check + a duration toggle (2–5 min). Pick the time
// you actually held it for; the check is the scoring signal.
const MFR_SITE_META = {
  gluteAnt:    { label: 'Glute Anterior 45',         sublabel: 'Ball into anterior glute — 45° angle' },
  glutePost:   { label: 'Glute Posterior 45',        sublabel: 'Lacrosse ball into posterior glute — 45° angle' },
  glutealFold: { label: 'Gluteal Fold',              sublabel: 'Ball into the gluteal fold (where glute meets hamstring)' },
  itBand:      { label: 'Iliotibial Band (Side Thigh)', sublabel: 'Foam roll the IT band along the outer thigh, both legs' },
  tfl:         { label: 'TFL',                       sublabel: 'Ball on the TFL just below the ASIS' },
  calf:        { label: 'Calves',                    sublabel: 'Foam roll / ball — gastroc + soleus, both legs' },
  plantar:     { label: 'Plantar rolls',             sublabel: 'Lacrosse / spiky ball under the arch — both feet' },
  pec:         { label: 'Pec rolls',                 sublabel: 'Ball into pec minor / major — pin & sweep, both sides' },
  lat:         { label: 'Latissimus Dorso',          sublabel: 'Foam roll lats from armpit to mid-back, both sides' },
  abdominal:   { label: 'Abdominal rolls',           sublabel: 'Slow ball/roller pass over abs + obliques to release tension' },
}

// Six under-tension exercises. Each = 5 rounds of quality work.
// You only have to clear 3 per day (TENSION_DAILY_TARGET) — pick whichever 3.
const TENSION_META = {
  plank:         { label: 'Plank',                           sublabel: '5 rounds × 10–20s bodyweight quality contractions' },
  tspine:        { label: 'T-spine extension w/ barbell',    sublabel: '5 rounds — barbell on back, extend through the upper thoracic' },
  abduction:     { label: 'Isolated abduction chambers',     sublabel: '5 rounds — slow, deliberate abduction holds' },
  hamstring:     { label: 'Active hamstring + med ball',     sublabel: '5 rounds — bilateral stance, med ball stretch' },
  ballSmash:     { label: 'Ball smash',                      sublabel: '5 rounds — slam / smash drills against a wall' },
  runningMan:    { label: 'Running man',                     sublabel: '5 rounds each side — alternating drive, controlled tempo' },
}

// ─── Reusable collapsible section wrapper ───
// Controlled (accordion mode) or uncontrolled depending on whether `isOpen` is passed.
// Tuned per Emil's animation principles:
//   • duration 220ms (≤300ms), custom ease-out (no ease-in on UI)
//   • animates height + opacity together
//   • interruptible — uses transitions, not keyframes
function CollapsibleSection({
  id,
  title,
  badge,
  defaultOpen = false,
  isOpen,
  onToggle,
  doneCount,
  totalCount,
  children,
  sectionRef,
}) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen)
  const open = isOpen !== undefined ? isOpen : internalOpen
  const toggle = () => (onToggle ? onToggle(id) : setInternalOpen(v => !v))

  const contentRef = useRef(null)
  const [height, setHeight] = useState(open ? 'auto' : 0)
  const [shouldRender, setShouldRender] = useState(open)
  const firstRender = useRef(true)

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      setShouldRender(open)
      setHeight(open ? 'auto' : 0)
      return
    }

    const el = contentRef.current
    if (!el) return

    if (open) {
      setShouldRender(true)
      requestAnimationFrame(() => {
        const h = el.scrollHeight
        setHeight(0)
        el.offsetHeight // eslint-disable-line no-unused-expressions
        requestAnimationFrame(() => setHeight(h))
      })
    } else {
      const h = el.scrollHeight
      setHeight(h)
      el.offsetHeight // eslint-disable-line no-unused-expressions
      requestAnimationFrame(() => setHeight(0))
    }
  }, [open])

  const handleTransitionEnd = useCallback((e) => {
    if (e.target !== contentRef.current) return
    if (open) {
      setHeight('auto')
    } else {
      setShouldRender(false)
    }
  }, [open])

  // Use a small tolerance because Coach's `done` is now fractional (each
  // tension round = 0.2 point). Display rounds to 1 decimal so the chip
  // shows e.g. "6.2/11" — visibly tick on every round-click.
  const complete = totalCount != null && totalCount > 0 && Math.abs(doneCount - totalCount) < 0.01
  const doneDisplay = Number.isInteger(doneCount) ? doneCount : Math.round(doneCount * 10) / 10

  return (
    <section
      ref={sectionRef}
      id={id ? `section-${id}` : undefined}
      className={`rounded-2xl transition-colors duration-200 ${
        complete ? 'bg-charcoal-800 ring-1 ring-green-500/20' : 'bg-charcoal-800'
      }`}
    >
      <button
        onClick={toggle}
        className="w-full text-left px-4 py-3 active:scale-[0.995] transition-transform duration-150"
        style={{ transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)' }}
      >
        <div className="flex items-center gap-2">
          <svg
            className="w-4 h-4 text-gray-400 flex-shrink-0"
            style={{
              transform: `rotate(${open ? 90 : 0}deg)`,
              transition: 'transform 220ms cubic-bezier(0.23, 1, 0.32, 1)',
            }}
            viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
          >
            <polyline points="9,6 15,12 9,18"/>
          </svg>
          <h2 className="font-heading text-base font-semibold text-gray-100 flex-1 min-w-0 truncate">{title}</h2>
          {totalCount != null && totalCount > 0 && (
            <span className={`text-xs font-medium flex-shrink-0 tabular-nums ${complete ? 'text-green-400' : 'text-gray-400'}`}>
              {complete ? '✓ ' : ''}{doneDisplay}/{totalCount}
            </span>
          )}
        </div>
        {badge && (
          <span className={`inline-block text-[11px] px-2.5 py-0.5 rounded-full mt-1.5 ml-6 ${badge.className || ''}`}>
            {badge.label}
          </span>
        )}
      </button>

      <div
        ref={contentRef}
        onTransitionEnd={handleTransitionEnd}
        style={{
          height: typeof height === 'number' ? `${height}px` : height,
          overflow: 'hidden',
          opacity: open ? 1 : 0,
          transition: 'height 220ms cubic-bezier(0.23, 1, 0.32, 1), opacity 180ms cubic-bezier(0.23, 1, 0.32, 1)',
          willChange: 'height',
        }}
      >
        {shouldRender && (
          <div className="space-y-3 px-4 pb-4">
            {children}
          </div>
        )}
      </div>
    </section>
  )
}

// ─── Quick nav chips — horizontal scroll, tap to jump+expand a section ───
// Compute how many movement breaks fit between work start and end at the
// configured interval. E.g. 08:00–18:00 with 60-min interval → 10 breaks,
// but we cap at WORK_BREAK_TARGET (4) to keep it achievable and consistent
// with calcCompletion's scoring target.
function computeBreakTarget(workStart, workEnd, interval) {
  const [sh, sm] = (workStart || '08:00').split(':').map(Number)
  const [eh, em] = (workEnd || '18:00').split(':').map(Number)
  const startMin = sh * 60 + (sm || 0)
  const endMin = eh * 60 + (em || 0)
  const span = Math.max(0, endMin - startMin)
  const intv = interval || 60
  const natural = Math.floor(span / intv)
  return Math.min(natural, WORK_BREAK_TARGET)
}

export default function Today({ settings, habits, logs, customExercises, updateSettings, exerciseOverrides }) {
  const dateStr = todayKey()
  const dow = getDayOfWeek(dateStr)
  const isWeekend = dow === 'saturday' || dow === 'sunday'
  const day = habits.getDay(dateStr)
  const completion = habits.getCompletion(dateStr)
  const weeks = weeksInPhase(settings.phaseStartDate)
  const streak = useMemo(() => calculateStreak(habits.habits || {}), [habits.habits])
  const { celebrate } = useCelebration()

  // Fire confetti + flyby when completion hits 100%
  const prevCompletion = useRef(completion)
  useEffect(() => {
    if (completion >= 100 && prevCompletion.current < 100) {
      celebrate({ confetti: true, flyby: true })
    }
    prevCompletion.current = completion
  }, [completion, celebrate])

  // Evolution toast (visible even when scrolled past the scene)
  const [evoToast, setEvoToast] = useState(null)
  const evoToastTimer = useRef(null)
  const handleEvolve = useCallback((data) => {
    setEvoToast(data)
    if (evoToastTimer.current) clearTimeout(evoToastTimer.current)
    evoToastTimer.current = setTimeout(() => setEvoToast(null), 3500)
  }, [])

  // ─── Exercise edit sheet ───
  // Tap the pencil icon on any MFR/Tension row → bottom sheet opens with the
  // current effective values. Baseline edits route to settings.protocol.overrides
  // (so they merge non-destructively over the hardcoded BASELINE_* lists);
  // custom edits write back to the customExercises store. Restore default
  // clears the override entry entirely.
  const [editingExercise, setEditingExercise] = useState(null)

  const handleSaveBaseline = useCallback((id, patch) => {
    if (!updateSettings) return
    const currentOverrides = (settings.protocol && settings.protocol.overrides) || {}
    updateSettings({
      protocol: {
        ...(settings.protocol || {}),
        overrides: { ...currentOverrides, [id]: { ...(currentOverrides[id] || {}), ...patch } },
      },
    })
  }, [settings.protocol, updateSettings])

  const handleClearBaseline = useCallback((id) => {
    if (!updateSettings) return
    const currentOverrides = (settings.protocol && settings.protocol.overrides) || {}
    const next = { ...currentOverrides }
    delete next[id]
    updateSettings({
      protocol: { ...(settings.protocol || {}), overrides: next },
    })
  }, [settings.protocol, updateSettings])

  const handleSaveCustom = useCallback((id, patch) => {
    customExercises?.updateExercise?.(id, patch)
  }, [customExercises])

  // Resolve the baseline default for an exercise (used by the sheet for
  // "is this value still default?" comparison + Restore Default).
  const getBaselineDefault = useCallback((id, category) => {
    const list = category === 'mfr' ? BASELINE_MFR : BASELINE_TENSION
    return list.find(item => item.id === id) || null
  }, [])

  // ─── Starter selection ───
  // Settings.starterMode controls the behavior:
  //   • 'rotate' (default) — date-hashed pick across the full STARTERS list
  //     so the companion changes daily. Deterministic: same date = same pick.
  //   • 'locked' — always use settings.starter.
  // The switch lives in Settings; today's scene just shows whichever starter
  // the mode resolves to (no inline swap button).
  const STARTER_KEYS = useMemo(() => Object.keys(STARTERS), [])
  const dateHash = useMemo(() => {
    let h = 0
    for (let i = 0; i < dateStr.length; i++) h = ((h << 5) - h) + dateStr.charCodeAt(i)
    return Math.abs(h)
  }, [dateStr])
  const rotatedStarter = STARTER_KEYS[dateHash % STARTER_KEYS.length] || 'charmander'
  const lockedStarter = settings.starter || 'charmander'
  const effectiveStarter = (settings.starterMode === 'locked') ? lockedStarter : rotatedStarter

  const customForToday = useMemo(
    () => getCustomExercisesForDate(customExercises?.exercises || [], dateStr, settings.currentPhase),
    [customExercises?.exercises, dateStr, settings.currentPhase],
  )

  // Merged trainer protocol: baseline + custom MFR/TUT entries the user added
  // in Settings. These drive the rendered list, the completion math, and
  // (transitively) the pet's evolution thresholds.
  const protocolOverrides = useMemo(() => loadProtocolOverrides(), [settings])
  const protocolPickN = useMemo(() => loadProtocolPickN(), [settings])
  const activeMFRList = useMemo(
    () => getMFRForDate(customExercises?.exercises || [], dateStr, settings.currentPhase, protocolOverrides),
    [customExercises?.exercises, dateStr, settings.currentPhase, protocolOverrides],
  )
  const activeTUTList = useMemo(
    () => getTUTForDate(customExercises?.exercises || [], dateStr, settings.currentPhase, protocolOverrides),
    [customExercises?.exercises, dateStr, settings.currentPhase, protocolOverrides],
  )

  const lastSessions = useMemo(() => {
    const map = {}
    customForToday.forEach(ex => {
      if (!ex.id) return
      const last = getLastSession(habits.habits, ex.id, dateStr)
      if (last) map[ex.id] = last
    })
    return map
  }, [customForToday, habits.habits, dateStr])

  const morning = day.morning || {}
  const work = day.work || {}
  const trainingExercises = day.training?.exercises || {}
  const trainingPerformance = day.training?.performance || {}
  const evening = day.evening || {}
  const trainer = day.trainer || {}
  const trainerMfrDone = trainer.mfrDone || {}
  const trainerMfrMinutes = trainer.mfrMinutes || {}
  const trainerTension = trainer.tension || {}

  // Dynamic work block config
  const breakTarget = useMemo(
    () => computeBreakTarget(settings.workStartTime, settings.workEndTime, settings.movementBreakInterval),
    [settings.workStartTime, settings.workEndTime, settings.movementBreakInterval],
  )
  const breakInterval = settings.movementBreakInterval || 60
  const workStartLabel = settings.workStartTime || '08:00'
  const workEndLabel = settings.workEndTime || '18:00'

  // ─── Count helpers ───
  // Morning — water + creatine. (Diaphragmatic breathing removed; MFR is in Training.)
  const morningChecks = [morning.water, morning.creatine]
  const morningDoneCount = morningChecks.filter(Boolean).length
  const morningTotalCount = morningChecks.length

  // Work — movement breaks. Each break counts toward the section progress
  // so the "Work 3/4" chip moves with every increment.
  const workDoneCount = Math.min(breakTarget, work.movementBreaks || 0)
  const workTotalCount = breakTarget

  // Evening — magnesium + 4-7-8 only.
  const eveningDoneCount = [evening.magnesium, evening.breathing478].filter(Boolean).length
  const eveningTotalCount = 2

  // Coach's Focus progress —
  //   • 5 MFR sites: each scores 1 when checked
  //   • Under-tension: 6 exercises, each = 1 point when all 5 rounds land.
  //     "Pick 3" is a soft daily target shown as a badge, but every extra
  //     still contributes to the %.
  //   • 1 mirror check
  // Total = 5 + 6 + 1 = 12.
  // Raw count of all MFR sites checked, computed against the live merged
  // list (baseline + custom). Used for the "Pick N · X/Y" badge.
  const mfrFullyDoneCount = activeMFRList.reduce(
    (sum, site) => sum + (trainerMfrDone[site.id] ? 1 : 0), 0,
  )
  // Day target = configured pickN clamped to the list length. Anything past
  // that is bonus that doesn't move the bar.
  const mfrPickTarget = Math.min(protocolPickN.mfrPickN || MFR_DAILY_TARGET, activeMFRList.length || MFR_DAILY_TARGET)
  const mfrDoneCount = Math.min(mfrPickTarget, mfrFullyDoneCount)
  // Sum of held minutes across *checked* sites — accumulated today.
  // Bilateral items double the per-side duration.
  const mfrMinutesTotal = activeMFRList.reduce((sum, site) => {
    if (!trainerMfrDone[site.id]) return sum
    const m = trainerMfrMinutes[site.id]
    const perSide = typeof m === 'number' && m > 0 ? m : (site.minutesPerSide || DEFAULT_MFR_DURATION)
    return sum + (site.bilateral !== false ? perSide * 2 : perSide)
  }, 0)
  // Tension: same merge-aware scoring as MFR. Each exercise's own rounds
  // target is respected, and the day caps at the configured tutPickN.
  const tutPickTarget = Math.min(protocolPickN.tutPickN || TENSION_DAILY_TARGET, activeTUTList.length || TENSION_DAILY_TARGET)
  const tensionRawPoints = activeTUTList.reduce((sum, ex) => {
    const target = ex.rounds || TENSION_ROUND_TARGET
    return sum + Math.min(target, trainerTension[ex.id] || 0) / target
  }, 0)
  const tensionCompletedCount = Math.min(tutPickTarget, tensionRawPoints)
  // Count of exercises with all rounds — used by the "Pick N" badge below.
  const tensionFullyDoneCount = activeTUTList.reduce(
    (sum, ex) => sum + ((trainerTension[ex.id] || 0) >= (ex.rounds || TENSION_ROUND_TARGET) ? 1 : 0), 0,
  )
  const trainerDoneCount = mfrDoneCount + tensionCompletedCount + (trainer.standingMirror ? 1 : 0)
  const trainerTotalCount = mfrPickTarget + tutPickTarget + 1

  // ─── Accordion state: one section open at a time ───
  // Coach's Focus is the primary section — open by default.
  const [openSection, setOpenSection] = useState('trainer')

  const sectionRefs = {
    custom: useRef(null),
    trainer: useRef(null),
    morning: useRef(null),
    work: useRef(null),
    evening: useRef(null),
  }

  const handleOpen = useCallback((id) => {
    setOpenSection(prev => {
      const next = prev === id ? null : id
      if (next) {
        // Scroll to section smoothly so user doesn't lose position
        requestAnimationFrame(() => {
          const el = sectionRefs[id]?.current
          if (el) {
            const rect = el.getBoundingClientRect()
            const offset = rect.top + window.scrollY - 72 // below sticky header
            window.scrollTo({ top: offset, behavior: 'smooth' })
          }
        })
      }
      return next
    })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Chips follow the actual flow of the day: Morning → Training → Work → Evening.
  // Custom (if any scheduled today) sits next to Training.
  const quickNavSections = [
    { id: 'morning', icon: '🌅', label: 'AM', done: morningDoneCount, total: morningTotalCount },
    { id: 'trainer', icon: '🎯', label: 'Training', done: trainerDoneCount, total: trainerTotalCount },
    ...(customForToday.length > 0 ? [{ id: 'custom', icon: '⭐', label: 'Custom', done: 0, total: 0 }] : []),
    ...(!isWeekend ? [{ id: 'work', icon: '💼', label: 'Work', done: workDoneCount, total: workTotalCount }] : []),
    { id: 'evening', icon: '🌙', label: 'PM', done: eveningDoneCount, total: eveningTotalCount },
  ]

  return (
    <div className="px-4 pt-6 space-y-3 pb-2">
      {/* Sticky header */}
      <div className="sticky top-0 z-40 -mx-4 px-4 pt-safe py-2 bg-charcoal-900/95 backdrop-blur-sm border-b border-white/5 space-y-2">
        <div className="flex items-center justify-between">
          <div className="min-w-0">
            <h1 className="font-heading text-lg font-bold text-gray-100 truncate">{formatDisplay(dateStr)}</h1>
            <PhaseBadge phase={settings.currentPhase} weeks={weeks} />
          </div>
          <CompletionRing percent={completion} size={44} />
        </div>
        {/* Quick nav chips */}
        <QuickNav sections={quickNavSections} openId={openSection} onOpen={handleOpen} />
      </div>

      {/* Growth Tree */}
      <section className="bg-charcoal-800 rounded-2xl p-3 flex items-center justify-center overflow-hidden">
        <GrowthTree
          streak={streak}
          completionPercent={completion}
          starter={effectiveStarter}
          starterName={settings.starterName || ''}
          onEvolve={handleEvolve}
        />
      </section>

      {/* Custom Exercises */}
      {customForToday.length > 0 && (
        <CollapsibleSection
          id="custom"
          title="My Exercises"
          badge={{ label: 'Custom', className: 'text-amber/70 bg-amber/10' }}
          isOpen={openSection === 'custom'}
          onToggle={handleOpen}
          sectionRef={sectionRefs.custom}
        >
          <ExerciseList
            exercises={customForToday}
            checked={trainingExercises}
            onToggle={(id) => habits.toggleHabit(`training.exercises.${id}`, dateStr)}
            performance={trainingPerformance}
            onUpdatePerformance={(exId, setIdx, field, value) => habits.updatePerformance(exId, setIdx, field, value, dateStr)}
            weightUnit={settings.weightUnit}
            defaultRestSeconds={settings.defaultRestSeconds}
            notifyOnRestEnd={settings.notifyOnRestEnd}
            lastSessions={lastSessions}
          />
        </CollapsibleSection>
      )}

      {/* ═══ MORNING BLOCK ═══ (moved above Training — non-negotiable first) */}
      <CollapsibleSection
        id="morning"
        title="Morning — Water, Creatine"
        badge={{ label: '~5 min · Non-negotiable', className: 'text-amber/70 bg-amber/10' }}
        isOpen={openSection === 'morning'}
        onToggle={handleOpen}
        doneCount={morningDoneCount}
        totalCount={morningTotalCount}
        sectionRef={sectionRefs.morning}
      >
        <CheckItem
          label="500ml water"
          checked={!!morning.water}
          onToggle={() => habits.toggleHabit('morning.water', dateStr)}
        />
        <CheckItem
          label="Creatine"
          sublabel="5g creatine monohydrate"
          checked={!!morning.creatine}
          onToggle={() => habits.toggleHabit('morning.creatine', dateStr)}
        />
      </CollapsibleSection>

      {/* ═══ TRAINING — this week ═══ */}
      <CollapsibleSection
        id="trainer"
        title="Training"
        badge={{ label: 'MFR · Under tension · Mirror', className: 'bg-rose-500/10 text-rose-300' }}
        isOpen={openSection === 'trainer'}
        onToggle={handleOpen}
        doneCount={trainerDoneCount}
        totalCount={trainerTotalCount}
        sectionRef={sectionRefs.trainer}
      >
        {/* ── MFR block — baseline sites + your custom MFRs, pick N = day done ── */}
        <div className="space-y-2">
          <div className="flex items-baseline justify-between pt-1 gap-2 flex-wrap">
            <p className="text-[10px] uppercase tracking-wider text-rose-300/70 font-medium">
              MFR · pick {mfrPickTarget} of {activeMFRList.length} · extras bonus
            </p>
            <div className="flex items-baseline gap-2">
              <span className={`text-[10px] font-semibold tabular-nums ${mfrFullyDoneCount >= mfrPickTarget ? 'text-green-400' : 'text-amber/80'}`}>
                {mfrFullyDoneCount >= mfrPickTarget ? '✓ ' : ''}Pick {mfrPickTarget} · {mfrFullyDoneCount}/{activeMFRList.length}
              </span>
              <span className={`text-[10px] font-semibold tabular-nums ${mfrMinutesTotal >= MFR_DAILY_MINUTES_TARGET ? 'text-green-400' : 'text-gray-400'}`}>
                · {mfrMinutesTotal} / {MFR_DAILY_MINUTES_TARGET} min
              </span>
            </div>
          </div>
          {activeMFRList.map(site => {
            const baselineMeta = MFR_SITE_META[site.id]
            // Override-aware label resolution. If the user has overridden the
            // label/desc, those values land in `site.*` via applyOverrides()
            // in protocol.js. Prefer them over the hardcoded MFR_SITE_META
            // copy so edits actually show up in the UI.
            const override = protocolOverrides[site.id] || {}
            const label = override.label || baselineMeta?.label || site.label
            const sublabel = override.desc || baselineMeta?.sublabel || site.desc || `${site.minutesPerSide || DEFAULT_MFR_DURATION} min${site.bilateral !== false ? '/side · bilateral' : ''}`
            const checked = !!trainerMfrDone[site.id]
            const minutes = trainerMfrMinutes[site.id] || site.minutesPerSide || DEFAULT_MFR_DURATION
            return (
              <MFRCheckRow
                key={site.id}
                label={site.source === 'custom' ? `${label} ★` : label}
                sublabel={sublabel}
                checked={checked}
                minutes={minutes}
                options={MFR_DURATION_OPTIONS}
                onToggle={() => habits.toggleHabit(`trainer.mfrDone.${site.id}`, dateStr)}
                onPickMinutes={(m) => habits.setValue(`trainer.mfrMinutes.${site.id}`, m, dateStr)}
                onEdit={updateSettings ? () => setEditingExercise({
                  id: site.id,
                  label,
                  desc: sublabel,
                  source: site.source,
                  category: 'mfr',
                  minutesPerSide: site.minutesPerSide,
                  bilateral: site.bilateral,
                  enabled: site.enabled !== false,
                }) : undefined}
              />
            )
          })}
        </div>

        {/* ── Under tension — baseline + custom, pick N daily ── */}
        <div className="space-y-2 pt-2">
          <div className="flex items-baseline justify-between">
            <p className="text-[10px] uppercase tracking-wider text-rose-300/70 font-medium">
              Exercises under tension · 5 rounds each
            </p>
            <span className={`text-[10px] font-semibold tabular-nums ${tensionFullyDoneCount >= tutPickTarget ? 'text-green-400' : 'text-amber/80'}`}>
              {tensionFullyDoneCount >= tutPickTarget ? '✓ ' : ''}Pick {tutPickTarget} · {tensionFullyDoneCount}/{activeTUTList.length}
            </span>
          </div>
          {activeTUTList.map(ex => {
            const baselineMeta = TENSION_META[ex.id]
            const override = protocolOverrides[ex.id] || {}
            const label = override.label || baselineMeta?.label || ex.label
            const sublabel = override.desc || baselineMeta?.sublabel || ex.desc || `${ex.rounds || TENSION_ROUND_TARGET} rounds × ${ex.secondsPerRound || 15}s`
            const rounds = trainerTension[ex.id] || 0
            return (
              <TensionRow
                key={ex.id}
                label={ex.source === 'custom' ? `${label} ★` : label}
                sublabel={sublabel}
                rounds={rounds}
                target={ex.rounds || TENSION_ROUND_TARGET}
                onTapRound={() => habits.adjustCounter(`trainer.tension.${ex.id}`, 1, dateStr)}
                onReset={() => habits.adjustCounter(`trainer.tension.${ex.id}`, -rounds, dateStr)}
                onEdit={updateSettings ? () => setEditingExercise({
                  id: ex.id,
                  label,
                  desc: sublabel,
                  source: ex.source,
                  category: 'tension',
                  rounds: ex.rounds,
                  secondsPerRound: ex.secondsPerRound,
                  enabled: ex.enabled !== false,
                }) : undefined}
              />
            )
          })}
        </div>

        <CheckItem
          label="Standing posture — 2 min in front of mirror"
          sublabel="Joint stacking, weight distribution — like session 1"
          checked={!!trainer.standingMirror}
          onToggle={() => habits.toggleHabit('trainer.standingMirror', dateStr)}
        />

        <p className="text-[11px] text-gray-500 italic pt-1 leading-relaxed">
          "Everything I teach you layers progressively based on what you can tolerate. Lock in the MFR and the under-tension work this week." — Shahriyar
        </p>
      </CollapsibleSection>

      {/* ═══ WORK BLOCK ═══ */}
      {/* Posture check removed — standing-neutral mirror check in Coach's
          Focus is the single source of truth for posture now. */}
      {/* Hidden on weekends — no work, no movement breaks needed. */}
      {!isWeekend && (
      <CollapsibleSection
        id="work"
        title="Work — Movement Breaks"
        badge={{ label: `${workStartLabel}–${workEndLabel} · every ${breakInterval}m`, className: 'bg-charcoal-600 text-gray-400' }}
        isOpen={openSection === 'work'}
        onToggle={handleOpen}
        doneCount={workDoneCount}
        totalCount={workTotalCount}
        sectionRef={sectionRefs.work}
      >
        <div className="bg-charcoal-700 rounded-xl p-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-200">Movement breaks</p>
              <p className="text-xs text-gray-500">Stand, walk, hip circles — 2 min every {breakInterval} min</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => habits.decrementBreaks(dateStr)}
                className="w-8 h-8 rounded-full bg-charcoal-600 text-gray-400 flex items-center justify-center active:scale-[0.96] active:bg-charcoal-500 transition-all duration-100"
                style={{ transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)' }}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><line x1="5" y1="12" x2="19" y2="12"/></svg>
              </button>
              <div className="text-center min-w-[3rem]">
                <span className={`text-xl font-bold tabular-nums ${(work.movementBreaks || 0) >= breakTarget ? 'text-amber' : 'text-gray-200'}`}>
                  {work.movementBreaks || 0}
                </span>
                <span className="text-xs text-gray-500">/{breakTarget}</span>
              </div>
              <button
                onClick={() => habits.incrementBreaks(dateStr)}
                className="w-8 h-8 rounded-full bg-amber text-charcoal-900 flex items-center justify-center active:scale-[0.96] active:bg-amber-dark transition-all duration-100"
                style={{ transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)' }}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              </button>
            </div>
          </div>
        </div>
      </CollapsibleSection>
      )}

      {/* ═══ EVENING BLOCK ═══ */}
      {/* Evening release rolled into trainer MFR in Coach's Focus —
          evening is now magnesium + breathing only. */}
      <CollapsibleSection
        id="evening"
        title="Evening — Magnesium & Breath"
        badge={{ label: '~5 min', className: 'bg-charcoal-600 text-gray-400' }}
        isOpen={openSection === 'evening'}
        onToggle={handleOpen}
        doneCount={eveningDoneCount}
        totalCount={eveningTotalCount}
        sectionRef={sectionRefs.evening}
      >
        <CheckItem
          label="Magnesium glycinate"
          sublabel="300-400mg before bed"
          checked={!!evening.magnesium}
          onToggle={() => habits.toggleHabit('evening.magnesium', dateStr)}
        />

        <CheckItem
          label="4-7-8 breathing in bed"
          sublabel="Inhale 4s, hold 7s, exhale 8s — 4 cycles"
          checked={!!evening.breathing478}
          onToggle={() => habits.toggleHabit('evening.breathing478', dateStr)}
        />
      </CollapsibleSection>

      <div className="h-4" />

      {evoToast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 evo-toast-fixed">
          <div className="flex items-center gap-3 bg-charcoal-900/95 backdrop-blur-md border border-amber/40 rounded-2xl px-5 py-3 shadow-xl shadow-amber/10">
            <img
              src={evoToast.sprite}
              alt={evoToast.to}
              className="w-10 h-10"
              style={{ imageRendering: 'pixelated' }}
              draggable={false}
            />
            <div>
              <p className="text-amber font-heading font-bold text-sm">✨ Evolved!</p>
              <p className="text-[11px] text-gray-300">{evoToast.from} → {evoToast.to}</p>
            </div>
          </div>
        </div>
      )}

      {editingExercise && (
        <ExerciseEditSheet
          exercise={editingExercise}
          baselineDefaults={editingExercise.source === 'baseline'
            ? getBaselineDefault(editingExercise.id, editingExercise.category)
            : null}
          onClose={() => setEditingExercise(null)}
          onSaveBaseline={handleSaveBaseline}
          onClearBaseline={handleClearBaseline}
          onSaveCustom={handleSaveCustom}
        />
      )}
    </div>
  )
}

// ─── Counter row — +/- buttons with target display, like the work-break counter ───
function CounterItem({ label, sublabel, value, target, unit, step = 1, onDec, onInc }) {
  const complete = value >= target
  return (
    <div className={`rounded-xl p-3 transition-colors duration-200 ${complete ? 'bg-green-500/5 ring-1 ring-green-500/20' : 'bg-charcoal-700'}`}>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-gray-200">{label}</p>
          {sublabel && <p className="text-xs text-gray-500 mt-0.5">{sublabel}</p>}
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={onDec}
            className="w-8 h-8 rounded-full bg-charcoal-600 text-gray-400 flex items-center justify-center active:scale-[0.96] transition-transform duration-100"
            style={{ transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)' }}
            aria-label="Decrease"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><line x1="5" y1="12" x2="19" y2="12"/></svg>
          </button>
          <div className="text-center min-w-[3.5rem]">
            <span className={`text-lg font-bold tabular-nums ${complete ? 'text-green-400' : 'text-gray-200'}`}>
              {value}
            </span>
            <span className="text-xs text-gray-500">/{target} {unit}</span>
          </div>
          <button
            onClick={onInc}
            className={`w-8 h-8 rounded-full flex items-center justify-center active:scale-[0.96] transition-all duration-100 ${complete ? 'bg-green-500/80 text-charcoal-900' : 'bg-amber text-charcoal-900'}`}
            style={{ transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)' }}
            aria-label="Increase"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── MFR check row — single done-checkbox + a 2/3/4/5 min duration pill row ───
// The check is the scoring signal (calcCompletion only looks at trainer.mfrDone).
// The minute pick is informational and persists to trainer.mfrMinutes so the
// Progress tab can chart it. Tapping the row body toggles the check; tapping
// a minute pill picks that duration (and auto-checks if not already checked,
// since picking minutes is a strong signal you actually did it).
function MFRCheckRow({ label, sublabel, checked, minutes, options, onToggle, onPickMinutes, onEdit }) {
  // Two distinct click targets — eliminates the iOS "hover-then-tap" quirk
  // where a clickable parent + inner button required two taps to register.
  // Top zone = checkbox + label (toggles done). Pill zone = minutes (picks
  // duration + auto-checks if not yet checked). Neither nests inside a
  // role="button" container, so iOS treats each tap as immediate.
  const handleMinuteTap = (m) => {
    onPickMinutes(m)
    if (!checked) onToggle()
  }
  return (
    <div
      className={`rounded-xl p-3 transition-colors duration-200 ${
        checked ? 'bg-green-500/5 ring-1 ring-green-500/20' : 'bg-charcoal-700'
      }`}
      style={{ transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)' }}
    >
      {/* Top zone — checkbox + label (toggle target) */}
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-start gap-3 text-left active:scale-[0.995]"
        style={{ transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)' }}
        aria-pressed={checked}
        aria-label={`${label} — ${checked ? 'completed' : 'tap to mark complete'}, ${minutes} min held`}
      >
        <div
          className={`flex-shrink-0 w-6 h-6 rounded-md border-2 flex items-center justify-center mt-0.5 transition-all duration-200 ${
            checked ? 'bg-green-500 border-green-500' : 'border-gray-500 bg-charcoal-800/40'
          }`}
          style={{ transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)' }}
        >
          {checked && (
            <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5 check-pop">
              <polyline points="20,6 9,17 4,12"/>
            </svg>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className={`text-sm ${checked ? 'text-gray-300' : 'text-gray-200'}`}>{label}</p>
          {sublabel && <p className="text-xs text-gray-500 mt-0.5">{sublabel}</p>}
        </div>
        {onEdit && (
          <span
            role="button"
            tabIndex={0}
            onClick={(e) => { e.stopPropagation(); onEdit() }}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); onEdit() } }}
            className="flex-shrink-0 w-7 h-7 -mt-0.5 -mr-1 rounded-md text-gray-500 hover:text-amber active:text-amber transition-colors flex items-center justify-center cursor-pointer"
            aria-label={`Edit ${label}`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
              <path d="M12 20h9"/>
              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>
            </svg>
          </span>
        )}
      </button>
      {/* Bottom zone — minute pills (independent click targets, no parent onClick) */}
      <div className="mt-2.5 ml-9 flex items-center gap-1.5">
        <span className="text-[10px] uppercase tracking-wider text-gray-500 mr-1">Held</span>
        {options.map(m => {
          const active = m === minutes
          return (
            <button
              key={m}
              type="button"
              onClick={() => handleMinuteTap(m)}
              className={`min-w-[2.25rem] px-2 py-1 rounded-md text-[11px] font-semibold tabular-nums transition-all duration-150 active:scale-[0.96] ${
                active
                  ? checked
                    ? 'bg-green-500/80 text-charcoal-900'
                    : 'bg-amber text-charcoal-900'
                  : 'bg-charcoal-800/70 text-gray-400 hover:text-gray-200'
              }`}
              style={{ transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)' }}
              aria-pressed={active}
              aria-label={`${m} minutes`}
            >
              {m}m
            </button>
          )
        })}
      </div>
    </div>
  )
}

// ─── Tension row — label + 5 round-pills. Tap fills next pill.
// Long-press (500ms) anywhere on the pill strip resets. Check-pop on final pill.
function TensionRow({ label, sublabel, rounds, target, onTapRound, onReset, onEdit }) {
  const complete = rounds >= target
  const longPressTimer = useRef(null)
  const didLongPress = useRef(false)

  const handleTap = () => {
    if (didLongPress.current) {
      didLongPress.current = false
      return
    }
    if (rounds < target) onTapRound()
  }

  const handlePressStart = () => {
    didLongPress.current = false
    if (rounds > 0) {
      longPressTimer.current = setTimeout(() => {
        didLongPress.current = true
        onReset()
      }, 500)
    }
  }
  const handlePressEnd = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current)
      longPressTimer.current = null
    }
  }

  return (
    <div className={`rounded-xl p-3 transition-colors duration-200 ${complete ? 'bg-green-500/5 ring-1 ring-green-500/20' : 'bg-charcoal-700'}`}>
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="min-w-0">
          <p className={`text-sm ${complete ? 'text-gray-300' : 'text-gray-200'}`}>{label}</p>
          {sublabel && <p className="text-xs text-gray-500 mt-0.5">{sublabel}</p>}
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className={`text-[11px] font-semibold tabular-nums ${complete ? 'text-green-400' : 'text-gray-400'}`}>
            {complete ? '✓' : `${rounds}/${target}`}
          </span>
          {onEdit && (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onEdit() }}
              className="w-7 h-7 -mr-1 rounded-md text-gray-500 hover:text-amber active:text-amber transition-colors flex items-center justify-center"
              aria-label={`Edit ${label}`}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
                <path d="M12 20h9"/>
                <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>
              </svg>
            </button>
          )}
        </div>
      </div>
      <button
        onClick={handleTap}
        onTouchStart={handlePressStart}
        onTouchEnd={handlePressEnd}
        onTouchCancel={handlePressEnd}
        onMouseDown={handlePressStart}
        onMouseUp={handlePressEnd}
        onMouseLeave={handlePressEnd}
        className="w-full flex gap-1.5 active:scale-[0.98] transition-transform duration-150"
        style={{ transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)' }}
        aria-label={rounds < target ? `Mark round ${rounds + 1} of ${target}` : `${label} complete — long-press to reset`}
      >
        {Array.from({ length: target }).map((_, i) => {
          const filled = i < rounds
          const isLastFilled = filled && i === rounds - 1
          return (
            <span
              key={i}
              className={`flex-1 h-7 rounded-full border-2 transition-colors duration-200 flex items-center justify-center ${
                filled ? 'bg-amber border-amber' : 'border-gray-600 bg-charcoal-800/40'
              } ${isLastFilled && complete ? 'check-pop' : ''}`}
              style={{ transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)' }}
            >
              {filled && (
                <svg viewBox="0 0 24 24" fill="none" stroke="#0f0f0f" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3">
                  <polyline points="20,6 9,17 4,12"/>
                </svg>
              )}
            </span>
          )
        })}
      </button>
    </div>
  )
}
