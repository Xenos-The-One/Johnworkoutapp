import React, { useState, useMemo } from 'react'
import RestTimer from './RestTimer'

// ──────────────────────────────────────────────────────────────
// Progressive overload recommendation
// ──────────────────────────────────────────────────────────────
const recommendNextWeight = (lastSession, weightUnit = 'lb') => {
  if (!lastSession || !lastSession.sets || lastSession.sets.length === 0) return null
  const setsWithWeight = lastSession.sets.filter(s => s.weight > 0)
  if (setsWithWeight.length === 0) return null
  const topWeight = Math.max(...setsWithWeight.map(s => s.weight))
  const efforts = setsWithWeight.map(s => s.effort).filter(Boolean)
  const step = weightUnit === 'kg' ? 2.5 : 5
  let suggested = topWeight
  let reason = 'Match last session'
  if (efforts.length > 0) {
    const allEasy = efforts.every(e => e === 'easy')
    const anyHard = efforts.some(e => e === 'hard')
    if (allEasy) { suggested = topWeight + step; reason = 'All sets felt easy → push up' }
    else if (anyHard) { reason = 'Hard sets last time → hold weight' }
    else { reason = 'Mixed effort → repeat to consolidate' }
  }
  return { weight: suggested, reason, last: topWeight }
}

const EFFORT_OPTIONS = [
  { id: 'easy',   label: 'Easy',    color: 'bg-green-500/20 text-green-300 border-green-500/40', dot: 'bg-green-400' },
  { id: 'medium', label: 'Struggle',color: 'bg-amber/20 text-amber border-amber/40',             dot: 'bg-amber' },
  { id: 'hard',   label: 'Hard',    color: 'bg-red-500/20 text-red-300 border-red-500/40',       dot: 'bg-red-400' },
]

function EffortChips({ value, onChange }) {
  return (
    <div className="flex gap-1.5 mt-1.5">
      {EFFORT_OPTIONS.map(opt => (
        <button key={opt.id} onClick={() => onChange(value === opt.id ? null : opt.id)}
          className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-semibold border transition-all ${
            value === opt.id ? opt.color : 'bg-charcoal-700 text-gray-500 border-charcoal-600 active:text-gray-300'
          }`}>
          {opt.label}
        </button>
      ))}
    </div>
  )
}

function SetRow({ setNum, reps, repsUnit, weight, effort, onRepsChange, onWeightChange, onEffortChange, trackWeight, weightUnit, lastSet, suggestedWeight }) {
  const effortMeta = EFFORT_OPTIONS.find(e => e.id === effort)
  return (
    <div className="bg-charcoal-800/60 rounded-xl p-3 mb-2">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-gray-400 uppercase">Set {setNum}</span>
          {effortMeta && <span className={`w-2 h-2 rounded-full ${effortMeta.dot}`} />}
        </div>
        {lastSet && (
          <span className="text-[10px] text-gray-600">
            Last: {lastSet.reps || '—'}{trackWeight && lastSet.weight > 0 ? ` × ${lastSet.weight}${weightUnit || 'lb'}` : ''}
          </span>
        )}
      </div>
      <div className="flex items-stretch gap-2">
        <div className="flex-1">
          <label className="block text-[10px] text-gray-500 uppercase mb-1">{repsUnit || 'Reps'}</label>
          <input type="number" inputMode="numeric" value={reps ?? ''} onChange={e => onRepsChange(e.target.value === '' ? '' : Number(e.target.value))}
            placeholder={lastSet ? String(lastSet.reps || '') : '0'}
            className="w-full bg-charcoal-700 text-gray-100 rounded-lg px-3 py-2.5 text-xl font-heading font-bold text-center border border-charcoal-600 focus:border-amber/50 focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none placeholder-gray-700"
          />
        </div>
        {trackWeight && (
          <div className="flex-1">
            <label className="block text-[10px] text-gray-500 uppercase mb-1">{weightUnit || 'lb'}</label>
            <input type="number" inputMode="decimal" value={weight ?? ''} onChange={e => onWeightChange(e.target.value === '' ? '' : Number(e.target.value))}
              placeholder={suggestedWeight ? String(suggestedWeight) : (lastSet ? String(lastSet.weight || '') : '0')}
              className="w-full bg-charcoal-700 text-amber rounded-lg px-3 py-2.5 text-xl font-heading font-bold text-center border border-charcoal-600 focus:border-amber/50 focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none placeholder-amber/25"
            />
          </div>
        )}
      </div>
      <EffortChips value={effort} onChange={onEffortChange} />
    </div>
  )
}

// ──────────────────────────────────────────────────────────────
// SwapSheet — bottom-sheet modal for inline exercise customization
// "Swap" tab: create or pick a replacement exercise on the spot
// "Tweak" tab: rest timer and weight unit overrides
// swapOnly=true collapses to just the Swap tab (used for sub-exercises)
// ──────────────────────────────────────────────────────────────
function SwapSheet({
  exercise,
  override,
  alternativePool,
  defaultRestSeconds,
  globalWeightUnit,
  onUpdateOverride,
  onClearOverride,
  onAddCustomExercise,
  onUpdateCustomExercise,
  swapOnly = false,
  exerciseLabel,   // "Exercise" | "Stretch" | "Warm-up"
  onClose,
}) {
  const [tab, setTab] = useState('swap')
  const currentAlt = alternativePool.find(a => a.id === override?.alternativeId)
  const currentRest = override?.restSeconds ?? ''
  const currentUnit = override?.weightUnit || ''

  // Pre-fill form from current alt (if any), else from original exercise
  const src = currentAlt || exercise
  const [name, setName]           = useState(currentAlt ? currentAlt.name : (exercise._origName || exercise.name))
  const [desc, setDesc]           = useState(src.desc || '')
  const [sets, setSets]           = useState(src.sets || 3)
  const [reps, setReps]           = useState(src.reps || 10)
  const [repsUnit, setRepsUnit]   = useState(src.repsUnit || '')
  const [trackWeight, setTrackWeight] = useState(src.trackWeight === true)

  const handleSaveSwap = () => {
    if (!name.trim()) return
    if (currentAlt && onUpdateCustomExercise) {
      // Edit the existing custom exercise in place
      onUpdateCustomExercise(currentAlt.id, {
        name: name.trim(), desc: desc.trim(),
        sets: Number(sets) || 3, reps: Number(reps) || 10, repsUnit, trackWeight,
      })
      // Override already points to currentAlt.id — no need to re-set
    } else {
      // Create a brand-new custom exercise and apply it immediately
      const id = `custom_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`
      onAddCustomExercise?.({
        id, name: name.trim(), desc: desc.trim(),
        sets: Number(sets) || 3, reps: Number(reps) || 10, repsUnit, trackWeight,
        restSeconds: 90, days: 'all', phases: [1, 2, 3],
      })
      onUpdateOverride(exercise.id, { alternativeId: id })
    }
    onClose()
  }

  const handlePickExisting = (alt) => {
    onUpdateOverride(exercise.id, { alternativeId: alt.id })
    onClose()
  }

  const handleReset = () => {
    onClearOverride?.(exercise.id)
    onClose()
  }

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/60 z-40" style={{ backdropFilter: 'blur(2px)' }} onClick={onClose} />

      {/* Sheet — top gap keeps status bar / header icons visible */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-charcoal-800 rounded-t-3xl flex flex-col shadow-2xl"
        style={{ maxHeight: 'calc(100dvh - 80px)' }}>

        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-0.5 flex-shrink-0">
          <div className="w-12 h-1 rounded-full bg-charcoal-500" />
        </div>

        {/* Header */}
        <div className="px-5 pt-2 pb-3 flex items-start justify-between flex-shrink-0">
          <div className="flex-1 min-w-0 pr-3">
            <p className="text-[10px] uppercase tracking-wider text-gray-500 mb-0.5">{exerciseLabel || 'Exercise'}</p>
            <h3 className="font-heading text-lg font-bold text-gray-100 leading-tight truncate">
              {exercise._origName || exercise.name}
            </h3>
            {currentAlt && (
              <p className="text-[11px] text-amber mt-0.5 truncate">↳ Swapped: {currentAlt.name}</p>
            )}
          </div>
          <button onClick={onClose} className="flex-shrink-0 p-1 text-gray-500 active:text-gray-300 mt-0.5">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-5 h-5">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        {/* Tabs (hidden when swapOnly) */}
        {!swapOnly && (
          <div className="px-5 flex gap-2 mb-1 flex-shrink-0">
            {[['swap', '🔄 Swap'], ['tweak', '⚙️ Tweak']].map(([t, label]) => (
              <button key={t} onClick={() => setTab(t)}
                className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-all ${tab === t ? 'bg-amber text-charcoal-900' : 'bg-charcoal-700 text-gray-400 active:bg-charcoal-600'}`}>
                {label}
              </button>
            ))}
          </div>
        )}

        {/* Scrollable body — bottom padding clears nav bar + floating timer */}
        <div className="overflow-y-auto flex-1 px-5 py-3 space-y-4" style={{ paddingBottom: 'calc(9rem + env(safe-area-inset-bottom, 0px))' }}>

          {/* ── SWAP TAB ── */}
          {(tab === 'swap' || swapOnly) && (
            <>
              {/* Create / edit form */}
              <div className="space-y-3">
                <p className="text-[10px] uppercase tracking-wider text-gray-500">
                  {currentAlt ? 'Edit current swap' : 'Create a swap'}
                </p>

                <div>
                  <label className="block text-[10px] text-gray-500 uppercase tracking-wider mb-1.5">Name</label>
                  <input type="text" value={name} onChange={e => setName(e.target.value)}
                    placeholder="e.g. Banded hip hinge"
                    className="w-full bg-charcoal-700 text-gray-100 rounded-xl px-4 py-3 text-sm border border-charcoal-600 focus:border-amber/50 focus:outline-none placeholder-gray-600"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-gray-500 uppercase tracking-wider mb-1.5">Description / cues <span className="normal-case text-gray-600">(optional)</span></label>
                  <input type="text" value={desc} onChange={e => setDesc(e.target.value)}
                    placeholder="Form notes or reason for sub"
                    className="w-full bg-charcoal-700 text-gray-100 rounded-xl px-4 py-3 text-sm border border-charcoal-600 focus:border-amber/50 focus:outline-none placeholder-gray-600"
                  />
                </div>

                <div className="flex gap-2">
                  <div className="flex-1">
                    <label className="block text-[10px] text-gray-500 uppercase tracking-wider mb-1.5">Sets</label>
                    <input type="number" inputMode="numeric" value={sets} onChange={e => setSets(e.target.value)}
                      className="w-full bg-charcoal-700 text-gray-100 rounded-xl px-3 py-3 text-sm border border-charcoal-600 focus:border-amber/50 focus:outline-none text-center [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-[10px] text-gray-500 uppercase tracking-wider mb-1.5">Reps</label>
                    <input type="number" inputMode="numeric" value={reps} onChange={e => setReps(e.target.value)}
                      className="w-full bg-charcoal-700 text-gray-100 rounded-xl px-3 py-3 text-sm border border-charcoal-600 focus:border-amber/50 focus:outline-none text-center [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-[10px] text-gray-500 uppercase tracking-wider mb-1.5">Unit</label>
                    <select value={repsUnit} onChange={e => setRepsUnit(e.target.value)}
                      className="w-full bg-charcoal-700 text-gray-100 rounded-xl px-1.5 py-3 text-xs border border-charcoal-600 focus:border-amber/50 focus:outline-none text-center">
                      <option value="">reps</option>
                      <option value="sec">sec</option>
                      <option value="min">min</option>
                      <option value="sec/side">sec/side</option>
                      <option value="reps/leg">reps/leg</option>
                    </select>
                  </div>
                </div>

                <button onClick={() => setTrackWeight(!trackWeight)}
                  className={`w-full py-2.5 rounded-xl text-xs font-semibold border transition-all ${trackWeight ? 'bg-amber/15 text-amber border-amber/30' : 'bg-charcoal-700 text-gray-500 border-charcoal-600 active:bg-charcoal-600'}`}>
                  ⚖️ Track weight — {trackWeight ? 'ON' : 'OFF'}
                </button>

                <button onClick={handleSaveSwap} disabled={!name.trim()}
                  className="w-full py-3.5 rounded-xl text-sm font-semibold bg-amber text-charcoal-900 active:bg-amber-dark disabled:opacity-40 transition-all">
                  {currentAlt ? 'Update swap' : 'Save swap'}
                </button>
              </div>

              {/* Pick from saved exercises */}
              {alternativePool.filter(a => a.id !== override?.alternativeId).length > 0 && (
                <div className="space-y-2">
                  <p className="text-[10px] uppercase tracking-wider text-gray-500">Or use a saved exercise</p>
                  {alternativePool.filter(a => a.id !== override?.alternativeId).map(alt => (
                    <button key={alt.id} onClick={() => handlePickExisting(alt)}
                      className="w-full text-left bg-charcoal-700 rounded-xl px-4 py-3 active:bg-charcoal-600 transition-colors">
                      <p className="text-sm text-gray-200 font-medium">{alt.name}</p>
                      <p className="text-[11px] text-gray-500 mt-0.5">
                        {alt.sets}×{alt.reps}{alt.repsUnit ? ` ${alt.repsUnit}` : ''}{alt.desc ? ` · ${alt.desc}` : ''}
                      </p>
                    </button>
                  ))}
                </div>
              )}

              {/* Reset to original */}
              {currentAlt && (
                <button onClick={handleReset}
                  className="w-full py-2.5 rounded-xl text-xs font-semibold bg-red-500/10 text-red-300 border border-red-500/20 active:bg-red-500/20">
                  Reset to original ({exercise._origName || exercise.name})
                </button>
              )}
            </>
          )}

          {/* ── TWEAK TAB ── */}
          {tab === 'tweak' && !swapOnly && (
            <>
              <div>
                <label className="block text-[10px] uppercase tracking-wider text-gray-500 mb-2">Rest between sets</label>
                <div className="flex items-center gap-2">
                  <input type="number" inputMode="numeric" min="0" max="600" step="15" value={currentRest}
                    onChange={e => onUpdateOverride(exercise.id, { restSeconds: e.target.value === '' ? null : Math.max(0, Number(e.target.value)) })}
                    placeholder={`${defaultRestSeconds || 90}s default`}
                    className="flex-1 bg-charcoal-700 text-gray-100 rounded-xl px-3 py-2.5 text-sm border border-charcoal-600 focus:border-amber/50 focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                  />
                  <div className="flex gap-1">
                    {[45, 60, 90, 120, 180].map(s => (
                      <button key={s} onClick={() => onUpdateOverride(exercise.id, { restSeconds: s })}
                        className={`px-2 py-1.5 rounded-lg text-[10px] font-semibold transition-all ${currentRest === s ? 'bg-amber text-charcoal-900' : 'bg-charcoal-700 text-gray-500 active:text-gray-300'}`}>
                        {s < 60 ? `${s}s` : `${s / 60}m`}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {(exercise.trackWeight || currentAlt?.trackWeight) && (
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-gray-500 mb-2">Weight unit</label>
                  <div className="flex gap-2">
                    {[{ id: '', label: `Default (${globalWeightUnit || 'lb'})` }, { id: 'lb', label: 'lb' }, { id: 'kg', label: 'kg' }].map(u => (
                      <button key={u.id || 'default'} onClick={() => onUpdateOverride(exercise.id, { weightUnit: u.id || null })}
                        className={`flex-1 py-2.5 rounded-xl text-xs font-semibold transition-all ${currentUnit === u.id ? 'bg-amber text-charcoal-900' : 'bg-charcoal-700 text-gray-400 active:bg-charcoal-600'}`}>
                        {u.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {override && Object.keys(override).length > 0 && (
                <button onClick={handleReset}
                  className="w-full py-2.5 rounded-xl text-xs font-semibold bg-red-500/10 text-red-300 border border-red-500/20 active:bg-red-500/20">
                  Reset all customizations
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </>
  )
}

// ──────────────────────────────────────────────────────────────
// ExerciseCard — single top-level exercise row
// ──────────────────────────────────────────────────────────────
function ExerciseCard({
  exercise,
  checked,
  performance,
  onToggle,
  onUpdatePerformance,
  weightUnit,
  defaultRestSeconds,
  notifyOnRestEnd,
  lastSession,
  override,
  onUpdateOverride,
  onClearOverride,
  alternativePool = [],
  globalWeightUnit,
  allowCustomize = true,
  onAddCustomExercise,
  onUpdateCustomExercise,
}) {
  const [expanded, setExpanded] = useState(false)
  const [swapOpen, setSwapOpen] = useState(false)
  const hasSets = exercise.sets && exercise.sets > 0
  const timeUnits = ['sec', 'sec/side', 'min', 'min/side', 'min on/off', 'sec on/off']
  const isTimeBased = hasSets && timeUnits.includes(exercise.repsUnit) && !exercise.trackWeight
  const hasTracking = (hasSets || exercise.trackWeight) && !isTimeBased
  const effectiveWeightUnit = exercise.weightUnit || weightUnit
  const restSeconds = exercise.restSeconds || defaultRestSeconds || 90

  const recommendation = useMemo(
    () => exercise.trackWeight ? recommendNextWeight(lastSession, effectiveWeightUnit) : null,
    [lastSession, exercise.trackWeight, effectiveWeightUnit],
  )

  const hasOverride = override && Object.keys(override).length > 0

  // Label for the swap sheet header
  const exerciseLabel = isTimeBased ? 'Myofascial Release / Mobility' : exercise.trackWeight ? 'Exercise' : 'Bodyweight Exercise'

  return (
    <div className={`bg-charcoal-700 rounded-xl overflow-hidden transition-all duration-200 ${checked ? 'ring-1 ring-amber/20' : ''}`}>
      <div className="flex items-start gap-3 p-3">
        {/* Checkbox */}
        <button onClick={onToggle} className="flex-shrink-0 mt-0.5">
          <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${checked ? 'bg-amber border-amber' : 'border-gray-600'}`}>
            {checked && (
              <svg viewBox="0 0 24 24" fill="none" stroke="#0f0f0f" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
                <polyline points="20,6 9,17 4,12"/>
              </svg>
            )}
          </div>
        </button>

        {/* Name + sets row (tap to expand tracking) */}
        <button onClick={() => setExpanded(!expanded)} className="flex-1 text-left min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className={`text-sm font-medium transition-all ${checked ? 'text-gray-500 line-through' : 'text-gray-200'}`}>
              {exercise._alt ? exercise._altName : exercise.name}
              {exercise._alt && (
                <span className="ml-1.5 text-[9px] uppercase tracking-wider text-amber/80 align-middle">↺ swapped</span>
              )}
              {hasOverride && !exercise._alt && (
                <span className="ml-1.5 text-[9px] uppercase tracking-wider text-amber/80 align-middle">custom</span>
              )}
            </span>
            {hasTracking && (
              <svg className={`w-4 h-4 text-gray-500 transition-transform flex-shrink-0 ${expanded ? 'rotate-180' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="6,9 12,15 18,9"/>
              </svg>
            )}
          </div>
          {hasSets && (
            <span className="text-xs text-amber/70">
              {exercise.sets}×{exercise.reps}{exercise.repsUnit ? ` ${exercise.repsUnit}` : ''}
              {recommendation && <span className="text-gray-500"> · target {recommendation.weight}{effectiveWeightUnit || 'lb'}</span>}
            </span>
          )}
          {exercise.desc && <p className="text-[11px] text-gray-500 mt-1 leading-relaxed">{exercise.desc}</p>}
        </button>

        {/* Swap / customize gear button */}
        {allowCustomize && onUpdateOverride && (
          <button onClick={() => setSwapOpen(true)}
            className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
              hasOverride ? 'bg-amber/20 text-amber' : 'bg-charcoal-600 text-gray-500 active:bg-charcoal-500'
            }`}
            aria-label="Swap exercise">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
              <path d="M7 16V4m0 0L3 8m4-4l4 4"/><path d="M17 8v12m0 0l4-4m-4 4l-4-4"/>
            </svg>
          </button>
        )}
      </div>

      {/* Set tracking panel */}
      {expanded && hasTracking && (
        <div className="px-3 pb-3 pt-0 border-t border-charcoal-600 mt-0">
          <div className="pt-3 space-y-2">
            {recommendation && (
              <div className="bg-amber/10 border border-amber/25 rounded-xl px-3 py-2 flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-amber/70">Suggested target</p>
                  <p className="text-sm font-heading font-bold text-amber">
                    {recommendation.weight} {effectiveWeightUnit || 'lb'}
                    {recommendation.weight !== recommendation.last && (
                      <span className="text-[10px] text-gray-500 ml-1">(was {recommendation.last})</span>
                    )}
                  </p>
                </div>
                <p className="text-[10px] text-gray-500 text-right max-w-[55%]">{recommendation.reason}</p>
              </div>
            )}
            {lastSession && !recommendation && (
              <div className="px-3 py-2 bg-charcoal-800/70 rounded-xl">
                <p className="text-[10px] text-gray-500 mb-0.5">Last session · {lastSession.date}</p>
                <div className="flex flex-wrap gap-x-3 gap-y-0.5">
                  {lastSession.sets.map((s, i) => (
                    <span key={i} className="text-[11px] text-gray-300">
                      <span className="text-gray-500">S{i + 1}</span>{' '}{s.reps || '—'}
                    </span>
                  ))}
                </div>
              </div>
            )}
            <div>
              {Array.from({ length: exercise.sets }, (_, i) => {
                const setData = performance[i] || {}
                return (
                  <SetRow key={i} setNum={i + 1} reps={setData.reps} repsUnit={exercise.repsUnit}
                    weight={setData.weight} effort={setData.effort} trackWeight={exercise.trackWeight}
                    weightUnit={effectiveWeightUnit} lastSet={lastSession?.sets?.[i]}
                    suggestedWeight={recommendation?.weight}
                    onRepsChange={(v) => onUpdatePerformance(exercise.id, i, 'reps', v)}
                    onWeightChange={(v) => onUpdatePerformance(exercise.id, i, 'weight', v)}
                    onEffortChange={(v) => onUpdatePerformance(exercise.id, i, 'effort', v)}
                  />
                )
              })}
            </div>
            {restSeconds > 0 && (
              <RestTimer
                defaultSeconds={restSeconds}
                label={exercise.name.length > 18 ? exercise.name.slice(0, 18) + '…' : exercise.name}
                notify={notifyOnRestEnd}
              />
            )}
          </div>
        </div>
      )}

      {/* Swap sheet */}
      {swapOpen && (
        <SwapSheet
          exercise={exercise}
          override={override}
          alternativePool={alternativePool}
          defaultRestSeconds={defaultRestSeconds}
          globalWeightUnit={globalWeightUnit}
          onUpdateOverride={onUpdateOverride}
          onClearOverride={onClearOverride}
          onAddCustomExercise={onAddCustomExercise}
          onUpdateCustomExercise={onUpdateCustomExercise}
          swapOnly={false}
          exerciseLabel={exerciseLabel}
          onClose={() => setSwapOpen(false)}
        />
      )}
    </div>
  )
}

// ──────────────────────────────────────────────────────────────
// SubExerciseCard — nested stretch / activation item
// ──────────────────────────────────────────────────────────────
function SubExerciseCard({
  subExercise,
  checked,
  performance,
  onToggle,
  onUpdatePerformance,
  weightUnit,
  override,
  onUpdateOverride,
  onClearOverride,
  alternativePool = [],
  onAddCustomExercise,
  onUpdateCustomExercise,
}) {
  const [expanded, setExpanded] = useState(false)
  const [swapOpen, setSwapOpen] = useState(false)
  const hasSets = subExercise.sets && subExercise.sets > 0
  const hasOverride = override && Object.keys(override).length > 0

  return (
    <div className="bg-charcoal-800/50 rounded-lg overflow-hidden">
      <div className="flex items-start gap-2.5 px-2.5 py-2">
        <button onClick={onToggle} className="flex-shrink-0 mt-0.5">
          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${checked ? 'bg-amber border-amber' : 'border-gray-600'}`}>
            {checked && (
              <svg viewBox="0 0 24 24" fill="none" stroke="#0f0f0f" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3">
                <polyline points="20,6 9,17 4,12"/>
              </svg>
            )}
          </div>
        </button>

        <button onClick={() => hasSets && setExpanded(!expanded)} className="flex-1 text-left min-w-0">
          <span className={`text-xs transition-all ${checked ? 'text-gray-500 line-through' : 'text-gray-300'}`}>
            {subExercise._alt ? subExercise._altName : subExercise.name}
            {subExercise._alt && (
              <span className="ml-1 text-[8px] uppercase tracking-wider text-amber/70 align-middle">↺</span>
            )}
          </span>
          {subExercise.desc && <p className="text-[10px] text-gray-600 mt-0.5 leading-relaxed">{subExercise.desc}</p>}
          {hasSets && (
            <span className="text-[10px] text-amber/60">
              {subExercise.sets}×{subExercise.reps}{subExercise.repsUnit ? ` ${subExercise.repsUnit}` : ''}
            </span>
          )}
        </button>

        <div className="flex items-center gap-1 flex-shrink-0">
          {hasSets && (
            <svg className={`w-3.5 h-3.5 text-gray-600 transition-transform mt-1 ${expanded ? 'rotate-180' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="6,9 12,15 18,9"/>
            </svg>
          )}
          {onUpdateOverride && (
            <button onClick={() => setSwapOpen(true)}
              className={`w-6 h-6 rounded-md flex items-center justify-center transition-all ${hasOverride ? 'text-amber' : 'text-gray-600 active:text-gray-400'}`}
              aria-label="Swap sub-exercise">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5">
                <path d="M7 16V4m0 0L3 8m4-4l4 4"/><path d="M17 8v12m0 0l4-4m-4 4l-4-4"/>
              </svg>
            </button>
          )}
        </div>
      </div>

      {expanded && hasSets && (
        <div className="px-2.5 pb-2 border-t border-charcoal-600/50">
          <div className="pt-2">
            {Array.from({ length: subExercise.sets }, (_, i) => {
              const setData = performance[i] || {}
              return (
                <SetRow key={i} setNum={i + 1} reps={setData.reps} repsUnit={subExercise.repsUnit}
                  weight={setData.weight} effort={setData.effort} trackWeight={false}
                  weightUnit={weightUnit}
                  onRepsChange={(v) => onUpdatePerformance(subExercise.id, i, 'reps', v)}
                  onWeightChange={() => {}}
                  onEffortChange={(v) => onUpdatePerformance(subExercise.id, i, 'effort', v)}
                />
              )
            })}
          </div>
        </div>
      )}

      {swapOpen && (
        <SwapSheet
          exercise={subExercise}
          override={override}
          alternativePool={alternativePool}
          defaultRestSeconds={90}
          globalWeightUnit={weightUnit}
          onUpdateOverride={onUpdateOverride}
          onClearOverride={onClearOverride}
          onAddCustomExercise={onAddCustomExercise}
          onUpdateCustomExercise={onUpdateCustomExercise}
          swapOnly={true}
          exerciseLabel="Warm-up / Release"
          onClose={() => setSwapOpen(false)}
        />
      )}
    </div>
  )
}

// ──────────────────────────────────────────────────────────────
// ExerciseList — public component
// ──────────────────────────────────────────────────────────────
export default function ExerciseList({
  exercises,
  checked = {},
  onToggle,
  performance = {},
  onUpdatePerformance,
  weightUnit = 'lb',
  defaultRestSeconds = 90,
  notifyOnRestEnd = true,
  lastSessions = {},
  overrides = {},
  onUpdateOverride,
  onClearOverride,
  alternativePool = [],
  globalWeightUnit,
  allowCustomize = true,
  onAddCustomExercise,
  onUpdateCustomExercise,
}) {
  const [expandedSubs, setExpandedSubs] = useState({})
  const toggleSub = (id) => setExpandedSubs(s => ({ ...s, [id]: !s[id] }))

  return (
    <div className="space-y-2">
      {exercises.map((ex) => {
        const subs = ex.sub || []
        const subCheckedCount = subs.filter(s => checked[s.id]).length
        const subOpen = !!expandedSubs[ex.id]
        return (
          <div key={ex.id}>
            <ExerciseCard
              exercise={ex}
              checked={!!checked[ex.id]}
              performance={performance[ex.id] || {}}
              onToggle={() => onToggle(ex.id)}
              onUpdatePerformance={onUpdatePerformance}
              weightUnit={weightUnit}
              defaultRestSeconds={defaultRestSeconds}
              notifyOnRestEnd={notifyOnRestEnd}
              lastSession={lastSessions[ex.id]}
              override={overrides[ex.id]}
              onUpdateOverride={onUpdateOverride}
              onClearOverride={onClearOverride}
              alternativePool={alternativePool}
              globalWeightUnit={globalWeightUnit || weightUnit}
              allowCustomize={allowCustomize}
              onAddCustomExercise={onAddCustomExercise}
              onUpdateCustomExercise={onUpdateCustomExercise}
            />
            {subs.length > 0 && (
              <div className="ml-6 mt-1">
                <button onClick={() => toggleSub(ex.id)}
                  className="w-full flex items-center justify-between text-[11px] text-gray-400 bg-charcoal-700/40 hover:bg-charcoal-700/70 rounded-lg px-3 py-1.5 transition-colors">
                  <span className="flex items-center gap-2">
                    <svg className={`w-3 h-3 transition-transform ${subOpen ? 'rotate-90' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <polyline points="9,6 15,12 9,18"/>
                    </svg>
                    <span className="uppercase tracking-wider font-semibold">
                      {subs.length} {subs.length === 1 ? 'sub-exercise' : 'sub-exercises'}
                    </span>
                  </span>
                  <span className="text-gray-500">{subCheckedCount}/{subs.length}</span>
                </button>
                {subOpen && (
                  <div className="mt-1 border-l border-charcoal-500/50 pl-2 space-y-1">
                    {subs.map((subEx) => (
                      <SubExerciseCard
                        key={subEx.id}
                        subExercise={subEx}
                        checked={!!checked[subEx.id]}
                        performance={performance[subEx.id] || {}}
                        onToggle={() => onToggle(subEx.id)}
                        onUpdatePerformance={onUpdatePerformance}
                        weightUnit={weightUnit}
                        override={overrides[subEx.id]}
                        onUpdateOverride={onUpdateOverride}
                        onClearOverride={onClearOverride}
                        alternativePool={alternativePool}
                        onAddCustomExercise={onAddCustomExercise}
                        onUpdateCustomExercise={onUpdateCustomExercise}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
