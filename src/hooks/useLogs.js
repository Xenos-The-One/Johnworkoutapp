import { useState, useCallback } from 'react'

const STORAGE_KEY = 'cpps_logs'

const loadLogs = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) return JSON.parse(stored)
  } catch {}
  return []
}

export const useLogs = () => {
  const [logs, setLogs] = useState(loadLogs)

  // Merge-style save. Partial entries like { date, bodyWeight: 175 } merge into
  // the day's existing log without clobbering other fields. The optional
  // `touched` array is appended to the per-day _meta.touched set so we can
  // distinguish "user explicitly logged 0" from "field still at its default".
  const saveLog = useCallback((entry, touched = null) => {
    setLogs(prev => {
      const existing = prev.findIndex(l => l.date === entry.date)
      let updated
      if (existing >= 0) {
        updated = [...prev]
        const prevEntry = updated[existing] || {}
        const prevTouched = (prevEntry._meta && Array.isArray(prevEntry._meta.touched))
          ? prevEntry._meta.touched
          : []
        const nextTouched = Array.isArray(touched)
          ? Array.from(new Set([...prevTouched, ...touched]))
          : prevTouched
        const savedAt = { ...(prevEntry._meta?.savedAt || {}) }
        if (Array.isArray(touched)) {
          const ts = new Date().toISOString()
          for (const key of touched) savedAt[key] = ts
        }
        updated[existing] = {
          ...prevEntry,
          ...entry,
          _meta: { touched: nextTouched, savedAt },
        }
      } else {
        const initialTouched = Array.isArray(touched) ? Array.from(new Set(touched)) : []
        const savedAt = {}
        if (Array.isArray(touched)) {
          const ts = new Date().toISOString()
          for (const key of touched) savedAt[key] = ts
        }
        updated = [...prev, {
          ...entry,
          _meta: { touched: initialTouched, savedAt },
        }]
      }
      updated.sort((a, b) => b.date.localeCompare(a.date))
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
      return updated
    })
  }, [])

  const clearLogForDate = useCallback((dateStr) => {
    setLogs(prev => {
      const updated = prev.filter(l => l.date !== dateStr)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
      return updated
    })
  }, [])

  const getLogForDate = useCallback((dateStr) => {
    return logs.find(l => l.date === dateStr) || null
  }, [logs])

  const getRecentLogs = useCallback((n = 3) => {
    return logs.slice(0, n)
  }, [logs])

  const importSnapshot = useCallback((snapshot) => {
    const safe = Array.isArray(snapshot) ? snapshot : []
    safe.sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    localStorage.setItem(STORAGE_KEY, JSON.stringify(safe))
    setLogs(safe)
  }, [])

  return { logs, saveLog, getLogForDate, getRecentLogs, importSnapshot }
}
