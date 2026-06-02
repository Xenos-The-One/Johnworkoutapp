import React, { useState, useEffect, useRef, useCallback, createContext, useContext } from 'react'

// ──────────────────────────────────────────────────────────────
// FloatingTimer
// A globally-accessible rest timer that floats above the bottom nav.
// Can be started from anywhere via context, shows a compact pill when
// running, expands on tap to show presets & controls, and plays a
// ring animation + beep when done.
// ──────────────────────────────────────────────────────────────

// Vibrate if the device supports it (mobile)
const vibrate = () => {
  try {
    if ('vibrate' in navigator) {
      // Three short pulses: buzz-pause-buzz-pause-buzz
      navigator.vibrate([200, 100, 200, 100, 300])
    }
  } catch {}
}

const beep = () => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    // Play a louder, more noticeable 3-tone alert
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
  // Always vibrate alongside the beep
  vibrate()
}

// Request notification permission on first interaction so alerts
// work even when the app is backgrounded / screen is off.
const ensureNotificationPermission = () => {
  try {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission()
    }
  } catch {}
}

const fireNotification = (title, body) => {
  try {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, {
        body,
        icon: '/favicon.svg',
        tag: 'cpps-rest-timer',
        renotify: true,
        requireInteraction: true, // stays visible until user taps it
        silent: false,            // use system sound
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

const PRESETS = [
  { label: '30s', seconds: 30 },
  { label: '60s', seconds: 60 },
  { label: '90s', seconds: 90 },
  { label: '2m', seconds: 120 },
]

// ─── Context ───
const FloatingTimerContext = createContext(null)

export const useFloatingTimer = () => {
  const ctx = useContext(FloatingTimerContext)
  if (!ctx) throw new Error('useFloatingTimer must be inside FloatingTimerProvider')
  return ctx
}

export function FloatingTimerProvider({ children, notify = true }) {
  const [running, setRunning] = useState(false)
  const [remaining, setRemaining] = useState(0)
  const [duration, setDuration] = useState(0)
  const [expanded, setExpanded] = useState(false)
  const [isDone, setIsDone] = useState(false)
  const endTimeRef = useRef(null)
  const tickRef = useRef(null)
  const firedRef = useRef(false)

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
      setIsDone(true)
      stopTicking()
      if (!firedRef.current) {
        firedRef.current = true
        beep()
        if (notify) fireNotification('Rest complete', 'Timer finished — back to work.')
      }
    } else {
      setRemaining(left)
    }
  }, [notify])

  const start = useCallback((seconds) => {
    const target = seconds || 90
    firedRef.current = false
    setIsDone(false)
    setDuration(target)
    setRemaining(target)
    endTimeRef.current = Date.now() + target * 1000
    setRunning(true)
    setExpanded(false) // collapse when starting
    ensureNotificationPermission()
  }, [])

  const pause = useCallback(() => {
    setRunning(false)
    stopTicking()
    endTimeRef.current = null
  }, [])

  const resume = useCallback(() => {
    if (remaining <= 0) return
    firedRef.current = false
    setIsDone(false)
    endTimeRef.current = Date.now() + remaining * 1000
    setRunning(true)
  }, [remaining])

  const reset = useCallback(() => {
    setRunning(false)
    stopTicking()
    endTimeRef.current = null
    firedRef.current = false
    setRemaining(0)
    setDuration(0)
    setIsDone(false)
    setExpanded(false)
  }, [])

  useEffect(() => {
    if (running) {
      tickRef.current = setInterval(tick, 200)
    }
    return () => stopTicking()
  }, [running, tick])

  // Auto-dismiss the done state after 5s
  useEffect(() => {
    if (isDone) {
      const t = setTimeout(() => {
        setIsDone(false)
        setExpanded(false)
      }, 8000)
      return () => clearTimeout(t)
    }
  }, [isDone])

  const pct = duration > 0 ? Math.max(0, Math.min(1, remaining / duration)) : 0
  const isActive = running || remaining > 0 || isDone

  const ctx = {
    start,
    pause,
    resume,
    reset,
    running,
    remaining,
    duration,
    pct,
    isDone,
    isActive,
    expanded,
    setExpanded,
  }

  return (
    <FloatingTimerContext.Provider value={ctx}>
      {children}
      {/* Render the floating UI */}
      <FloatingTimerUI />
    </FloatingTimerContext.Provider>
  )
}

// ─── Ring SVG for the timer ───
function TimerRing({ pct, isDone, size = 48, stroke = 3 }) {
  const r = (size - stroke) / 2
  const c = r * 2 * Math.PI
  const offset = c * pct // pct goes from 1→0 as timer counts down

  return (
    <svg width={size} height={size} className={`-rotate-90 ${isDone ? 'timer-ring-done' : ''}`}>
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="rgb(var(--accent-rgb) / 0.15)"
        strokeWidth={stroke}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={isDone ? '#4ade80' : 'rgb(var(--accent-rgb))'}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={offset}
        className="transition-all duration-200"
      />
    </svg>
  )
}

// ─── Floating UI ───
function FloatingTimerUI() {
  const {
    start, pause, resume, reset,
    running, remaining, duration, pct, isDone, isActive,
    expanded, setExpanded,
  } = useFloatingTimer()

  // When not active, show a small FAB to open presets
  // When active, show a compact pill. Tap to expand for controls.
  const [showPresets, setShowPresets] = useState(false)

  if (!isActive && !showPresets) {
    // Small floating action button
    return (
      <button
        onClick={() => setShowPresets(true)}
        className="fixed bottom-[5.5rem] right-4 z-50 w-12 h-12 rounded-full bg-charcoal-700 border border-charcoal-500 shadow-lg flex items-center justify-center active:bg-charcoal-600 transition-colors"
        aria-label="Open timer"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="rgb(var(--accent-rgb))" strokeWidth="2" strokeLinecap="round" className="w-5 h-5">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      </button>
    )
  }

  // Presets panel (no timer running yet)
  if (!isActive && showPresets) {
    return (
      <div className="fixed bottom-[5.5rem] right-4 z-50 bg-charcoal-800 border border-charcoal-600 rounded-2xl p-3 shadow-2xl min-w-[200px]">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold">Quick Timer</span>
          <button
            onClick={() => setShowPresets(false)}
            className="text-gray-500 active:text-gray-300 p-1"
            aria-label="Close"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {PRESETS.map(p => (
            <button
              key={p.seconds}
              onClick={() => { start(p.seconds); setShowPresets(false) }}
              className="py-2.5 rounded-xl text-sm font-semibold bg-charcoal-700 text-gray-200 active:bg-amber active:text-charcoal-900 transition-colors"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>
    )
  }

  // Active timer — compact pill or expanded
  const ringSize = expanded ? 72 : 44
  const ringStroke = expanded ? 4 : 3

  return (
    <div
      className={`fixed z-50 transition-all ${
        expanded
          ? 'bottom-[5.5rem] right-4 left-4 sm:left-auto sm:min-w-[260px]'
          : 'bottom-[5.5rem] right-4'
      }`}
    >
      {!expanded ? (
        // Compact pill — shows ring + time
        <button
          onClick={() => setExpanded(true)}
          className={`flex items-center gap-2 rounded-full px-2 py-1.5 shadow-lg border transition-all ${
            isDone
              ? 'bg-green-500/20 border-green-500/40 timer-ring-done-pulse'
              : 'bg-charcoal-800 border-charcoal-600'
          }`}
        >
          <div className="relative flex items-center justify-center">
            <TimerRing pct={pct} isDone={isDone} size={ringSize} stroke={ringStroke} />
            <span className={`absolute text-[11px] font-bold tabular-nums ${isDone ? 'text-green-400' : running ? 'text-amber' : 'text-gray-300'}`}>
              {isDone ? '✓' : formatTime(remaining)}
            </span>
          </div>
          {!isDone && (
            <span className="text-[10px] text-gray-400 pr-1">{formatTime(duration)} total</span>
          )}
          {isDone && (
            <span className="text-[11px] text-green-400 font-semibold pr-1">Done!</span>
          )}
        </button>
      ) : (
        // Expanded panel
        <div className={`rounded-2xl p-4 shadow-2xl border transition-all ${
          isDone ? 'bg-charcoal-800 border-green-500/40' : 'bg-charcoal-800 border-charcoal-600'
        }`}>
          <div className="flex items-center gap-4">
            {/* Ring */}
            <div className="relative flex-shrink-0 flex items-center justify-center">
              <TimerRing pct={pct} isDone={isDone} size={ringSize} stroke={ringStroke} />
              <span className={`absolute text-lg font-heading font-bold tabular-nums ${isDone ? 'text-green-400' : running ? 'text-amber' : 'text-gray-200'}`}>
                {isDone ? '✓' : formatTime(remaining)}
              </span>
            </div>

            {/* Controls */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                {!running && !isDone && remaining > 0 && (
                  <button onClick={resume} className="flex-1 py-2 rounded-xl bg-amber text-charcoal-900 text-xs font-semibold active:bg-amber-dark">
                    Resume
                  </button>
                )}
                {running && (
                  <button onClick={pause} className="flex-1 py-2 rounded-xl bg-charcoal-600 text-gray-200 text-xs font-medium active:bg-charcoal-500">
                    Pause
                  </button>
                )}
                <button onClick={reset} className="py-2 px-3 rounded-xl bg-charcoal-700 text-gray-400 text-xs active:bg-charcoal-500">
                  ↺
                </button>
                <button
                  onClick={() => setExpanded(false)}
                  className="py-2 px-3 rounded-xl bg-charcoal-700 text-gray-400 text-xs active:bg-charcoal-500"
                  aria-label="Collapse"
                >
                  ▾
                </button>
              </div>

              {/* Quick re-start presets */}
              <div className="flex gap-1">
                {PRESETS.map(p => (
                  <button
                    key={p.seconds}
                    onClick={() => start(p.seconds)}
                    className={`flex-1 py-1.5 rounded-lg text-[10px] font-semibold transition-colors ${
                      duration === p.seconds && (running || remaining > 0)
                        ? 'bg-amber/20 text-amber'
                        : 'bg-charcoal-700 text-gray-400 active:bg-charcoal-600'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default FloatingTimerUI
