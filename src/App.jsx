import React, { useState, useEffect, useMemo } from 'react'
import BottomNav from './components/BottomNav'
import Today from './views/Today'
import Log from './views/Log'
import Progress from './views/Progress'
import Settings from './views/Settings'
import CommandPalette from './components/CommandPalette'
import AppBackground from './components/AppBackground'
import { STARTERS } from './components/GrowthTree'
import { useSettings } from './hooks/useSettings'
import { useHabits } from './hooks/useHabits'
import { useReminderScheduler } from './utils/useReminderScheduler'
import { useLogs } from './hooks/useLogs'
import { useCustomExercises } from './hooks/useCustomExercises'
import { useExerciseOverrides } from './hooks/useExerciseOverrides'
import { CelebrationProvider } from './hooks/useCelebration'
import { FloatingTimerProvider } from './components/FloatingTimer'
import { useToast } from './components/Toast'
import { todayKey } from './utils/dates'

function Onboarding({ onComplete }) {
  const [step, setStep] = useState(1)
  const [phase, setPhase] = useState(1)
  const [baselinePain, setBaselinePain] = useState(5)
  const [baselineTightness, setBaselineTightness] = useState('medium')
  const [baselineNotes, setBaselineNotes] = useState('')

  const handleFinish = () => {
    onComplete({
      phase,
      baseline: {
        sittingPain: baselinePain,
        tightness: baselineTightness,
        notes: baselineNotes,
        capturedAt: new Date().toISOString(),
      },
    })
  }

  return (
    <div className="min-h-screen bg-charcoal-900 flex flex-col items-center justify-center px-6">
      <div className="max-w-sm w-full text-center space-y-8">
        <div className="space-y-3">
          <div className="w-16 h-16 mx-auto rounded-full bg-amber/10 border border-amber/20 flex items-center justify-center">
            <svg viewBox="0 0 24 24" fill="none" stroke="#d4a853" strokeWidth="1.5" className="w-8 h-8">
              <circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>
            </svg>
          </div>
          <h1 className="font-heading text-3xl font-bold text-gray-100">
            CPPS Recovery Tracker
          </h1>
          <p className="text-gray-400 text-sm leading-relaxed">
            {step === 1
              ? 'Your daily companion for chronic pelvic pain recovery. Track habits, log symptoms, and follow a structured protocol designed for long-term healing.'
              : "Capture today's baseline so progress is measurable. You'll see deltas vs this number on every log entry."}
          </p>
        </div>

        {step === 1 && (
          <>
            <div className="space-y-3">
              <p className="text-xs text-gray-500 uppercase tracking-widest">Select your current phase</p>
              <div className="grid grid-cols-3 gap-2">
                {[1, 2, 3].map(p => (
                  <button
                    key={p}
                    onClick={() => setPhase(p)}
                    className={`py-3 px-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                      phase === p
                        ? 'bg-amber text-charcoal-900'
                        : 'bg-charcoal-700 text-gray-400 active:bg-charcoal-600'
                    }`}
                  >
                    Phase {p}
                  </button>
                ))}
              </div>
              <div className="text-xs text-gray-500">
                {phase === 1 && 'Downregulate — Weeks 1-8'}
                {phase === 2 && 'Rebuild — Weeks 9-20'}
                {phase === 3 && 'Consolidate — Week 21+'}
              </div>
            </div>

            <button
              onClick={() => setStep(2)}
              className="w-full bg-amber text-charcoal-900 font-semibold py-3.5 rounded-xl text-sm active:bg-amber-dark transition-all duration-150"
            >
              Next: Set baseline
            </button>
          </>
        )}

        {step === 2 && (
          <>
            <div className="space-y-5 text-left">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs text-gray-500 uppercase tracking-wider">Sitting pain today</label>
                  <span className={`text-lg font-bold ${baselinePain <= 2 ? 'text-green-400' : baselinePain <= 5 ? 'text-amber' : 'text-red-400'}`}>
                    {baselinePain}/10
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="10"
                  step="1"
                  value={baselinePain}
                  onChange={e => setBaselinePain(Number(e.target.value))}
                  className="w-full"
                />
                <div className="flex justify-between text-[10px] text-gray-600 mt-1">
                  <span>None</span><span>Severe</span>
                </div>
              </div>

              <div>
                <label className="block text-xs text-gray-500 uppercase tracking-wider mb-2">Morning pelvic tightness</label>
                <div className="flex gap-2">
                  {['low', 'medium', 'high'].map(t => (
                    <button
                      key={t}
                      onClick={() => setBaselineTightness(t)}
                      className={`flex-1 py-2.5 rounded-xl text-xs font-medium capitalize transition-all ${
                        baselineTightness === t ? 'bg-amber text-charcoal-900' : 'bg-charcoal-700 text-gray-400'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs text-gray-500 uppercase tracking-wider mb-2">One-line note (optional)</label>
                <input
                  type="text"
                  value={baselineNotes}
                  onChange={e => setBaselineNotes(e.target.value)}
                  placeholder="e.g. 6 months in, daily 4-5/10 sitting pain"
                  className="w-full bg-charcoal-700 text-gray-200 rounded-xl px-4 py-3 text-xs border border-charcoal-600 focus:border-amber/50 focus:outline-none placeholder-gray-600"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setStep(1)}
                className="flex-1 bg-charcoal-700 text-gray-300 font-medium py-3.5 rounded-xl text-sm active:bg-charcoal-600 transition-all"
              >
                Back
              </button>
              <button
                onClick={handleFinish}
                className="flex-[2] bg-amber text-charcoal-900 font-semibold py-3.5 rounded-xl text-sm active:bg-amber-dark transition-all"
              >
                Start Tracking
              </button>
            </div>
          </>
        )}

        <p className="text-xs text-gray-600">
          All data stays on your device. No accounts needed.
        </p>
      </div>
    </div>
  )
}

function NotificationSetup() {
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission()
    }
  }, [])

  useEffect(() => {
    const scheduleNotifications = () => {
      const now = new Date()
      const settings = JSON.parse(localStorage.getItem('cpps_settings') || '{}')
      const wakeHour = parseInt((settings.wakeTime || '06:00').split(':')[0])
      const workStart = parseInt((settings.workStartTime || '08:00').split(':')[0])
      const workEnd = parseInt((settings.workEndTime || '18:00').split(':')[0])
      const breakInterval = settings.movementBreakInterval || 60

      const notify = (title, body) => {
        if (Notification.permission === 'granted') {
          new Notification(title, { body, icon: '/favicon.svg' })
        }
      }

      const hour = now.getHours()
      const minute = now.getMinutes()

      if (hour === wakeHour && minute === 0) {
        notify('Morning block time', 'Start your release.')
      }
      if (hour >= workStart && hour < workEnd && minute % breakInterval === 0 && minute !== undefined) {
        notify('Movement break', '2 minutes — stand, walk, hip circles.')
      }
      if (hour === 21 && minute === 30) {
        notify('Magnesium time', 'Time for magnesium glycinate.')
      }
      if (hour === 22 && minute === 45) {
        notify('Lights out soon', 'Lights out in 15 minutes.')
      }
    }

    const interval = setInterval(scheduleNotifications, 60000)
    return () => clearInterval(interval)
  }, [])

  return null
}

export default function App() {
  const { settings, updateSettings, resetAll } = useSettings()
  const habitsHook = useHabits()
  const logsHook = useLogs()
  const customExercisesHook = useCustomExercises()
  const exerciseOverridesHook = useExerciseOverrides()
  const [view, setView] = useState('today')
  const [paletteOpen, setPaletteOpen] = useState(false)
  const toast = useToast()

  // Apply font scale to <html> so rem-based sizing cascades everywhere.
  useEffect(() => {
    document.documentElement.dataset.fontSize = settings.fontScale || 'large'
  }, [settings.fontScale])

  // AM/PM reminder scheduler — reads settings.reminders and fires local
  // Notification API messages at the configured times. Quietly no-ops if
  // permission isn't granted.
  useReminderScheduler(settings)

  // Deep-link from notification → Log view.
  useEffect(() => {
    const onHash = () => {
      const h = window.location.hash
      if (h === '#log-morning' || h === '#log-evening') {
        setView('log')
        // Clear the hash so the same target doesn't re-fire on refocus.
        try { history.replaceState(null, '', window.location.pathname + window.location.search) } catch {}
      }
    }
    onHash()
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  // Light-mode class on <html>. Declared up here (above the onboarding
  // early-return) so the hook order is stable across renders — otherwise
  // toggling onboardingComplete mid-session changes the hook count and
  // React aborts the tree (black screen).
  const colorMode = settings.colorMode || (settings.theme === 'light' ? 'light' : 'dark')
  const isLight = colorMode === 'light'
  useEffect(() => {
    document.documentElement.classList.toggle('app-light', isLight)
    return () => document.documentElement.classList.remove('app-light')
  }, [isLight])

  // Global keyboard shortcuts — Cmd/Ctrl+K (or `/` when not typing) opens the palette.
  useEffect(() => {
    const onKey = (e) => {
      const inField = ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target?.tagName) || e.target?.isContentEditable
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setPaletteOpen(o => !o)
      } else if (e.key === '/' && !inField && !paletteOpen) {
        e.preventDefault()
        setPaletteOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [paletteOpen])

  if (!settings.onboardingComplete) {
    return (
      <Onboarding
        onComplete={({ phase, baseline }) => {
          updateSettings({
            onboardingComplete: true,
            currentPhase: phase,
            phaseStartDate: new Date().toISOString().split('T')[0],
            baseline,
          })
        }}
      />
    )
  }

  const views = {
    today: <Today settings={settings} habits={habitsHook} logs={logsHook} customExercises={customExercisesHook} exerciseOverrides={exerciseOverridesHook} updateSettings={updateSettings} />,
    log: <Log logs={logsHook} settings={settings} />,
    progress: <Progress habits={habitsHook} logs={logsHook} settings={settings} />,
    settings: <Settings settings={settings} updateSettings={updateSettings} resetAll={resetAll} habits={habitsHook} logs={logsHook} customExercises={customExercisesHook} exerciseOverrides={exerciseOverridesHook} />,
  }

  // Durability nag: badge the Settings tab when no export in 7+ days
  // (or never exported).
  const lastExportMs = settings.lastExportAt ? new Date(settings.lastExportAt).getTime() : 0
  const needsBackup = !lastExportMs || (Date.now() - lastExportMs) > 7 * 86400000

  // colorMode + isLight are declared above the onboarding return so the
  // hook order stays stable. Just resolve the accent class here.
  const accentColor = settings.accentColor || (['ocean','forest','sunset','rose','violet'].includes(settings.theme) ? settings.theme : 'amber')

  // Effective starter — mirrors the derivation in Today.jsx so the global
  // biome background and the on-screen companion stay in lockstep. When
  // starterMode is 'rotate', a date-hash picks deterministically from the
  // full STARTERS list; 'locked' just uses settings.starter.
  const effectiveStarter = useMemo(() => {
    const lockedStarter = settings.starter || 'charmander'
    if (settings.starterMode === 'locked') return lockedStarter
    const dateStr = todayKey()
    let h = 0
    for (let i = 0; i < dateStr.length; i++) h = ((h << 5) - h) + dateStr.charCodeAt(i)
    const keys = Object.keys(STARTERS)
    return keys[Math.abs(h) % keys.length] || lockedStarter
  }, [settings.starter, settings.starterMode])

  const ACCENT_CLASS_MAP = {
    amber: '', ocean: 'theme-ocean', forest: 'theme-forest',
    sunset: 'theme-sunset', rose: 'theme-rose', violet: 'theme-violet',
  }
  const themeAccentClass = ACCENT_CLASS_MAP[accentColor] || ''

  const paletteCommands = [
    { id: 'go-today',    group: 'Go',     icon: '📅', label: 'Today',    hint: 'Daily checklist', run: () => setView('today') },
    { id: 'go-log',      group: 'Go',     icon: '📝', label: 'Log',      hint: 'Symptom journal', run: () => setView('log') },
    { id: 'go-progress', group: 'Go',     icon: '📈', label: 'Progress', hint: 'Trends, streak, gate', run: () => setView('progress') },
    { id: 'go-settings', group: 'Go',     icon: '⚙️', label: 'Settings', hint: 'Theme, schedule, data', run: () => setView('settings') },
    { id: 'log-water',     group: 'Habit', icon: '💧', label: 'Log Water',    run: () => { habitsHook.toggleHabit('morning.water'); toast.success('Water logged') } },
    { id: 'log-creatine',  group: 'Habit', icon: '🧂', label: 'Log Creatine', run: () => { habitsHook.toggleHabit('morning.creatine'); toast.success('Creatine logged') } },
    { id: 'log-magnesium', group: 'Habit', icon: '🌙', label: 'Log Magnesium', run: () => { habitsHook.toggleHabit('evening.magnesium'); toast.success('Magnesium logged') } },
    { id: 'log-breathing', group: 'Habit', icon: '🫁', label: 'Log 4-7-8 Breathing', run: () => { habitsHook.toggleHabit('evening.breathing478'); toast.success('Breathing logged') } },
    { id: 'log-break',     group: 'Habit', icon: '🚶', label: 'Add Movement Break', run: () => { habitsHook.incrementBreaks(); toast.success('+1 break') } },
    { id: 'theme-dark',  group: 'Theme', icon: '🌙', label: 'Dark mode',  run: () => { updateSettings({ colorMode: 'dark' });  toast('Dark mode') } },
    { id: 'theme-light', group: 'Theme', icon: '☀️', label: 'Light mode', run: () => { updateSettings({ colorMode: 'light' }); toast('Light mode') } },
    ...['amber','ocean','forest','sunset','rose','violet'].map(c => ({
      id: `accent-${c}`,
      group: 'Theme',
      icon: '🎨',
      label: `Accent: ${c[0].toUpperCase() + c.slice(1)}`,
      run: () => { updateSettings({ accentColor: c }); toast(`${c[0].toUpperCase() + c.slice(1)} accent`) },
    })),
  ]

  return (
    <CelebrationProvider>
      <FloatingTimerProvider notify={true}>
        {/* Root drops bg-charcoal-900 — the biome canvas (AppBackground)
            paints the visible background layer. Body color is the SSR
            fallback. */}
        <div className={`min-h-screen ${isLight ? 'app-light' : ''} ${themeAccentClass}`}>
          <AppBackground starter={effectiveStarter} isLight={isLight} />
          <NotificationSetup />
          <main className="pb-20 max-w-lg mx-auto">
            <div key={view} className="view-enter">
              {views[view]}
            </div>
          </main>
          <BottomNav active={view} onNavigate={setView} needsBackup={needsBackup} />
          <CommandPalette
            open={paletteOpen}
            onClose={() => setPaletteOpen(false)}
            commands={paletteCommands}
          />
        </div>
      </FloatingTimerProvider>
    </CelebrationProvider>
  )
}
