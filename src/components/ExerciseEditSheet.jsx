import React, { useState, useEffect, useRef } from 'react'

// ─────────────────────────────────────────────────────────────
// ExerciseEditSheet — bottom-sheet modal for editing any MFR or
// Tension exercise (baseline OR custom). Mirrors the iOS sheet idiom.
//
// Persistence target depends on `exercise.source`:
//   • 'baseline' → settings.protocol.overrides[id] via onSaveBaseline
//   • 'custom'   → customExercises.updateExercise(id, patch) via onSaveCustom
//
// Restore default clears the override (baseline) or disables (custom).
// Sheet is a11y-correct: role="dialog" + aria-modal, ESC + backdrop close,
// initial focus on the first input, focus trap not strictly required for
// a one-screen sheet but ESC/click-outside cover dismiss intent.
// ─────────────────────────────────────────────────────────────

export default function ExerciseEditSheet({
  exercise,           // { id, label, desc, source, category, minutesPerSide, bilateral, rounds, secondsPerRound, enabled }
  baselineDefaults,   // the un-overridden baseline values, used to detect "is this default?"
  onClose,
  onSaveBaseline,     // (id, patch) => void  (writes to settings.protocol.overrides)
  onClearBaseline,    // (id) => void         (deletes the override entry)
  onSaveCustom,       // (id, patch) => void  (writes via customExercises.updateExercise)
}) {
  const isMFR = exercise?.category === 'mfr'
  const isBaseline = exercise?.source === 'baseline'

  // Local form state — initialized from current effective values.
  const [label, setLabel] = useState(exercise?.label || '')
  const [desc, setDesc] = useState(exercise?.desc || '')
  const [minutesPerSide, setMinutesPerSide] = useState(exercise?.minutesPerSide ?? 3)
  const [bilateral, setBilateral] = useState(exercise?.bilateral !== false)
  const [rounds, setRounds] = useState(exercise?.rounds ?? 5)
  const [secondsPerRound, setSecondsPerRound] = useState(exercise?.secondsPerRound ?? 15)
  const [disabled, setDisabled] = useState(exercise?.enabled === false)
  const firstFieldRef = useRef(null)

  // Focus the first input + bind ESC
  useEffect(() => {
    firstFieldRef.current?.focus()
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  if (!exercise) return null

  const handleSave = () => {
    if (isBaseline) {
      // Build a partial override — only include fields that differ from the
      // baseline default. Storing minimal diffs keeps the overrides map clean
      // and "restore default" easy to reason about.
      const patch = {}
      if (label.trim() && label !== baselineDefaults?.label) patch.label = label.trim()
      if (desc.trim()) patch.desc = desc.trim()  // baseline has no desc, so any value is a delta
      if (isMFR) {
        const m = Number(minutesPerSide)
        if (Number.isFinite(m) && m > 0 && m !== baselineDefaults?.minutesPerSide) patch.minutesPerSide = m
        if (bilateral !== (baselineDefaults?.bilateral !== false)) patch.bilateral = bilateral
      } else {
        const r = Number(rounds)
        const s = Number(secondsPerRound)
        if (Number.isFinite(r) && r > 0 && r !== baselineDefaults?.rounds) patch.rounds = r
        if (Number.isFinite(s) && s > 0 && s !== baselineDefaults?.secondsPerRound) patch.secondsPerRound = s
      }
      if (disabled) patch.enabled = false
      onSaveBaseline(exercise.id, patch)
    } else {
      // Custom — write back the full editable surface.
      const patch = {
        name: label.trim() || exercise.label,
        desc: desc.trim(),
        enabled: !disabled,
      }
      if (isMFR) {
        patch.minutesPerSide = Number(minutesPerSide) || 3
        patch.bilateral = bilateral
      } else {
        patch.rounds = Number(rounds) || 5
        patch.secondsPerRound = Number(secondsPerRound) || 15
      }
      onSaveCustom(exercise.id, patch)
    }
    onClose()
  }

  const handleRestore = () => {
    if (isBaseline) {
      onClearBaseline(exercise.id)
    } else {
      // Custom restore = re-enable + clear desc edits to baseline-ish state.
      // (We don't have a "factory" for custom items; just clear disabled.)
      onSaveCustom(exercise.id, { enabled: true })
    }
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-sheet-title"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm cursor-default"
      />

      {/* Sheet */}
      <div
        className="relative w-full max-w-lg bg-charcoal-800 border-t border-white/5 rounded-t-2xl sm:rounded-2xl shadow-2xl pb-safe"
        style={{ animation: 'fadeSlideIn 220ms cubic-bezier(0.23, 1, 0.32, 1)' }}
      >
        <div className="px-5 pt-4 pb-3 border-b border-charcoal-700/60">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="edit-sheet-title" className="font-heading text-lg text-gray-100 truncate">
              Edit {isMFR ? 'MFR' : 'Tension'}
            </h2>
            <span className="text-[10px] uppercase tracking-wider text-gray-500">
              {isBaseline ? 'Baseline' : 'Custom'}
            </span>
          </div>
        </div>

        <div className="px-5 py-4 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* Name */}
          <div>
            <label className="block text-[10px] uppercase tracking-wider text-gray-500 mb-1.5">Name</label>
            <input
              ref={firstFieldRef}
              type="text"
              value={label}
              onChange={e => setLabel(e.target.value)}
              className="w-full bg-charcoal-700 text-gray-200 rounded-lg px-3 py-2.5 text-sm border border-charcoal-600 focus:border-amber/60 focus:outline-none"
              placeholder="Exercise name"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-[10px] uppercase tracking-wider text-gray-500 mb-1.5">Cue / description</label>
            <textarea
              value={desc}
              onChange={e => setDesc(e.target.value)}
              rows={2}
              className="w-full bg-charcoal-700 text-gray-200 rounded-lg px-3 py-2 text-sm border border-charcoal-600 focus:border-amber/60 focus:outline-none resize-none"
              placeholder="Form cue, target area, technique reminder…"
            />
          </div>

          {/* MFR-specific */}
          {isMFR && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] uppercase tracking-wider text-gray-500 mb-1.5">Minutes / side</label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  step="1"
                  value={minutesPerSide}
                  onChange={e => setMinutesPerSide(e.target.value)}
                  className="w-full bg-charcoal-700 text-gray-200 rounded-lg px-3 py-2.5 text-sm border border-charcoal-600 focus:border-amber/60 focus:outline-none tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-wider text-gray-500 mb-1.5">Bilateral</label>
                <button
                  type="button"
                  onClick={() => setBilateral(b => !b)}
                  className={`w-full py-2.5 rounded-lg text-sm font-medium transition-all ${
                    bilateral ? 'bg-amber/20 text-amber border border-amber/40' : 'bg-charcoal-700 text-gray-400 border border-charcoal-600'
                  }`}
                  aria-pressed={bilateral}
                >
                  {bilateral ? 'Both sides' : 'One side'}
                </button>
              </div>
            </div>
          )}

          {/* Tension-specific */}
          {!isMFR && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] uppercase tracking-wider text-gray-500 mb-1.5">Rounds</label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  step="1"
                  value={rounds}
                  onChange={e => setRounds(e.target.value)}
                  className="w-full bg-charcoal-700 text-gray-200 rounded-lg px-3 py-2.5 text-sm border border-charcoal-600 focus:border-amber/60 focus:outline-none tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-wider text-gray-500 mb-1.5">Seconds / round</label>
                <input
                  type="number"
                  min="1"
                  max="120"
                  step="1"
                  value={secondsPerRound}
                  onChange={e => setSecondsPerRound(e.target.value)}
                  className="w-full bg-charcoal-700 text-gray-200 rounded-lg px-3 py-2.5 text-sm border border-charcoal-600 focus:border-amber/60 focus:outline-none tabular-nums"
                />
              </div>
            </div>
          )}

          {/* Hide toggle */}
          <div className="flex items-center justify-between pt-1">
            <div>
              <p className="text-sm text-gray-200">Hide from daily list</p>
              <p className="text-[11px] text-gray-500">Removes from today's checklist and rescales the target.</p>
            </div>
            <button
              type="button"
              onClick={() => setDisabled(d => !d)}
              className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${disabled ? 'bg-red-500/60' : 'bg-charcoal-600'}`}
              aria-pressed={disabled}
              aria-label="Hide from daily list"
            >
              <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform duration-200 ${disabled ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </button>
          </div>
        </div>

        <div className="px-5 py-3 border-t border-charcoal-700/60 flex items-center gap-2">
          {isBaseline && (
            <button
              type="button"
              onClick={handleRestore}
              className="text-xs text-gray-400 active:text-gray-200 transition-colors px-3 py-2"
            >
              Restore default
            </button>
          )}
          <div className="flex-1" />
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-charcoal-700 text-gray-300 text-sm font-medium active:bg-charcoal-600 transition-all"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2 rounded-lg bg-amber text-charcoal-900 text-sm font-semibold active:bg-amber-dark transition-all"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  )
}
