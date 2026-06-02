import React, { useState, useRef, useEffect, useCallback } from 'react'

// Shared collapsible card used across all views to conserve vertical space.
// Height-measured slide + opacity fade — no layout jank.
export default function CollapsibleCard({ title, subtitle, badge, defaultOpen = false, noPad = false, children }) {
  const [open, setOpen] = useState(defaultOpen)
  const contentRef = useRef(null)
  const [height, setHeight] = useState(defaultOpen ? 'auto' : 0)
  const [shouldRender, setShouldRender] = useState(defaultOpen)
  const firstRender = useRef(true)

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }

    const el = contentRef.current
    if (!el) return

    if (open) {
      setShouldRender(true)
      requestAnimationFrame(() => {
        const h = el.scrollHeight
        setHeight(0)
        el.offsetHeight // eslint-disable-line no-unused-expressions
        requestAnimationFrame(() => {
          setHeight(h)
        })
      })
    } else {
      const h = el.scrollHeight
      setHeight(h)
      el.offsetHeight // force reflow
      requestAnimationFrame(() => {
        setHeight(0)
      })
    }
  }, [open])

  const handleTransitionEnd = useCallback((e) => {
    if (e.target !== contentRef.current) return
    if (open) {
      setHeight('auto')
    } else {
      setShouldRender(false)
    }
  }, [open])

  return (
    <section className={`bg-charcoal-800 rounded-2xl ${noPad ? '' : 'p-4'}`}>
      <button
        onClick={() => setOpen(v => !v)}
        className={`w-full flex items-center justify-between gap-2 ${noPad ? 'p-4 pb-0' : ''}`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <svg
            className="w-3.5 h-3.5 text-gray-400 flex-shrink-0"
            style={{
              transform: `rotate(${open ? 90 : 0}deg)`,
              transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            }}
            viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
          >
            <polyline points="9,6 15,12 9,18"/>
          </svg>
          <h3 className="font-heading text-base font-semibold text-gray-100">{title}</h3>
          {subtitle && <span className="text-[11px] text-gray-500">{subtitle}</span>}
        </div>
        {badge && (
          <span className={`text-[10px] px-2 py-0.5 rounded-full flex-shrink-0 ${badge.className || 'bg-charcoal-600 text-gray-400'}`}>
            {badge.label}
          </span>
        )}
      </button>

      <div
        ref={contentRef}
        onTransitionEnd={handleTransitionEnd}
        style={{
          height: typeof height === 'number' ? `${height}px` : height,
          overflow: 'hidden',
          opacity: open ? 1 : 0,
          transition: 'height 0.35s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.25s ease',
          willChange: 'height',
        }}
      >
        {shouldRender && (
          <div className={`space-y-3 pt-3 ${noPad ? 'px-4 pb-4' : ''}`}>
            {children}
          </div>
        )}
      </div>
    </section>
  )
}
