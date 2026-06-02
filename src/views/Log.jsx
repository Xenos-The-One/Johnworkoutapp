import React, { useState, useEffect, useMemo } from 'react'
import { todayKey, formatShort } from '../utils/dates'
import { isLiftDay } from '../utils/schedule'
import { useCelebration } from '../hooks/useCelebration'
import CollapsibleCard from '../components/CollapsibleCard'

const FLARE_LOCATIONS = [
  { id: 'pelvicFloor', label: 'Pelvic floor' },
  { id: 'sittingAche', label: 'Sitting ache' },
  { id: 'radiatingLeg', label: 'Radiating leg' },
  { id: 'urinary', label: 'Urinary urgency' },
  { id: 'lowBack', label: 'Low back' },
  { id: 'other', label: 'Other' },
]

// Field groupings — each card writes ONLY its own field set, leaving other
// parts of the day's log untouched. This is the key behavioural fix: morning
// weight no longer overwrites evening sittingTolerance.
const MORNING_FIELDS = ['bodyWeight', 'morningTightness', 'sleepHours', 'sleepQuality', 'sittingPain']
const ANYTIME_FIELDS = ['sittingTolerance', 'stressLevel']
const EVENING_FIELDS = [
  'standingComfort',
  'preSessionPain',
  'postSessionPain',
  'postGymResponse',
  'flareLocations',
  'flareTrigger',
  'notes',
]

const EMPTY_FORM = {
  sittingPain: 0,
  morningTightness: 'low',
  standingComfort: 'comfortable',
  postGymResponse: 'none',
  sleepHours: 7,
  sleepQuality: 3,
  preSessionPain: 0,
  postSessionPain: 0,
  stressLevel: 3,
  sittingTolerance: 0,
  bodyWeight: '',
  flareLocations: [],
  flareTrigger: '',
  notes: '',
}

const derivePostGymResponse = (pre, post) => {
  if (post == null || pre == null) return null
  const delta = post - pre
  if (post >= 6 || delta >= 3) return 'flare'
  if (delta >= 1 || post >= 3) return 'mild'
  return 'none'
}

const yesterdayKey = () => {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  return d.toISOString().slice(0, 10)
}
const tomorrowKey = () => {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  return d.toISOString().slice(0, 10)
}

const formatSavedAt = (iso) => {
  if (!iso) return ''
  try {
    const d = new Date(iso)
    return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  } catch {
    return ''
  }
}

// Helper — true if every field in `keys` exists in `touched`.
const allTouched = (touched, keys) => keys.every(k => touched.includes(k))

export default function Log({ logs, settings }) {
  const [date, setDate] = useState(todayKey())
  const existing = logs.getLogForDate(date)
  const liftDay = isLiftDay(date)
  const recent = logs.getRecentLogs(5)
  const baseline = settings?.baseline
  const { celebrate } = useCelebration()

  const [form, setForm] = useState(EMPTY_FORM)
  const [savedCard, setSavedCard] = useState(null)

  // Hydrate form from the existing log, but only show field values the user
  // has actually touched. Untouched fields keep their empty-form defaults so
  // they read as "not yet logged" rather than "false zero".
  useEffect(() => {
    if (existing) {
      const touched = (existing._meta && Array.isArray(existing._meta.touched))
        ? existing._meta.touched
        : Object.keys(existing).filter(k => k !== 'date' && k !== '_meta') // legacy: assume all present
      const next = { ...EMPTY_FORM }
      for (const k of touched) {
        if (k in existing && k !== 'date' && k !== '_meta') next[k] = existing[k]
      }
      // Always rehydrate notes/flare arrays defensively
      next.flareLocations = Array.isArray(existing.flareLocations) ? existing.flareLocations : []
      next.flareTrigger = existing.flareTrigger || ''
      next.notes = existing.notes || ''
      setForm(next)
    } else {
      setForm(EMPTY_FORM)
    }
  }, [date, existing])

  const touchedSet = useMemo(() => {
    if (!existing) return []
    if (existing._meta && Array.isArray(existing._meta.touched)) return existing._meta.touched
    // Legacy entries — assume all their stored keys are touched.
    return Object.keys(existing).filter(k => k !== 'date' && k !== '_meta')
  }, [existing])

  const savedAt = (existing && existing._meta?.savedAt) || {}

  const morningDone = allTouched(touchedSet, ['bodyWeight'])  // morning is considered started once weight is in
  const eveningDone = allTouched(touchedSet, ['standingComfort']) || touchedSet.includes('notes')
  const anytimeDone = touchedSet.includes('sittingTolerance') || touchedSet.includes('stressLevel')

  const flashSaved = (which) => {
    setSavedCard(which)
    setTimeout(() => setSavedCard(prev => (prev === which ? null : prev)), 1800)
  }

  const handleSaveMorning = () => {
    const payload = {
      date,
      bodyWeight: form.bodyWeight === '' || form.bodyWeight == null ? null : Number(form.bodyWeight),
      morningTightness: form.morningTightness,
      sleepHours: form.sleepHours,
      sleepQuality: form.sleepQuality,
      sittingPain: form.sittingPain,
    }
    logs.saveLog(payload, MORNING_FIELDS)
    celebrate({ confetti: true, flyby: false })
    flashSaved('morning')
  }

  const handleSaveAnytime = () => {
    const payload = {
      date,
      sittingTolerance: form.sittingTolerance,
      stressLevel: form.stressLevel,
    }
    logs.saveLog(payload, ANYTIME_FIELDS)
    celebrate({ confetti: true, flyby: false })
    flashSaved('anytime')
  }

  const handleSaveEvening = () => {
    const derivedResponse = liftDay
      ? (derivePostGymResponse(form.preSessionPain, form.postSessionPain) || form.postGymResponse)
      : form.postGymResponse
    const payload = {
      date,
      standingComfort: form.standingComfort,
      preSessionPain: form.preSessionPain,
      postSessionPain: form.postSessionPain,
      postGymResponse: derivedResponse,
      flareLocations: form.flareLocations,
      flareTrigger: form.flareTrigger,
      notes: form.notes,
    }
    logs.saveLog(payload, EVENING_FIELDS)
    celebrate({ confetti: true, flyby: true })
    flashSaved('evening')
  }

  const toggleFlareLocation = (id) => {
    setForm(f => ({
      ...f,
      flareLocations: f.flareLocations.includes(id)
        ? f.flareLocations.filter(x => x !== id)
        : [...f.flareLocations, id],
    }))
  }

  const showFlareDetails = liftDay && (form.postSessionPain >= 5 || form.postGymResponse === 'flare')

  const ToggleGroup = ({ value, options, onChange }) => (
    <div className="flex gap-2">
      {options.map(opt => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={`flex-1 py-2.5 px-2 rounded-xl text-xs font-medium transition-all duration-200 active:scale-[0.97] ${
            value === opt.value
              ? 'bg-amber text-charcoal-900'
              : 'bg-charcoal-600 text-gray-400 active:bg-charcoal-500'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )

  const SavedHint = ({ field }) => {
    if (!touchedSet.includes(field)) return null
    return (
      <span className="text-[10px] text-green-400/70 ml-2" aria-label={`saved at ${formatSavedAt(savedAt[field])}`}>
        ✓ saved {formatSavedAt(savedAt[field])}
      </span>
    )
  }

  const baselineDelta = baseline && typeof baseline.sittingPain === 'number'
    ? form.sittingPain - baseline.sittingPain
    : null

  const SaveButton = ({ onClick, label, isSaved }) => (
    <button
      onClick={onClick}
      className={`w-full py-3.5 rounded-xl text-sm font-semibold transition-all duration-200 active:scale-[0.98] ${
        isSaved
          ? 'bg-green-500/20 text-green-400 border border-green-500/30'
          : 'bg-amber text-charcoal-900 active:bg-amber-dark'
      }`}
    >
      {isSaved ? 'Saved · ' + new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : label}
    </button>
  )

  return (
    <div className="px-4 pt-6 space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold text-gray-100">Symptom Log</h1>
        <p className="text-xs text-gray-500 mt-1">Log what you know now — come back later for the rest.</p>
      </div>

      {/* Date selector + quick chips */}
      <div className="bg-charcoal-800 rounded-2xl p-4 space-y-3">
        <label className="block text-xs text-gray-500 uppercase tracking-wider">Date</label>
        <input
          type="date"
          value={date}
          onChange={e => setDate(e.target.value)}
          className="w-full bg-charcoal-700 text-gray-200 rounded-xl px-4 py-3 text-sm border border-charcoal-600 focus:border-amber/50 focus:outline-none transition-colors"
        />
        <div className="flex gap-2">
          {[
            { key: yesterdayKey(), label: 'Yesterday' },
            { key: todayKey(), label: 'Today' },
            { key: tomorrowKey(), label: 'Tomorrow' },
          ].map(c => (
            <button
              key={c.label}
              onClick={() => setDate(c.key)}
              className={`flex-1 py-2 rounded-xl text-xs font-medium transition-all active:scale-[0.97] ${
                date === c.key
                  ? 'bg-amber/15 text-amber border border-amber/30'
                  : 'bg-charcoal-700 text-gray-400 border border-charcoal-600'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Morning card ── */}
      <div className="bg-charcoal-800 rounded-2xl p-4 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-heading text-lg font-semibold text-gray-100">Log this morning</h2>
            <p className="text-[11px] text-gray-500 mt-0.5">Weight, sleep, how the morning feels</p>
          </div>
          {morningDone && <span className="text-[10px] text-amber" aria-hidden>☀️</span>}
        </div>

        {/* Body Weight — primary, big and centered */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs text-gray-500 uppercase tracking-wider">
              Body Weight
              <SavedHint field="bodyWeight" />
            </label>
            <span className="text-[10px] text-gray-600">{settings?.weightUnit || 'lb'}</span>
          </div>
          <input
            type="number"
            inputMode="decimal"
            value={form.bodyWeight ?? ''}
            onChange={e => setForm(f => ({ ...f, bodyWeight: e.target.value }))}
            placeholder="—"
            className="w-full bg-charcoal-700 text-gray-100 rounded-xl px-4 py-4 text-xl text-center font-heading font-semibold border border-charcoal-600 focus:border-amber/50 focus:outline-none transition-colors [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none placeholder-gray-600"
          />
        </div>

        {/* Morning Tightness */}
        <div>
          <label className="block text-xs text-gray-500 uppercase tracking-wider mb-2">
            Morning Pelvic Tightness
            <SavedHint field="morningTightness" />
          </label>
          <ToggleGroup
            value={form.morningTightness}
            options={[
              { value: 'low', label: 'Low' },
              { value: 'medium', label: 'Medium' },
              { value: 'high', label: 'High' },
            ]}
            onChange={v => setForm(f => ({ ...f, morningTightness: v }))}
          />
        </div>

        {/* Sitting pain on waking */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs text-gray-500 uppercase tracking-wider">
              Sitting Pain on Waking
              <SavedHint field="sittingPain" />
            </label>
            <div className="flex items-baseline gap-2">
              <span className={`text-lg font-bold ${form.sittingPain <= 2 ? 'text-green-400' : form.sittingPain <= 5 ? 'text-amber' : 'text-red-400'}`}>
                {form.sittingPain}/10
              </span>
              {baselineDelta !== null && (
                <span className={`text-[10px] ${baselineDelta < 0 ? 'text-green-400' : baselineDelta > 0 ? 'text-red-400' : 'text-gray-500'}`}>
                  {baselineDelta > 0 ? '+' : ''}{baselineDelta} vs baseline
                </span>
              )}
            </div>
          </div>
          <input
            type="range"
            min="0"
            max="10"
            step="1"
            value={form.sittingPain}
            onChange={e => setForm(f => ({ ...f, sittingPain: Number(e.target.value) }))}
          />
          <div className="flex justify-between text-[10px] text-gray-600 mt-1">
            <span>None</span><span>Severe</span>
          </div>
        </div>

        {/* Sleep Hours */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs text-gray-500 uppercase tracking-wider">
              Sleep Hours
              <SavedHint field="sleepHours" />
            </label>
            <span className="text-lg font-bold text-gray-200">{form.sleepHours}h</span>
          </div>
          <input
            type="range"
            min="3"
            max="10"
            step="0.5"
            value={form.sleepHours}
            onChange={e => setForm(f => ({ ...f, sleepHours: Number(e.target.value) }))}
          />
          <div className="flex justify-between text-[10px] text-gray-600 mt-1">
            <span>3h</span><span>10h</span>
          </div>
        </div>

        {/* Sleep Quality */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs text-gray-500 uppercase tracking-wider">
              Sleep Quality
              <SavedHint field="sleepQuality" />
            </label>
            <span className="text-lg font-bold text-gray-200">{form.sleepQuality}/5</span>
          </div>
          <input
            type="range"
            min="1"
            max="5"
            step="1"
            value={form.sleepQuality}
            onChange={e => setForm(f => ({ ...f, sleepQuality: Number(e.target.value) }))}
          />
          <div className="flex justify-between text-[10px] text-gray-600 mt-1">
            <span>Poor</span><span>Excellent</span>
          </div>
        </div>

        <SaveButton
          onClick={handleSaveMorning}
          label="Log this morning"
          isSaved={savedCard === 'morning'}
        />
      </div>

      {/* ── Anytime card ── */}
      <div className="bg-charcoal-800 rounded-2xl p-4 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-heading text-lg font-semibold text-gray-100">During the day</h2>
            <p className="text-[11px] text-gray-500 mt-0.5">Snapshot anytime — sitting tolerance, stress</p>
          </div>
          {anytimeDone && <span className="text-[10px] text-amber" aria-hidden>☁️</span>}
        </div>

        {/* Sitting Tolerance */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs text-gray-500 uppercase tracking-wider">
              Sitting Tolerance
              <SavedHint field="sittingTolerance" />
            </label>
            <span className="text-lg font-bold text-gray-200">{form.sittingTolerance || 0} min</span>
          </div>
          <input
            type="range"
            min="0"
            max="120"
            step="5"
            value={form.sittingTolerance || 0}
            onChange={e => setForm(f => ({ ...f, sittingTolerance: Number(e.target.value) }))}
          />
          <div className="flex justify-between text-[10px] text-gray-600 mt-1">
            <span>0</span><span>2h+</span>
          </div>
          <p className="text-[10px] text-gray-600 mt-1">Longest comfortable sit before discomfort.</p>
        </div>

        {/* Stress level */}
        <div>
          <label className="block text-xs text-gray-500 uppercase tracking-wider mb-2">
            Stress Level
            <SavedHint field="stressLevel" />
          </label>
          <ToggleGroup
            value={form.stressLevel}
            options={[
              { value: 1, label: '1 Calm' },
              { value: 2, label: '2' },
              { value: 3, label: '3' },
              { value: 4, label: '4' },
              { value: 5, label: '5 Wired' },
            ]}
            onChange={v => setForm(f => ({ ...f, stressLevel: Number(v) }))}
          />
        </div>

        <SaveButton
          onClick={handleSaveAnytime}
          label="Save snapshot"
          isSaved={savedCard === 'anytime'}
        />
      </div>

      {/* ── Evening card ── */}
      <div className="bg-charcoal-800 rounded-2xl p-4 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-heading text-lg font-semibold text-gray-100">Log this evening</h2>
            <p className="text-[11px] text-gray-500 mt-0.5">Standing comfort, training response, notes</p>
          </div>
          {eveningDone && <span className="text-[10px] text-amber" aria-hidden>🌙</span>}
        </div>

        {/* Standing Comfort */}
        <div>
          <label className="block text-xs text-gray-500 uppercase tracking-wider mb-2">
            Standing Comfort
            <SavedHint field="standingComfort" />
          </label>
          <ToggleGroup
            value={form.standingComfort}
            options={[
              { value: 'comfortable', label: 'Comfortable' },
              { value: 'mild', label: 'Mild discomfort' },
              { value: 'painful', label: 'Painful' },
            ]}
            onChange={v => setForm(f => ({ ...f, standingComfort: v }))}
          />
        </div>

        {/* Lift-day-only block: pre/post pain */}
        {liftDay && (
          <div className="bg-charcoal-700/50 rounded-xl p-3 space-y-4">
            <p className="text-[10px] text-amber/70 uppercase tracking-widest">Training day</p>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs text-gray-500 uppercase tracking-wider">
                  Pre-session pain
                  <SavedHint field="preSessionPain" />
                </label>
                <span className="text-base font-bold text-gray-200">{form.preSessionPain}/10</span>
              </div>
              <input
                type="range"
                min="0"
                max="10"
                step="1"
                value={form.preSessionPain}
                onChange={e => setForm(f => ({ ...f, preSessionPain: Number(e.target.value) }))}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs text-gray-500 uppercase tracking-wider">
                  Post-session pain
                  <SavedHint field="postSessionPain" />
                </label>
                <div className="flex items-baseline gap-2">
                  <span className={`text-base font-bold ${form.postSessionPain <= 2 ? 'text-green-400' : form.postSessionPain <= 5 ? 'text-amber' : 'text-red-400'}`}>
                    {form.postSessionPain}/10
                  </span>
                  {form.postSessionPain > 0 && (
                    <span className={`text-[10px] ${form.postSessionPain - form.preSessionPain <= 0 ? 'text-green-400' : form.postSessionPain - form.preSessionPain >= 3 ? 'text-red-400' : 'text-amber'}`}>
                      Δ {form.postSessionPain - form.preSessionPain >= 0 ? '+' : ''}{form.postSessionPain - form.preSessionPain}
                    </span>
                  )}
                </div>
              </div>
              <input
                type="range"
                min="0"
                max="10"
                step="1"
                value={form.postSessionPain}
                onChange={e => setForm(f => ({ ...f, postSessionPain: Number(e.target.value) }))}
              />
            </div>

            <div>
              <label className="block text-xs text-gray-500 uppercase tracking-wider mb-2">Overall response</label>
              <ToggleGroup
                value={form.postGymResponse}
                options={[
                  { value: 'none', label: 'None' },
                  { value: 'mild', label: 'Mild' },
                  { value: 'flare', label: 'Flare' },
                ]}
                onChange={v => setForm(f => ({ ...f, postGymResponse: v }))}
              />
              <p className="text-[10px] text-gray-600 mt-1">Auto-set from pre/post delta. Override if needed.</p>
            </div>

            {showFlareDetails && (
              <div className="space-y-3 pt-2 border-t border-charcoal-600">
                <div>
                  <label className="block text-xs text-red-400/80 uppercase tracking-wider mb-2">Flare location</label>
                  <div className="flex flex-wrap gap-2">
                    {FLARE_LOCATIONS.map(loc => (
                      <button
                        key={loc.id}
                        onClick={() => toggleFlareLocation(loc.id)}
                        className={`px-3 py-1.5 rounded-full text-[11px] font-medium transition-all active:scale-[0.97] ${
                          form.flareLocations.includes(loc.id)
                            ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                            : 'bg-charcoal-600 text-gray-400 border border-charcoal-500'
                        }`}
                      >
                        {loc.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-red-400/80 uppercase tracking-wider mb-2">Suspected trigger</label>
                  <input
                    type="text"
                    value={form.flareTrigger}
                    onChange={e => setForm(f => ({ ...f, flareTrigger: e.target.value }))}
                    placeholder="e.g. heavy hip thrust, long sit, stress meeting..."
                    className="w-full bg-charcoal-700 text-gray-200 rounded-xl px-4 py-2.5 text-xs border border-charcoal-600 focus:border-red-500/40 focus:outline-none transition-colors placeholder-gray-600"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Notes */}
        <div>
          <label className="block text-xs text-gray-500 uppercase tracking-wider mb-2">
            Notes
            <SavedHint field="notes" />
          </label>
          <textarea
            value={form.notes}
            onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
            placeholder="Anything worth noting today — what helped, what didn't."
            rows={3}
            className="w-full bg-charcoal-700 text-gray-200 rounded-xl px-4 py-3 text-sm border border-charcoal-600 focus:border-amber/50 focus:outline-none transition-colors resize-none placeholder-gray-600"
          />
        </div>

        <SaveButton
          onClick={handleSaveEvening}
          label="Log this evening"
          isSaved={savedCard === 'evening'}
        />
      </div>

      {/* Recent Entries */}
      {recent.length > 0 ? (
        <CollapsibleCard title="Recent Entries" subtitle={`${recent.length} logs`} noPad>
          {recent.map(entry => {
            const t = (entry._meta && Array.isArray(entry._meta.touched))
              ? entry._meta.touched
              : Object.keys(entry).filter(k => k !== 'date' && k !== '_meta')
            const hasMorning = MORNING_FIELDS.some(f => t.includes(f))
            const hasAnytime = ANYTIME_FIELDS.some(f => t.includes(f))
            const hasEvening = EVENING_FIELDS.some(f => t.includes(f))
            return (
              <div key={entry.date} className="bg-charcoal-700/50 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-300">{formatShort(entry.date)}</span>
                    <span className="text-[10px] text-gray-500" aria-label="day completion dots">
                      <span className={hasMorning ? 'opacity-100' : 'opacity-25'}>☀️</span>
                      <span className={hasAnytime ? 'opacity-100' : 'opacity-25'}>☁️</span>
                      <span className={hasEvening ? 'opacity-100' : 'opacity-25'}>🌙</span>
                    </span>
                  </div>
                  {typeof entry.sittingPain === 'number' && t.includes('sittingPain') && (
                    <span className={`text-sm font-bold ${entry.sittingPain <= 2 ? 'text-green-400' : entry.sittingPain <= 5 ? 'text-amber' : 'text-red-400'}`}>
                      Pain: {entry.sittingPain}/10
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-gray-500">
                  {t.includes('morningTightness') && <span>Tightness: {entry.morningTightness}</span>}
                  {t.includes('sleepHours') && <span>Sleep: {entry.sleepHours}h</span>}
                  {t.includes('stressLevel') && typeof entry.stressLevel === 'number' && <span>Stress: {entry.stressLevel}/5</span>}
                  {t.includes('sittingTolerance') && typeof entry.sittingTolerance === 'number' && entry.sittingTolerance > 0 && (
                    <span>Sit: {entry.sittingTolerance}m</span>
                  )}
                  {t.includes('bodyWeight') && entry.bodyWeight != null && (
                    <span>Wt: {entry.bodyWeight}{settings?.weightUnit || 'lb'}</span>
                  )}
                </div>
                {entry.flareLocations?.length > 0 && (
                  <p className="text-[10px] text-red-400/80 mt-2">Flare: {entry.flareLocations.join(', ')}{entry.flareTrigger ? ` — ${entry.flareTrigger}` : ''}</p>
                )}
                {entry.notes && <p className="text-xs text-gray-500 mt-2 italic">{entry.notes}</p>}
              </div>
            )
          })}
        </CollapsibleCard>
      ) : (
        <div className="bg-charcoal-800/60 rounded-2xl p-6 text-center border border-charcoal-700 border-dashed">
          <p className="text-sm text-gray-300 font-medium">Nothing logged yet</p>
          <p className="text-xs text-gray-500 mt-1">Your first log lives here — start with the Morning card above.</p>
        </div>
      )}

      <div className="h-4" />
    </div>
  )
}
