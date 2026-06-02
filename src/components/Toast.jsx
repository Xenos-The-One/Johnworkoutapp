import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'

// Lightweight toast system — context provider + useToast() hook + portal-less
// renderer. Sits above the BottomNav (z-50) with bottom-safe-area padding so it
// clears the home indicator on iOS.

const ToastContext = createContext(null)

let nextId = 1

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const dismiss = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  const toast = useCallback((message, opts = {}) => {
    const id = nextId++
    const variant = opts.variant || 'default' // default | success | warn | error
    const duration = opts.duration ?? 2400
    setToasts(prev => [...prev, { id, message, variant }])
    if (duration > 0) {
      window.setTimeout(() => dismiss(id), duration)
    }
    return id
  }, [dismiss])

  const value = {
    toast,
    success: (msg, opts) => toast(msg, { ...opts, variant: 'success' }),
    warn:    (msg, opts) => toast(msg, { ...opts, variant: 'warn' }),
    error:   (msg, opts) => toast(msg, { ...opts, variant: 'error' }),
    dismiss,
  }

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  )
}

export const useToast = () => {
  const ctx = useContext(ToastContext)
  if (!ctx) {
    // Quiet no-op so components can safely call useToast() in isolated
    // story / test renders without crashing.
    return {
      toast: () => 0,
      success: () => 0,
      warn: () => 0,
      error: () => 0,
      dismiss: () => {},
    }
  }
  return ctx
}

const VARIANT_CLASS = {
  default: 'bg-charcoal-700 text-gray-100 border-charcoal-500',
  success: 'bg-charcoal-700 text-gray-100 border-emerald-500/40',
  warn:    'bg-charcoal-700 text-amber border-amber/40',
  error:   'bg-charcoal-700 text-red-300 border-red-500/40',
}

const VARIANT_DOT = {
  default: 'bg-gray-400',
  success: 'bg-emerald-400',
  warn:    'bg-amber',
  error:   'bg-red-400',
}

function ToastViewport({ toasts, onDismiss }) {
  if (toasts.length === 0) return null
  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="fixed left-1/2 -translate-x-1/2 z-[70] pointer-events-none flex flex-col items-center gap-2 px-4 w-full max-w-sm"
      style={{ bottom: 'calc(env(safe-area-inset-bottom, 0) + 80px)' }}
    >
      {toasts.map(t => (
        <button
          key={t.id}
          onClick={() => onDismiss(t.id)}
          className={`pointer-events-auto w-full text-left rounded-xl px-3.5 py-2.5 border backdrop-blur-md text-sm shadow-lg toast-in flex items-center gap-2.5 ${VARIANT_CLASS[t.variant] || VARIANT_CLASS.default}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${VARIANT_DOT[t.variant] || VARIANT_DOT.default}`} />
          <span className="flex-1 leading-snug">{t.message}</span>
        </button>
      ))}
    </div>
  )
}
