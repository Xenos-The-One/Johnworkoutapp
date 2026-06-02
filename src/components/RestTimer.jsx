import React, { useState, useEffect, useRef, useCallback } from 'react'

const vibrate = () => {
  try {
    if ('vibrate' in navigator) {
      navigator.vibrate([200, 100, 200, 100, 300])
    }
  } catch {}
}

const beep = () => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const playTone = (freq, startAt, dur) => {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.type = 'sine'
      o.frequency.value = freq
      o.connect(g)
      g.connect(ctx.destination)
      g.gain.setValueAtTime(0.0001, ctx.currentTime + startAt)
      g.gain.exponentialRampToValueAtTime(0.35, ctx.currentTime + startAt + 0.01)
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startAt + dur)
      o.start(ctx.currentTime + startAt)
      o.stop(ctx.currentTime + startAt + dur + 0.01)
    }
    playTone(880, 0, 0.18)
    playTone(1100, 0.25, 0.18)
    playTone(1320, 0.5, 0.25)
  } catch {}
  vibrate()
}

const fireNotification = (title, body) => {
  try {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, {
        body,
        icon: '/favicon.svg',
        tag: 'cpps-rest-timer',
        renotify: true,
        requireInteraction: true,
        silent: false,
      })
    }
  } catch {}
}

const formatTime = (s) => {
  const sec = Math.max(0, Math.ceil(s))
  const m = Math.floor(sec / 60)
  const r = sec % 60
  return `${m}:${r.toString().padStart(2, '0')}`
}

export default function RestTimer({ defaultSeconds = 90, label = 'Rest', notify = true, compact = false }) {
  const [running, setRunning] = useState(false)
  const [remaining, setRemaining] = useState(defaultSeconds)
  const [duration, setDuration] = useState(defaultSeconds)
  const endTimeRef = useRef(null)
  const tickRef = useRef(null)
  const firedRef = useRef(false)

  // Reset target whenever the prop changes and the timer is idle.
  useEffect(() => {
    if (!running) {
      setRemaining(defaultSeconds)
      setDuration(defaultSeconds)
    }
  }, [defaultSeconds, running])

  const stopTicking = () => {
    if (tickRef.current) {
      clearInterval(tickRef.current)
      tickRef.current = null
    }
  }

  const tick = useCallback(() => {
    if (endTimeRef.current == null) return
    const left = (endTimeRef.current - Date.now()) / 1000
    if (left <= 0) {
      setRemaining(0)
      setRunning(false)
      stopTicking()
      if (!firedRef.current) {
        firedRef.current = true
        beep()
        if (notify) fireNotification('Rest complete', `${label} timer finished — back to work.`)
      }
    } else {
      setRemaining(left)
    }
  }, [label, notify])

  const start = (seconds) => {
    const target = seconds || duration || defaultSeconds
    firedRef.current = false
    setDuration(target)
    setRemaining(target)
    endTimeRef.current = Date.now() + target * 1000
    setRunning(true)
  }

  const pause = () => {
    setRunning(false)
    stopTicking()
    // Keep the current remaining; if user resumes we recompute end time.
    endTimeRef.current = null
  }

  const reset = () => {
    setRunning(false)
    stopTicking()
    endTimeRef.current = null
    firedRef.current = false
    setRemaining(defaultSeconds)
    setDuration(defaultSeconds)
  }

  const resume = () => {
    if (remaining <= 0) return
    firedRef.current = false
    endTimeRef.current = Date.now() + remaining * 1000
    setRunning(true)
  }

  useEffect(() => {
    if (running) {
      tickRef.current = setInterval(tick, 200)
    }
    return () => stopTicking()
  }, [running, tick])

  const pct = duration > 0 ? Math.max(0, Math.min(1, remaining / duration)) : 0
  const isDone = remaining <= 0 && !running && firedRef.current

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        <button
          onClick={() => running ? pause() : start(defaultSeconds)}
          className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors ${
            running ? 'bg-amber/20 text-amber border border-amber/30' : 'bg-charcoal-600 text-gray-300 active:bg-charcoal-500'
          }`}
        >
          {running ? formatTime(remaining) : `Rest ${formatTime(defaultSeconds)}`}
        </button>
        {(running || remaining < duration) && (
          <button
            onClick={reset}
            className="text-[10px] text-gray-500 active:text-gray-300"
            aria-label="Reset rest timer"
          >
            Reset
          </button>
        )}
      </div>
    )
  }

  return (
    <div className={`rounded-xl border ${isDone ? 'border-green-500/40 bg-green-500/10' : 'border-charcoal-600 bg-charcoal-700/60'} px-3 py-2`}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-2">
            <span className="text-[10px] uppercase tracking-wider text-gray-500">{label}</span>
            <span className={`text-lg font-heading font-bold tabular-nums ${isDone ? 'text-green-400' : running ? 'text-amber' : 'text-gray-200'}`}>
              {formatTime(remaining)}
            </span>
          </div>
          <div className="mt-1 h-1 bg-charcoal-600 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-200 ${isDone ? 'bg-green-500' : 'bg-amber'}`}
              style={{ width: `${(1 - pct) * 100}%` }}
            />
          </div>
        </div>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {!running && remaining === duration && (
            <button
              onClick={() => start(defaultSeconds)}
              className="px-3 py-1.5 rounded-lg bg-amber text-charcoal-900 text-xs font-semibold active:bg-amber-dark"
            >
              Start
            </button>
          )}
          {!running && remaining < duration && remaining > 0 && (
            <button
              onClick={resume}
              className="px-3 py-1.5 rounded-lg bg-amber text-charcoal-900 text-xs font-semibold active:bg-amber-dark"
            >
              Resume
            </button>
          )}
          {running && (
            <button
              onClick={pause}
              className="px-3 py-1.5 rounded-lg bg-charcoal-600 text-gray-200 text-xs font-medium active:bg-charcoal-500"
            >
              Pause
            </button>
          )}
          {(remaining < duration || isDone) && (
            <button
              onClick={reset}
              className="px-2 py-1.5 rounded-lg bg-charcoal-600 text-gray-400 text-xs active:bg-charcoal-500"
              aria-label="Reset"
            >
              ↺
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
