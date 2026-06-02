import { useEffect, useRef } from 'react'

// Local-only reminder scheduler. Pure setTimeout — no service worker push,
// no API. If the app isn't open at the firing time, the notification is
// dropped (acceptable for a single-user PWA running on the user's phone).
//
// Re-arms on:
//   • settings change (toggles/times)
//   • notification fire (sets next-day timer)
//   • document visibilitychange (catches sleep/wake gaps)

const parseHHMM = (str, fallbackH, fallbackM) => {
  if (typeof str !== 'string') return [fallbackH, fallbackM]
  const m = str.match(/^(\d{1,2}):(\d{2})$/)
  if (!m) return [fallbackH, fallbackM]
  const h = Math.min(23, Math.max(0, Number(m[1])))
  const min = Math.min(59, Math.max(0, Number(m[2])))
  return [h, min]
}

const msUntilNext = (hour, minute) => {
  const now = new Date()
  const next = new Date()
  next.setHours(hour, minute, 0, 0)
  if (next.getTime() <= now.getTime()) {
    next.setDate(next.getDate() + 1)
  }
  return next.getTime() - now.getTime()
}

const fireNotification = (title, body, tag) => {
  if (typeof Notification === 'undefined') return
  if (Notification.permission !== 'granted') return
  try {
    const n = new Notification(title, {
      body,
      tag,
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      silent: false,
    })
    n.onclick = () => {
      try {
        window.focus()
        // Hash deep-link the Log view can listen for.
        window.location.hash = tag === 'cpps-morning' ? '#log-morning' : '#log-evening'
      } catch {}
      n.close()
    }
  } catch {}
}

export const useReminderScheduler = (settings) => {
  const timers = useRef({ morning: null, evening: null })

  useEffect(() => {
    const reminders = settings?.reminders || {}

    // Clear any pending timers from a previous render.
    if (timers.current.morning) clearTimeout(timers.current.morning)
    if (timers.current.evening) clearTimeout(timers.current.evening)
    timers.current = { morning: null, evening: null }

    const armMorning = () => {
      if (!reminders.morningEnabled) return
      const [h, m] = parseHHMM(reminders.morningTime, 7, 30)
      const wait = msUntilNext(h, m)
      timers.current.morning = setTimeout(() => {
        fireNotification(
          'Morning check-in',
          'Log your weight and how the morning feels.',
          'cpps-morning',
        )
        armMorning()
      }, wait)
    }

    const armEvening = () => {
      if (!reminders.eveningEnabled) return
      const [h, m] = parseHHMM(reminders.eveningTime, 21, 30)
      const wait = msUntilNext(h, m)
      timers.current.evening = setTimeout(() => {
        fireNotification(
          'Evening check-in',
          'Log how today went — symptoms, training, notes.',
          'cpps-evening',
        )
        armEvening()
      }, wait)
    }

    armMorning()
    armEvening()

    // Re-arm on visibility regain — system sleep / safari background can
    // throttle setTimeout drift.
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return
      if (timers.current.morning) clearTimeout(timers.current.morning)
      if (timers.current.evening) clearTimeout(timers.current.evening)
      timers.current = { morning: null, evening: null }
      armMorning()
      armEvening()
    }
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      if (timers.current.morning) clearTimeout(timers.current.morning)
      if (timers.current.evening) clearTimeout(timers.current.evening)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [
    settings?.reminders?.morningEnabled,
    settings?.reminders?.morningTime,
    settings?.reminders?.eveningEnabled,
    settings?.reminders?.eveningTime,
  ])
}

// Helper: prompt the user for notification permission. Returns the resulting
// state ('granted' / 'denied' / 'default').
export const requestNotificationPermission = async () => {
  if (typeof Notification === 'undefined') return 'unsupported'
  if (Notification.permission === 'granted') return 'granted'
  try {
    const result = await Notification.requestPermission()
    return result
  } catch {
    return 'denied'
  }
}
