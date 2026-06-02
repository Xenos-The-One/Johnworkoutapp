import React, { useState } from 'react'
import { BASELINE_MFR, BASELINE_TENSION } from '../utils/protocol'

const DAYS = [
  { id: 'monday', label: 'M' },
  { id: 'tuesday', label: 'T' },
  { id: 'wednesday', label: 'W' },
  { id: 'thursday', label: 'T' },
  { id: 'friday', label: 'F' },
  { id: 'saturday', label: 'S' },
  { id: 'sunday', label: 'S' },
]

const PHASES = [1, 2, 3]

const EMPTY_STRENGTH = {
  category: 'strength',
  name: '',
  sets: 3,
  reps: 10,
  repsUnit: '',
  trackWeight: true,
  restSeconds: 90,
  desc: '',
  days: ['monday', 'wednesday', 'friday'],
  phases: [1, 2, 3],
}

const EMPTY_MFR = {
  category: 'mfr',
  name: '',
  minutesPerSide: 3,
  bilateral: true,
  desc: '',
  days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
  phases: [1, 2, 3],
}

const EMPTY_TUT = {
  category: 'tension',
  name: '',
  rounds: 5,
  secondsPerRound: 15,
  desc: '',
  days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
  phases: [1, 2, 3],
}

const TABS = [
  { id: 'strength', label: 'Strength', hint: 'Lifts, accessory work' },
  { id: 'mfr', label: 'MFR', hint: 'Myofascial releases' },
  { id: 'tension', label: 'Tension', hint: 'Time under tension' },
]

const emptyForCategory = (cat) => {
  if (cat === 'mfr') return EMPTY_MFR
  if (cat === 'tension') return EMPTY_TUT
  return EMPTY_STRENGTH
}

export default function CustomExerciseManager({ customExercises, weightUnit = 'lb', settings, updateSettings }) {
  const [activeTab, setActiveTab] = useState('strength')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_STRENGTH)

  const list = customExercises?.exercises || []
  // Treat legacy entries (no category field) as strength.
  const visibleCustom = list.filter(ex => (ex.category || 'strength') === activeTab)

  // Per-baseline overrides live in settings.protocol.overrides[id].
  // The shape is { enabled: false } for soft-disable; the read side
  // (utils/protocol.js) filters disabled items out so Today + completion %
  // auto-rescale.
  const overrides = settings?.protocol?.overrides || {}
  const setBaselineEnabled = (id, enabled) => {
    if (!updateSettings) return
    const nextOverrides = {
      ...overrides,
      [id]: { ...(overrides[id] || {}), enabled },
    }
    updateSettings({
      protocol: { ...(settings?.protocol || {}), overrides: nextOverrides },
    })
  }
  const resetBaseline = (id) => {
    if (!updateSettings) return
    const { [id]: _drop, ...rest } = overrides
    updateSettings({
      protocol: { ...(settings?.protocol || {}), overrides: rest },
    })
  }

  // Baseline items shown in MFR / Tension tabs so the user can see what the
  // app currently prescribes. Read-only in v1 — disabling/overriding lives in
  // a future settings.protocol.overrides edit pass.
  const baselineForTab =
    activeTab === 'mfr'     ? BASELINE_MFR :
    activeTab === 'tension' ? BASELINE_TENSION :
    []

  const startAdd = () => {
    setForm(emptyForCategory(activeTab))
    setEditingId(null)
    setShowForm(true)
  }

  const startEdit = (ex) => {
    setForm({
      category: ex.category || 'strength',
      name: ex.name,
      desc: ex.desc || '',
      days: Array.isArray(ex.days) ? ex.days : ['monday', 'wednesday', 'friday'],
      phases: Array.isArray(ex.phases) ? ex.phases : [1, 2, 3],
      ...(ex.category === 'mfr'
        ? { minutesPerSide: ex.minutesPerSide || 3, bilateral: ex.bilateral !== false }
        : ex.category === 'tension'
        ? { rounds: ex.rounds || 5, secondsPerRound: ex.secondsPerRound || 15 }
        : {
            sets: ex.sets || 3,
            reps: ex.reps || 10,
            repsUnit: ex.repsUnit || '',
            trackWeight: ex.trackWeight !== false,
            restSeconds: ex.restSeconds || 90,
          }),
    })
    setEditingId(ex.id)
    setShowForm(true)
  }

  const cancel = () => {
    setShowForm(false)
    setEditingId(null)
    setForm(emptyForCategory(activeTab))
  }

  const save = () => {
    if (!form.name.trim()) return
    if (editingId) {
      customExercises.updateExercise(editingId, form)
    } else {
      // Use category-specific wrapper so defaults are correct.
      if (form.category === 'mfr') customExercises.addMFR(form)
      else if (form.category === 'tension') customExercises.addTension(form)
      else customExercises.addExercise(form)
    }
    cancel()
  }

  const switchTab = (id) => {
    setActiveTab(id)
    if (showForm) {
      // If user switches tab mid-form, swap to that category's default form.
      setForm(emptyForCategory(id))
      setEditingId(null)
    }
  }

  const toggleDay = (day) => {
    setForm(f => ({
      ...f,
      days: f.days.includes(day) ? f.days.filter(d => d !== day) : [...f.days, day],
    }))
  }

  const togglePhase = (phase) => {
    setForm(f => ({
      ...f,
      phases: f.phases.includes(phase) ? f.phases.filter(p => p !== phase) : [...f.phases, phase],
    }))
  }

  const addLabel =
    activeTab === 'mfr'     ? '+ Add MFR release' :
    activeTab === 'tension' ? '+ Add tension exercise' :
                              '+ Add custom exercise'

  const summaryFor = (ex) => {
    if (ex.category === 'mfr') {
      return `${ex.minutesPerSide || 3} min${ex.bilateral !== false ? '/side · bilateral' : ''}`
    }
    if (ex.category === 'tension') {
      return `${ex.rounds || 5} rounds × ${ex.secondsPerRound || 15}s`
    }
    return `${ex.sets}×${ex.reps}${ex.repsUnit ? ` ${ex.repsUnit}` : ''}${ex.trackWeight ? ` · ${weightUnit}` : ''} · rest ${ex.restSeconds}s`
  }

  return (
    <div className="bg-charcoal-800 rounded-2xl p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-base font-semibold text-gray-200">Trainer Protocol</h2>
        <span className="text-[10px] text-gray-500">{list.length} custom</span>
      </div>
      <p className="text-[11px] text-gray-500 -mt-2">Add or edit what your trainer prescribes — your completion target and pet evolution adapt automatically.</p>

      {/* Tab bar */}
      <div role="tablist" aria-label="Protocol category" className="grid grid-cols-3 gap-1 bg-charcoal-700 p-1 rounded-xl">
        {TABS.map(t => (
          <button
            key={t.id}
            role="tab"
            aria-selected={activeTab === t.id}
            onClick={() => switchTab(t.id)}
            className={`py-2 rounded-lg text-xs font-medium transition-colors ${
              activeTab === t.id
                ? 'bg-amber text-charcoal-900'
                : 'text-gray-400 active:text-gray-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Baseline list — read-only fields, but each item can be soft-disabled
          via settings.protocol.overrides. Disabling drops it from Today and
          re-scales the completion target automatically. */}
      {baselineForTab.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-[10px] text-gray-500 uppercase tracking-wider">From baseline · {baselineForTab.length}</p>
          <div className="space-y-1.5">
            {baselineForTab.map(b => {
              const ov = overrides[b.id] || {}
              const isDisabled = ov.enabled === false
              const hasOverride = Object.keys(ov).length > 0
              return (
                <div
                  key={b.id}
                  className={`rounded-lg px-3 py-2 flex items-center justify-between gap-2 ${
                    isDisabled ? 'bg-charcoal-700/20 opacity-50' : 'bg-charcoal-700/40'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <p className={`text-xs font-medium truncate ${isDisabled ? 'text-gray-500 line-through' : 'text-gray-300'}`}>
                      {b.label}
                    </p>
                    <p className="text-[10px] text-gray-500">
                      {activeTab === 'mfr'
                        ? `${b.minutesPerSide} min${b.bilateral ? '/side · bilateral' : ''}`
                        : `${b.rounds} rounds × ${b.secondsPerRound}s`}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    {hasOverride && (
                      <button
                        onClick={() => resetBaseline(b.id)}
                        className="text-[9px] text-gray-500 active:text-gray-300 px-1.5 py-1"
                        title="Reset to trainer baseline"
                      >
                        Reset
                      </button>
                    )}
                    <button
                      onClick={() => setBaselineEnabled(b.id, isDisabled)}
                      className={`text-[10px] px-2 py-1 rounded-md font-medium transition-colors ${
                        isDisabled
                          ? 'bg-amber/15 text-amber active:bg-amber/25'
                          : 'bg-charcoal-600 text-gray-400 active:text-red-300 active:bg-red-500/10'
                      }`}
                    >
                      {isDisabled ? 'Re-enable' : 'Disable'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
          <p className="text-[10px] text-gray-600 italic pt-0.5">
            Disable removes the item from Today and rescales your completion target. Re-enable any time.
          </p>
        </div>
      )}

      {/* Custom list */}
      {visibleCustom.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-[10px] text-gray-500 uppercase tracking-wider">Your additions · {visibleCustom.length}</p>
          <div className="space-y-2">
            {visibleCustom.map(ex => (
              <div key={ex.id} className="bg-charcoal-700 rounded-xl p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-gray-200 truncate">
                      {ex.name} <span className="text-amber/70 text-[10px]">★ custom</span>
                    </p>
                    <p className="text-[11px] text-amber/70 mt-0.5">{summaryFor(ex)}</p>
                    <p className="text-[10px] text-gray-500 mt-0.5">
                      {(ex.days || []).map(d => d.slice(0, 3)).join(', ') || 'No days'}
                      {' · '}P{(ex.phases || []).join('/')}
                    </p>
                  </div>
                  <div className="flex flex-col gap-1 flex-shrink-0">
                    <button
                      onClick={() => startEdit(ex)}
                      className="text-[10px] text-amber/80 active:text-amber px-2 py-1"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => customExercises.removeExercise(ex.id)}
                      className="text-[10px] text-red-400/80 active:text-red-400 px-2 py-1"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {visibleCustom.length === 0 && !showForm && baselineForTab.length === 0 && (
        <p className="text-xs text-gray-500 italic text-center py-2">No custom {activeTab} items yet.</p>
      )}

      {!showForm && (
        <button
          onClick={startAdd}
          className="w-full bg-amber/15 border border-amber/30 text-amber py-3 rounded-xl text-sm font-semibold active:bg-amber/25 active:scale-[0.98] transition-all"
        >
          {addLabel}
        </button>
      )}

      {showForm && (
        <div className="bg-charcoal-700 rounded-xl p-4 space-y-4">
          <h3 className="text-sm font-heading font-semibold text-gray-100">
            {editingId ? 'Edit' : 'New'} {form.category === 'mfr' ? 'MFR release' : form.category === 'tension' ? 'tension exercise' : 'exercise'}
          </h3>

          {/* Name */}
          <div>
            <label className="block text-xs text-gray-500 uppercase tracking-wider mb-1">Name</label>
            <input
              type="text"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder={
                form.category === 'mfr' ? 'e.g. Quadratus Lumborum' :
                form.category === 'tension' ? 'e.g. Adductor squeeze' :
                'e.g. Cable face pull'
              }
              className="w-full bg-charcoal-600 text-gray-100 rounded-lg px-3 py-2.5 text-sm border border-charcoal-500 focus:border-amber/50 focus:outline-none placeholder-gray-600"
            />
          </div>

          {/* Category-specific fields */}
          {form.category === 'mfr' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] text-gray-500 uppercase mb-1">Min / side</label>
                <input
                  type="number"
                  inputMode="numeric"
                  min="1"
                  max="10"
                  value={form.minutesPerSide}
                  onChange={e => setForm(f => ({ ...f, minutesPerSide: Number(e.target.value) || 0 }))}
                  className="w-full bg-charcoal-600 text-gray-100 rounded-lg px-2 py-2 text-base text-center font-heading font-bold border border-charcoal-500 focus:border-amber/50 focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                />
              </div>
              <button
                onClick={() => setForm(f => ({ ...f, bilateral: !f.bilateral }))}
                className={`py-2.5 rounded-lg text-xs font-semibold border transition-colors mt-5 ${
                  form.bilateral
                    ? 'bg-amber/20 text-amber border-amber/40'
                    : 'bg-charcoal-600 text-gray-400 border-charcoal-500'
                }`}
              >
                {form.bilateral ? '✓ Bilateral' : 'One-side only'}
              </button>
            </div>
          )}

          {form.category === 'tension' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] text-gray-500 uppercase mb-1">Rounds</label>
                <input
                  type="number"
                  inputMode="numeric"
                  min="1"
                  max="20"
                  value={form.rounds}
                  onChange={e => setForm(f => ({ ...f, rounds: Number(e.target.value) || 0 }))}
                  className="w-full bg-charcoal-600 text-gray-100 rounded-lg px-2 py-2 text-base text-center font-heading font-bold border border-charcoal-500 focus:border-amber/50 focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                />
              </div>
              <div>
                <label className="block text-[10px] text-gray-500 uppercase mb-1">Sec / round</label>
                <input
                  type="number"
                  inputMode="numeric"
                  min="5"
                  max="120"
                  value={form.secondsPerRound}
                  onChange={e => setForm(f => ({ ...f, secondsPerRound: Number(e.target.value) || 0 }))}
                  className="w-full bg-charcoal-600 text-gray-100 rounded-lg px-2 py-2 text-base text-center font-heading font-bold border border-charcoal-500 focus:border-amber/50 focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                />
              </div>
            </div>
          )}

          {form.category === 'strength' && (
            <>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] text-gray-500 uppercase mb-1">Sets</label>
                  <input
                    type="number"
                    inputMode="numeric"
                    value={form.sets}
                    onChange={e => setForm(f => ({ ...f, sets: Number(e.target.value) || 0 }))}
                    className="w-full bg-charcoal-600 text-gray-100 rounded-lg px-2 py-2 text-base text-center font-heading font-bold border border-charcoal-500 focus:border-amber/50 focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-gray-500 uppercase mb-1">Reps</label>
                  <input
                    type="number"
                    inputMode="numeric"
                    value={form.reps}
                    onChange={e => setForm(f => ({ ...f, reps: Number(e.target.value) || 0 }))}
                    className="w-full bg-charcoal-600 text-gray-100 rounded-lg px-2 py-2 text-base text-center font-heading font-bold border border-charcoal-500 focus:border-amber/50 focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-gray-500 uppercase mb-1">Unit</label>
                  <input
                    type="text"
                    value={form.repsUnit}
                    onChange={e => setForm(f => ({ ...f, repsUnit: e.target.value }))}
                    placeholder="reps"
                    className="w-full bg-charcoal-600 text-gray-100 rounded-lg px-2 py-2 text-xs text-center border border-charcoal-500 focus:border-amber/50 focus:outline-none placeholder-gray-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setForm(f => ({ ...f, trackWeight: !f.trackWeight }))}
                  className={`py-2.5 rounded-lg text-xs font-semibold border transition-colors ${
                    form.trackWeight
                      ? 'bg-amber/20 text-amber border-amber/40'
                      : 'bg-charcoal-600 text-gray-400 border-charcoal-500'
                  }`}
                >
                  {form.trackWeight ? '✓ Track weight' : 'No weight'}
                </button>
                <div>
                  <label className="block text-[10px] text-gray-500 uppercase mb-1">Rest (sec)</label>
                  <input
                    type="number"
                    inputMode="numeric"
                    value={form.restSeconds}
                    onChange={e => setForm(f => ({ ...f, restSeconds: Number(e.target.value) || 0 }))}
                    className="w-full bg-charcoal-600 text-gray-100 rounded-lg px-2 py-2 text-base text-center font-heading font-bold border border-charcoal-500 focus:border-amber/50 focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>
              </div>
            </>
          )}

          {/* Day selector */}
          <div>
            <label className="block text-[10px] text-gray-500 uppercase mb-2">Days</label>
            <div className="flex gap-1">
              {DAYS.map(d => (
                <button
                  key={d.id}
                  onClick={() => toggleDay(d.id)}
                  className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-colors ${
                    form.days.includes(d.id)
                      ? 'bg-amber text-charcoal-900'
                      : 'bg-charcoal-600 text-gray-500'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          {/* Phase selector */}
          <div>
            <label className="block text-[10px] text-gray-500 uppercase mb-2">Phases</label>
            <div className="flex gap-2">
              {PHASES.map(p => (
                <button
                  key={p}
                  onClick={() => togglePhase(p)}
                  className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-colors ${
                    form.phases.includes(p)
                      ? 'bg-amber text-charcoal-900'
                      : 'bg-charcoal-600 text-gray-500'
                  }`}
                >
                  P{p}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-[10px] text-gray-500 uppercase mb-1">Notes (optional)</label>
            <input
              type="text"
              value={form.desc}
              onChange={e => setForm(f => ({ ...f, desc: e.target.value }))}
              placeholder="Form cues, tempo, etc."
              className="w-full bg-charcoal-600 text-gray-100 rounded-lg px-3 py-2 text-xs border border-charcoal-500 focus:border-amber/50 focus:outline-none placeholder-gray-600"
            />
          </div>

          <div className="flex gap-2">
            <button
              onClick={cancel}
              className="flex-1 bg-charcoal-600 text-gray-300 py-2.5 rounded-lg text-xs font-medium active:bg-charcoal-500"
            >
              Cancel
            </button>
            <button
              onClick={save}
              disabled={!form.name.trim()}
              className="flex-[2] bg-amber text-charcoal-900 py-2.5 rounded-lg text-xs font-semibold active:bg-amber-dark disabled:opacity-40"
            >
              {editingId ? 'Save changes' : 'Add'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
