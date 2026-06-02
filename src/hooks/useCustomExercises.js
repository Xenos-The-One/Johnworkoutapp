import { useState, useCallback } from 'react'
import { getDayOfWeek } from '../utils/dates'

const STORAGE_KEY = 'cpps_custom_exercises'

// A custom exercise:
// {
//   id: 'custom_xxx',           // generated, prefixed so it never collides
//   name: 'Cable face pull',
//   sets: 3,
//   reps: 12,
//   repsUnit: '',               // e.g. 'sec', 'reps/leg'
//   trackWeight: true,
//   restSeconds: 90,
//   desc: '',
//   days: ['monday','wednesday','friday'],  // 'all' if every day
//   phases: [1,2,3],            // which phases this exercise applies to
// }

export const loadCustomExercises = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) return JSON.parse(stored)
  } catch {}
  return []
}

const saveToStorage = (list) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
}

const newId = () => `custom_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`

export const getCustomExercisesForDate = (list, dateStr, phase = 1) => {
  if (!Array.isArray(list)) return []
  const day = getDayOfWeek(dateStr)
  // Saturday + Sunday are hard rest days (dance comp Saturdays). No custom
  // exercises fire on weekends regardless of how the exercise is configured.
  if (day === 'saturday' || day === 'sunday') return []
  return list.filter(ex => {
    // Filter to strength-only — MFR / TUT customs have their own surfaces
    // (Today's trainer block + Progress's MFR/TUT consistency cards) and
    // are merged in via src/utils/protocol.js, NOT this aggregator.
    const cat = ex.category || 'strength'
    if (cat !== 'strength') return false
    if (ex.enabled === false) return false
    const dayMatch = ex.days === 'all' || (Array.isArray(ex.days) && (ex.days.includes(day) || ex.days.includes('all')))
    const phaseMatch = !ex.phases || ex.phases.length === 0 || ex.phases.includes(phase)
    return dayMatch && phaseMatch
  })
}

export const useCustomExercises = () => {
  const [exercises, setExercises] = useState(loadCustomExercises)

  const addExercise = useCallback((data) => {
    setExercises(prev => {
      // Legacy entries default to 'strength' category. New schema supports
      // MFR releases and Time-Under-Tension exercises so the user can grow
      // their daily protocol without a code change.
      const category = data.category || 'strength'
      const base = {
        id: data.id || newId(),
        category,
        name: data.name || 'Untitled exercise',
        desc: data.desc || '',
        days: Array.isArray(data.days) ? data.days : ['monday', 'wednesday', 'friday'],
        phases: Array.isArray(data.phases) ? data.phases : [1, 2, 3],
        enabled: data.enabled !== false,
      }
      let entry
      if (category === 'mfr') {
        entry = {
          ...base,
          minutesPerSide: Number(data.minutesPerSide) || 3,
          bilateral: data.bilateral !== false,
        }
      } else if (category === 'tension') {
        entry = {
          ...base,
          rounds: Number(data.rounds) || 5,
          secondsPerRound: Number(data.secondsPerRound) || 15,
        }
      } else {
        entry = {
          ...base,
          sets: Number(data.sets) || 3,
          reps: Number(data.reps) || 10,
          repsUnit: data.repsUnit || '',
          trackWeight: data.trackWeight !== false,
          restSeconds: Number(data.restSeconds) || 90,
        }
      }
      const next = [...prev, entry]
      saveToStorage(next)
      return next
    })
  }, [])

  // Convenience wrappers per category — the editor UI calls these so the
  // category field is always set correctly.
  const addMFR = useCallback((data) => {
    setExercises(prev => {
      const entry = {
        id: data.id || newId(),
        category: 'mfr',
        name: data.name || 'New MFR release',
        desc: data.desc || '',
        minutesPerSide: Number(data.minutesPerSide) || 3,
        bilateral: data.bilateral !== false,
        days: Array.isArray(data.days) ? data.days : ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
        phases: Array.isArray(data.phases) ? data.phases : [1, 2, 3],
        enabled: data.enabled !== false,
      }
      const next = [...prev, entry]
      saveToStorage(next)
      return next
    })
  }, [])

  const addTension = useCallback((data) => {
    setExercises(prev => {
      const entry = {
        id: data.id || newId(),
        category: 'tension',
        name: data.name || 'New tension exercise',
        desc: data.desc || '',
        rounds: Number(data.rounds) || 5,
        secondsPerRound: Number(data.secondsPerRound) || 15,
        days: Array.isArray(data.days) ? data.days : ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
        phases: Array.isArray(data.phases) ? data.phases : [1, 2, 3],
        enabled: data.enabled !== false,
      }
      const next = [...prev, entry]
      saveToStorage(next)
      return next
    })
  }, [])

  const updateExercise = useCallback((id, updates) => {
    setExercises(prev => {
      const next = prev.map(ex => ex.id === id ? { ...ex, ...updates } : ex)
      saveToStorage(next)
      return next
    })
  }, [])

  const removeExercise = useCallback((id) => {
    setExercises(prev => {
      const next = prev.filter(ex => ex.id !== id)
      saveToStorage(next)
      return next
    })
  }, [])

  const importSnapshot = useCallback((snapshot) => {
    const safe = Array.isArray(snapshot) ? snapshot : []
    saveToStorage(safe)
    setExercises(safe)
  }, [])

  return { exercises, addExercise, addMFR, addTension, updateExercise, removeExercise, importSnapshot }
}
