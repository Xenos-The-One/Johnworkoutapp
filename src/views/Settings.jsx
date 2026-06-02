import React, { useState, useRef } from 'react'
import { weeksInPhase, daysSince } from '../utils/dates'
import CustomExerciseManager from '../components/CustomExerciseManager'
import CollapsibleCard from '../components/CollapsibleCard'
import { STARTERS } from '../components/GrowthTree'
import { useToast } from '../components/Toast'
import { tap as hapticTap, success as hapticSuccess, warn as hapticWarn } from '../utils/haptics'
import { exportCsv } from '../utils/exportCsv'
import { requestNotificationPermission } from '../utils/useReminderScheduler'

export default function Settings({ settings, updateSettings, resetAll, habits, logs, customExercises, exerciseOverrides }) {
  const [showResetModal, setShowResetModal] = useState(false)
  const [showImportModal, setShowImportModal] = useState(false)
  const [pendingImport, setPendingImport] = useState(null)
  const [importError, setImportError] = useState('')
  const [importedAt, setImportedAt] = useState(null)
  const fileInputRef = useRef(null)
  const weeks = weeksInPhase(settings.phaseStartDate)
  const toast = useToast()

  const lastExport = settings.lastExportAt ? new Date(settings.lastExportAt) : null
  const exportAgeDays = lastExport ? Math.floor((Date.now() - lastExport.getTime()) / 86400000) : null

  const handleExport = () => {
    const data = {
      habits: JSON.parse(localStorage.getItem('cpps_habits') || '{}'),
      logs: JSON.parse(localStorage.getItem('cpps_logs') || '[]'),
      settings: JSON.parse(localStorage.getItem('cpps_settings') || '{}'),
      customExercises: JSON.parse(localStorage.getItem('cpps_custom_exercises') || '[]'),
      exerciseOverrides: JSON.parse(localStorage.getItem('cpps_exercise_overrides') || '{}'),
      exportedAt: new Date().toISOString(),
      schemaVersion: 3,
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `cpps-tracker-export-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
    updateSettings({ lastExportAt: new Date().toISOString() })
    hapticSuccess()
    toast.success('Backup exported as JSON')
  }

  const handleExportCsv = () => {
    const habitsObj = JSON.parse(localStorage.getItem('cpps_habits') || '{}')
    const logsArr = JSON.parse(localStorage.getItem('cpps_logs') || '[]')
    const csv = exportCsv(habitsObj, logsArr)
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `cpps-tracker-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
    updateSettings({ lastExportAt: new Date().toISOString() })
    hapticSuccess()
    toast.success('CSV exported — open in Numbers or Excel')
  }

  const handleImportFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImportError('')
    const reader = new FileReader()
    reader.onload = (evt) => {
      try {
        const parsed = JSON.parse(evt.target.result)
        // Shape validation: must contain at least one of habits/logs/settings.
        if (!parsed || (typeof parsed.habits !== 'object' && !Array.isArray(parsed.logs) && typeof parsed.settings !== 'object')) {
          setImportError('Not a valid CPPS Tracker backup file.')
          return
        }
        setPendingImport(parsed)
        setShowImportModal(true)
      } catch (err) {
        setImportError(`Could not parse JSON: ${err.message}`)
      }
    }
    reader.readAsText(file)
    // Clear so the same file can be picked again later.
    e.target.value = ''
  }

  const confirmImport = () => {
    if (!pendingImport) return
    if (pendingImport.habits) habits.importSnapshot(pendingImport.habits)
    if (pendingImport.logs) logs.importSnapshot(pendingImport.logs)
    if (pendingImport.customExercises && customExercises?.importSnapshot) {
      customExercises.importSnapshot(pendingImport.customExercises)
    }
    if (pendingImport.exerciseOverrides && exerciseOverrides?.importSnapshot) {
      exerciseOverrides.importSnapshot(pendingImport.exerciseOverrides)
    }
    if (pendingImport.settings) {
      // Preserve onboardingComplete so we don't kick the user back to onboarding.
      const mergedSettings = { ...pendingImport.settings, onboardingComplete: true }
      // useSettings.importSnapshot replaces wholesale; call updateSettings instead so
      // we can layer in onboardingComplete.
      updateSettings(mergedSettings)
    }
    setImportedAt(new Date())
    setPendingImport(null)
    setShowImportModal(false)
    hapticSuccess()
    toast.success('Backup restored')
  }

  const cancelImport = () => {
    setPendingImport(null)
    setShowImportModal(false)
  }

  const importSummary = pendingImport ? {
    habits: pendingImport.habits ? Object.keys(pendingImport.habits).length : 0,
    logs: Array.isArray(pendingImport.logs) ? pendingImport.logs.length : 0,
    exportedAt: pendingImport.exportedAt || 'unknown',
  } : null

  const SelectField = ({ label, value, options, onChange }) => (
    <div>
      <label className="block text-xs text-gray-500 uppercase tracking-wider mb-2">{label}</label>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full bg-charcoal-700 text-gray-200 rounded-xl px-4 py-3 text-sm border border-charcoal-600 focus:border-amber/50 focus:outline-none transition-colors appearance-none"
      >
        {options.map(opt => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>
  )

  const TimeField = ({ label, value, onChange }) => (
    <div>
      <label className="block text-xs text-gray-500 uppercase tracking-wider mb-2">{label}</label>
      <input
        type="time"
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full bg-charcoal-700 text-gray-200 rounded-xl px-4 py-3 text-sm border border-charcoal-600 focus:border-amber/50 focus:outline-none transition-colors"
      />
    </div>
  )

  return (
    <div className="px-4 pt-6 space-y-6 overflow-x-hidden min-w-0">
      <h1 className="font-heading text-2xl font-bold text-gray-100">Settings</h1>

      {/* Appearance */}
      <div className="bg-charcoal-800 rounded-2xl p-4 space-y-4">
        <h2 className="font-heading text-base font-semibold text-gray-200">Appearance</h2>

        {/* Mode toggle: Dark / Light */}
        <div>
          <label className="block text-xs text-gray-500 uppercase tracking-wider mb-2">Mode</label>
          <div className="flex gap-2">
            {[
              { id: 'dark', label: '🌙 Dark' },
              { id: 'light', label: '☀️ Light' },
            ].map(m => (
              <button
                key={m.id}
                onClick={() => updateSettings({ colorMode: m.id })}
                className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  (settings.colorMode || 'dark') === m.id
                    ? 'bg-amber text-charcoal-900'
                    : 'bg-charcoal-700 text-gray-400 active:bg-charcoal-600'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Accent color — works in both dark and light mode */}
        <div>
          <label className="block text-xs text-gray-500 uppercase tracking-wider mb-2">Accent Color</label>
          <div className="grid grid-cols-4 gap-2">
            {[
              { id: 'amber',   label: 'Amber',   swatch: '#d4a853' },
              { id: 'ocean',   label: 'Ocean',   swatch: 'rgb(86,170,255)' },
              { id: 'forest',  label: 'Forest',  swatch: 'rgb(112,200,120)' },
              { id: 'sunset',  label: 'Sunset',  swatch: 'rgb(255,138,92)' },
              { id: 'rose',    label: 'Rose',    swatch: 'rgb(240,120,168)' },
              { id: 'violet',  label: 'Violet',  swatch: 'rgb(170,120,250)' },
            ].map(t => (
              <button
                key={t.id}
                onClick={() => updateSettings({ accentColor: t.id })}
                className={`flex flex-col items-center gap-1.5 py-2.5 rounded-xl text-[11px] font-semibold transition-all ${
                  (settings.accentColor || 'amber') === t.id
                    ? 'bg-charcoal-600 text-gray-100'
                    : 'bg-charcoal-700 text-gray-400 active:bg-charcoal-600'
                }`}
                style={(settings.accentColor || 'amber') === t.id ? { boxShadow: `0 0 0 2px ${t.swatch}` } : {}}
              >
                <span
                  className="w-5 h-5 rounded-full border-2 border-white/20"
                  style={{ backgroundColor: t.swatch }}
                />
                {t.label}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-gray-600 mt-1.5">Works in both dark and light mode.</p>
        </div>

        <div>
          <label className="block text-xs text-gray-500 uppercase tracking-wider mb-2">Font Size</label>
          <div className="flex gap-2">
            {[
              { id: 'regular', label: 'A', size: 'text-sm' },
              { id: 'large', label: 'A', size: 'text-base' },
              { id: 'xlarge', label: 'A', size: 'text-lg' },
            ].map(f => (
              <button
                key={f.id}
                onClick={() => updateSettings({ fontScale: f.id })}
                className={`flex-1 py-2.5 rounded-xl font-heading font-bold transition-all ${f.size} ${
                  (settings.fontScale || 'large') === f.id
                    ? 'bg-amber text-charcoal-900'
                    : 'bg-charcoal-700 text-gray-400 active:bg-charcoal-600'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-gray-600 mt-1">Scales every piece of text across the app.</p>
        </div>
      </div>

      {/* Starter Pokémon */}
      <div className="bg-charcoal-800 rounded-2xl p-4 space-y-4">
        <h2 className="font-heading text-base font-semibold text-gray-200">Starter</h2>
        <p className="text-[11px] text-gray-500 -mt-2">Choose your companion — it evolves as you complete your daily tasks.</p>

        {/* Rotation mode — rotate daily vs lock to a single pick */}
        <div className="bg-charcoal-700/60 rounded-xl p-1 flex gap-1">
          {[
            { id: 'rotate', label: 'Rotate daily', sub: 'Different starter each day' },
            { id: 'locked', label: 'Pick one',     sub: 'Stay with one starter' },
          ].map(opt => {
            const mode = settings.starterMode || 'rotate'
            const active = mode === opt.id
            return (
              <button
                key={opt.id}
                onClick={() => updateSettings({ starterMode: opt.id })}
                className={`flex-1 rounded-lg py-2 px-2 text-center transition-all duration-150 active:scale-[0.98] ${
                  active ? 'bg-amber text-charcoal-900' : 'text-gray-400 active:bg-charcoal-600'
                }`}
                style={{ transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)' }}
                aria-pressed={active}
              >
                <span className="block text-xs font-semibold">{opt.label}</span>
                <span className={`block text-[9px] ${active ? 'text-charcoal-900/70' : 'text-gray-600'}`}>{opt.sub}</span>
              </button>
            )
          })}
        </div>
        <p className="text-[10px] text-gray-600 -mt-2">
          {settings.starterMode === 'locked'
            ? 'You work with the starter you pick below every day.'
            : 'Each day rotates through all starters by default. Pick one below to set a fallback / lock target.'}
        </p>

        <div className="grid grid-cols-3 gap-2">
          {Object.entries(STARTERS).map(([key, starter]) => {
            const selected = (settings.starter || 'charmander') === key
            return (
              <button
                key={key}
                onClick={() => updateSettings({ starter: key })}
                className={`relative flex flex-col items-center gap-1.5 py-3 px-1.5 rounded-xl transition-all ${
                  selected
                    ? 'bg-charcoal-600 ring-2 ring-amber'
                    : 'bg-charcoal-700 active:bg-charcoal-600'
                }`}
              >
                <img
                  src={starter.preview}
                  alt={starter.name}
                  className="w-12 h-12"
                  style={{ imageRendering: 'pixelated' }}
                  draggable={false}
                />
                <span className={`text-[11px] font-semibold ${selected ? 'text-amber' : 'text-gray-300'}`}>
                  {starter.name}
                </span>
                {selected && (
                  <div className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-amber flex items-center justify-center">
                    <svg viewBox="0 0 24 24" fill="none" stroke="#0f0f0f" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="w-2.5 h-2.5">
                      <polyline points="20,6 9,17 4,12"/>
                    </svg>
                  </div>
                )}
              </button>
            )
          })}
        </div>

        {/* Companion nickname */}
        <div>
          <label className="block text-[10px] text-gray-500 uppercase tracking-wider mb-1.5">
            Nickname <span className="normal-case text-gray-600">(optional)</span>
          </label>
          <input
            type="text"
            value={settings.starterName || ''}
            onChange={e => updateSettings({ starterName: e.target.value })}
            placeholder={`e.g. "Ember", "Blaze", "Rex"…`}
            maxLength={20}
            className="w-full bg-charcoal-700 text-gray-100 rounded-xl px-4 py-2.5 text-sm border border-charcoal-600 focus:border-amber/50 focus:outline-none placeholder-gray-600"
          />
          <p className="text-[10px] text-gray-600 mt-1">Shows instead of the Pokémon name on the Today screen.</p>
        </div>
      </div>

      {/* Phase Settings */}
      <CollapsibleCard title="Phase" subtitle={`Phase ${settings.currentPhase} · Week ${weeks}`}>
        <SelectField
          label="Current Phase"
          value={settings.currentPhase}
          options={[
            { value: 1, label: 'Phase 1 — Downregulate (Weeks 1-8)' },
            { value: 2, label: 'Phase 2 — Rebuild (Weeks 9-20)' },
            { value: 3, label: 'Phase 3 — Consolidate (Week 21+)' },
          ]}
          onChange={v => updateSettings({ currentPhase: Number(v) })}
        />

        <div>
          <label className="block text-xs text-gray-500 uppercase tracking-wider mb-2">Phase Start Date</label>
          <input
            type="date"
            value={settings.phaseStartDate}
            onChange={e => updateSettings({ phaseStartDate: e.target.value })}
            className="w-full bg-charcoal-700 text-gray-200 rounded-xl px-4 py-3 text-sm border border-charcoal-600 focus:border-amber/50 focus:outline-none transition-colors"
          />
          <p className="text-xs text-gray-500 mt-1">Currently in week {weeks}</p>
        </div>
      </CollapsibleCard>

      {/* Schedule */}
      <CollapsibleCard title="Schedule" subtitle={`${settings.workStartTime || '08:00'}–${settings.workEndTime || '18:00'}`}>
        <TimeField
          label="Wake Time"
          value={settings.wakeTime}
          onChange={v => updateSettings({ wakeTime: v })}
        />
        <TimeField
          label="Work Start Time"
          value={settings.workStartTime}
          onChange={v => updateSettings({ workStartTime: v })}
        />
        <TimeField
          label="Work End Time"
          value={settings.workEndTime}
          onChange={v => updateSettings({ workEndTime: v })}
        />

        <SelectField
          label="Movement Break Interval"
          value={settings.movementBreakInterval}
          options={[
            { value: 45, label: 'Every 45 minutes' },
            { value: 60, label: 'Every 60 minutes' },
            { value: 90, label: 'Every 90 minutes' },
          ]}
          onChange={v => updateSettings({ movementBreakInterval: Number(v) })}
        />
      </CollapsibleCard>

      {/* Training Preferences */}
      <CollapsibleCard title="Training" subtitle={`${settings.weightUnit || 'lb'} · ${settings.defaultRestSeconds || 90}s rest`}>
        <SelectField
          label="Weight Unit"
          value={settings.weightUnit || 'lb'}
          options={[
            { value: 'lb', label: 'Pounds (lb)' },
            { value: 'kg', label: 'Kilograms (kg)' },
          ]}
          onChange={v => updateSettings({ weightUnit: v })}
        />

        <SelectField
          label="Default Rest Between Sets"
          value={settings.defaultRestSeconds || 90}
          options={[
            { value: 45, label: '45 seconds' },
            { value: 60, label: '60 seconds' },
            { value: 90, label: '90 seconds' },
            { value: 120, label: '2 minutes' },
            { value: 180, label: '3 minutes' },
          ]}
          onChange={v => updateSettings({ defaultRestSeconds: Number(v) })}
        />

        <div className="flex items-center justify-between bg-charcoal-700 rounded-xl px-4 py-3">
          <div className="flex-1 min-w-0">
            <p className="text-sm text-gray-200">Notify when rest ends</p>
            <p className="text-[10px] text-gray-500">Beep + push notification</p>
          </div>
          <button
            onClick={() => updateSettings({ notifyOnRestEnd: !settings.notifyOnRestEnd })}
            className={`w-12 h-7 rounded-full relative transition-colors ${
              settings.notifyOnRestEnd ? 'bg-amber' : 'bg-charcoal-500'
            }`}
            aria-label="Toggle rest end notification"
          >
            <span className={`absolute top-0.5 w-6 h-6 rounded-full bg-white transition-all ${
              settings.notifyOnRestEnd ? 'left-[calc(100%-1.625rem)]' : 'left-0.5'
            }`} />
          </button>
        </div>
      </CollapsibleCard>

      {/* Reminders — local notifications, no push backend */}
      <RemindersCard settings={settings} updateSettings={updateSettings} toast={toast} />

      {/* Custom Exercises */}
      <CustomExerciseManager
        customExercises={customExercises}
        weightUnit={settings.weightUnit || 'lb'}
        settings={settings}
        updateSettings={updateSettings}
      />

      {/* Data */}
      <div className="bg-charcoal-800 rounded-2xl p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-base font-semibold text-gray-200">Data</h2>
          {exportAgeDays !== null && (
            <span className={`text-[10px] px-2 py-0.5 rounded-full ${
              exportAgeDays > 7 ? 'bg-amber/15 text-amber' : 'bg-charcoal-600 text-gray-500'
            }`}>
              Last export: {exportAgeDays === 0 ? 'today' : `${exportAgeDays}d ago`}
            </span>
          )}
          {exportAgeDays === null && (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber/15 text-amber">Never exported</span>
          )}
        </div>

        {(exportAgeDays === null || exportAgeDays > 7) && (
          <div className="bg-amber/5 border border-amber/20 rounded-xl px-3 py-2">
            <p className="text-[11px] text-amber/80 leading-relaxed">
              Your data lives only on this device. Export weekly so a browser reset doesn't wipe everything.
            </p>
          </div>
        )}

        <button
          onClick={handleExport}
          className="w-full bg-amber text-charcoal-900 py-3 rounded-xl text-sm font-semibold active:bg-amber-dark transition-colors"
        >
          Export All Data as JSON
        </button>

        <button
          onClick={handleExportCsv}
          className="w-full bg-charcoal-700 text-gray-200 py-3 rounded-xl text-sm font-medium active:bg-charcoal-600 transition-colors border border-charcoal-600"
          aria-label="Export daily data as CSV spreadsheet"
        >
          Export as CSV (spreadsheet)
        </button>

        <button
          onClick={() => fileInputRef.current?.click()}
          className="w-full bg-charcoal-600 text-gray-200 py-3 rounded-xl text-sm font-medium active:bg-charcoal-500 transition-colors"
        >
          Import from JSON
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          onChange={handleImportFile}
          className="hidden"
        />
        {importError && (
          <p className="text-xs text-red-400">{importError}</p>
        )}
        {importedAt && (
          <p className="text-xs text-green-400">Restored from backup at {importedAt.toLocaleTimeString()}.</p>
        )}

        <button
          onClick={() => setShowResetModal(true)}
          className="w-full bg-red-500/10 text-red-400 py-3 rounded-xl text-sm font-medium border border-red-500/20 active:bg-red-500/20 transition-colors"
        >
          Reset All Data
        </button>
      </div>

      <p className="text-xs text-gray-600 text-center pb-4">
        All data is stored locally on your device. No data is sent to any server.
      </p>

      {/* Import Modal */}
      {showImportModal && importSummary && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[60] px-6">
          <div className="bg-charcoal-800 rounded-2xl p-6 max-w-sm w-full space-y-4">
            <h3 className="font-heading text-lg font-bold text-gray-100">Restore from backup?</h3>
            <p className="text-sm text-gray-400">
              This will <span className="text-amber font-semibold">replace all current data</span> with the contents of the file. This cannot be undone.
            </p>
            <div className="bg-charcoal-700 rounded-xl p-3 space-y-1">
              <p className="text-xs text-gray-500">Backup contents:</p>
              <p className="text-xs text-gray-300">• {importSummary.habits} day(s) of habits</p>
              <p className="text-xs text-gray-300">• {importSummary.logs} symptom log(s)</p>
              <p className="text-xs text-gray-500">Exported: {importSummary.exportedAt}</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={cancelImport}
                className="flex-1 bg-charcoal-600 text-gray-200 py-3 rounded-xl text-sm font-medium active:bg-charcoal-500 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmImport}
                className="flex-1 bg-amber text-charcoal-900 py-3 rounded-xl text-sm font-semibold active:bg-amber-dark transition-colors"
              >
                Replace
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Modal */}
      {showResetModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[60] px-6">
          <div className="bg-charcoal-800 rounded-2xl p-6 max-w-sm w-full space-y-4">
            <h3 className="font-heading text-lg font-bold text-gray-100">Reset all data?</h3>
            <p className="text-sm text-gray-400">
              This will permanently delete all your habits, symptom logs, and settings. This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowResetModal(false)}
                className="flex-1 bg-charcoal-600 text-gray-200 py-3 rounded-xl text-sm font-medium active:bg-charcoal-500 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  resetAll()
                  setShowResetModal(false)
                  hapticWarn()
                  toast.warn('All local data cleared')
                }}
                className="flex-1 bg-red-500 text-white py-3 rounded-xl text-sm font-medium active:bg-red-600 transition-colors"
              >
                Delete Everything
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="h-4" />
    </div>
  )
}

// ─── Reminders card ──────────────────────────────────────────────────────
function RemindersCard({ settings, updateSettings, toast }) {
  const reminders = settings.reminders || {}
  const permission = typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'

  const updateReminders = (patch) => {
    updateSettings({ reminders: { ...reminders, ...patch } })
  }

  const enable = async (which) => {
    const key = which === 'morning' ? 'morningEnabled' : 'eveningEnabled'
    if (reminders[key]) {
      updateReminders({ [key]: false })
      return
    }
    const result = await requestNotificationPermission()
    if (result === 'granted') {
      updateReminders({
        [key]: true,
        ...(which === 'morning' && !reminders.morningTime ? { morningTime: '07:30' } : {}),
        ...(which === 'evening' && !reminders.eveningTime ? { eveningTime: '21:30' } : {}),
      })
      toast?.success?.('Reminder enabled')
    } else if (result === 'denied') {
      toast?.warn?.('Notification permission blocked — enable it in browser settings')
    } else if (result === 'unsupported') {
      toast?.warn?.('Notifications not supported on this device')
    }
  }

  const Row = ({ which, label, sublabel, timeKey, enabledKey, defaultTime }) => (
    <div className="bg-charcoal-700 rounded-xl p-3 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-gray-200 font-medium">{label}</p>
          <p className="text-[10px] text-gray-500">{sublabel}</p>
        </div>
        <button
          onClick={() => enable(which)}
          className={`w-12 h-7 rounded-full relative transition-colors flex-shrink-0 ${
            reminders[enabledKey] ? 'bg-amber' : 'bg-charcoal-500'
          }`}
          aria-label={`Toggle ${which} reminder`}
        >
          <span className={`absolute top-0.5 w-6 h-6 rounded-full bg-white transition-all ${
            reminders[enabledKey] ? 'left-[calc(100%-1.625rem)]' : 'left-0.5'
          }`} />
        </button>
      </div>
      {reminders[enabledKey] && (
        <div>
          <label className="block text-[10px] text-gray-500 uppercase tracking-wider mb-1">Fire at</label>
          <input
            type="time"
            value={reminders[timeKey] || defaultTime}
            onChange={e => updateReminders({ [timeKey]: e.target.value })}
            className="w-full bg-charcoal-600 text-gray-100 rounded-lg px-3 py-2 text-sm border border-charcoal-500 focus:border-amber/50 focus:outline-none"
          />
        </div>
      )}
    </div>
  )

  return (
    <div className="bg-charcoal-800 rounded-2xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-base font-semibold text-gray-200">Reminders</h2>
        <span className="text-[10px] text-gray-500">
          {permission === 'granted' ? '✓ notifications allowed'
            : permission === 'denied' ? 'blocked in browser'
            : permission === 'unsupported' ? 'unsupported'
            : 'not yet enabled'}
        </span>
      </div>
      <p className="text-[11px] text-gray-500 -mt-1">Local notifications. Quietly skipped if the app isn't open.</p>

      <Row
        which="morning"
        label="Morning prompt"
        sublabel="Log your weight and how the morning feels"
        enabledKey="morningEnabled"
        timeKey="morningTime"
        defaultTime="07:30"
      />
      <Row
        which="evening"
        label="Evening prompt"
        sublabel="Log how today went — symptoms, training, notes"
        enabledKey="eveningEnabled"
        timeKey="eveningTime"
        defaultTime="21:30"
      />
    </div>
  )
}
