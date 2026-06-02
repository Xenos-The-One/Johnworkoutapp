import { useState, useCallback } from 'react'

// Per-exercise overrides — lets the user swap a built-in lift for a custom
// exercise ("alternative"), change its rest timer, or flip its weight unit,
// without mutating the protocol schedule or the custom-exercise library.
//
// Shape in storage: { [builtinExerciseId]: { alternativeId?, restSeconds?, weightUnit? } }

const STORAGE_KEY = 'cpps_exercise_overrides'

export const loadOverrides = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const parsed = JSON.parse(stored)
      if (parsed && typeof parsed === 'object') return parsed
    }
  } catch {}
  return {}
}

const saveToStorage = (map) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(map))
}

export const useExerciseOverrides = () => {
  const [overrides, setOverrides] = useState(loadOverrides)

  const setOverride = useCallback((exerciseId, patch) => {
    setOverrides(prev => {
      const current = prev[exerciseId] || {}
      const merged = { ...current, ...patch }
      // Strip nullish / empty so "unset" really removes.
      Object.keys(merged).forEach(k => {
        if (merged[k] === null || merged[k] === undefined || merged[k] === '') {
          delete merged[k]
        }
      })
      const next = { ...prev }
      if (Object.keys(merged).length === 0) {
        delete next[exerciseId]
      } else {
        next[exerciseId] = merged
      }
      saveToStorage(next)
      return next
    })
  }, [])

  const clearOverride = useCallback((exerciseId) => {
    setOverrides(prev => {
      if (!prev[exerciseId]) return prev
      const next = { ...prev }
      delete next[exerciseId]
      saveToStorage(next)
      return next
    })
  }, [])

  const importSnapshot = useCallback((snapshot) => {
    const safe = snapshot && typeof snapshot === 'object' ? snapshot : {}
    saveToStorage(safe)
    setOverrides(safe)
  }, [])

  return { overrides, setOverride, clearOverride, importSnapshot }
}
