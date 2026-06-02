import { useState, useCallback } from 'react'

const DEFAULTS = {
  currentPhase: 1,
  phaseStartDate: new Date().toISOString().split('T')[0],
  wakeTime: '06:00',
  workStartTime: '08:00',
  workEndTime: '18:00',
  movementBreakInterval: 60,
  onboardingComplete: false,
  baseline: null, // { sittingPain, tightness, capturedAt, notes }
  lastExportAt: null,
  weightUnit: 'lb', // 'lb' | 'kg'
  defaultRestSeconds: 90,
  notifyOnRestEnd: true,
  starter: 'charmander', // 'charmander' | 'bulbasaur' | 'squirtle' | 'rayquaza'
  starterName: '',       // custom nickname for the companion
  colorMode: 'dark',     // 'dark' | 'light'
  accentColor: 'amber',  // 'amber' | 'ocean' | 'forest' | 'sunset' | 'rose' | 'violet'
  theme: 'dark',         // legacy — superseded by colorMode + accentColor
  fontScale: 'large',    // 'regular' | 'large' | 'xlarge'
}

const STORAGE_KEY = 'cpps_settings'

const loadSettings = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) return { ...DEFAULTS, ...JSON.parse(stored) }
  } catch {}
  return { ...DEFAULTS }
}

export const useSettings = () => {
  const [settings, setSettings] = useState(loadSettings)

  const updateSettings = useCallback((updates) => {
    setSettings(prev => {
      const next = { ...prev, ...updates }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      return next
    })
  }, [])

  const resetAll = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    localStorage.removeItem('cpps_habits')
    localStorage.removeItem('cpps_logs')
    localStorage.removeItem('cpps_custom_exercises')
    localStorage.removeItem('cpps_exercise_overrides')
    setSettings({ ...DEFAULTS })
  }, [])

  const importSnapshot = useCallback((snapshot) => {
    const safe = snapshot && typeof snapshot === 'object' ? snapshot : {}
    const merged = { ...DEFAULTS, ...safe }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged))
    setSettings(merged)
  }, [])

  return { settings, updateSettings, resetAll, importSnapshot }
}
