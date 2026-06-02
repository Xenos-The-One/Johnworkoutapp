// Lightweight haptic wrapper around navigator.vibrate.
// All functions are no-ops on devices without vibration or when the user has
// asked for reduced motion (which also implies reduced sensory feedback).

const reducedMotion = () => {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  } catch {
    return false
  }
}

const vibrate = (pattern) => {
  if (reducedMotion()) return
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return
  try {
    navigator.vibrate(pattern)
  } catch {}
}

// Quick tap — selection / toggle / button press.
export const tap = () => vibrate(10)

// Success — task complete, daily completion 100%, export saved.
export const success = () => vibrate([15, 40, 15])

// Warning — destructive confirmation, reset prompt.
export const warn = () => vibrate([30, 30, 30])

export default { tap, success, warn }
