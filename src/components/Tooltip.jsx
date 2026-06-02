import React, { useState, useRef, useEffect } from 'react'

// Lightweight info tooltip. No portals, no dependencies. Tap (mobile) or
// hover (desktop) reveals a short helper popover. Used for jargon like MFR,
// Time-Under-Tension, Phase Gate.
//
// Renders an inline (?) button — content prop is the popover body.
export default function Tooltip({ content, label = 'More info', children }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return
    const onDoc = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('touchstart', onDoc)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('touchstart', onDoc)
    }
  }, [open])

  return (
    <span ref={ref} className="relative inline-flex items-center">
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); setOpen(o => !o) }}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        aria-label={label}
        aria-expanded={open}
        className="inline-flex items-center justify-center w-4 h-4 ml-1 rounded-full bg-charcoal-600 text-gray-400 text-[9px] font-semibold hover:bg-charcoal-500 hover:text-gray-200 transition-colors"
      >
        ?
      </button>
      {children}
      {open && (
        <span
          role="tooltip"
          className="absolute z-50 left-1/2 top-full mt-1.5 -translate-x-1/2 w-52 bg-charcoal-700 border border-charcoal-500 rounded-lg px-3 py-2 text-[11px] text-gray-200 leading-snug shadow-lg"
        >
          {content}
        </span>
      )}
    </span>
  )
}
