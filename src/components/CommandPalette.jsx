import React, { useEffect, useMemo, useRef, useState } from 'react'
import { tap as hapticTap } from '../utils/haptics'

// Cmd+K (Ctrl+K / `/`) jump-to-anything palette.
// Built without a dependency. Commands are passed in as `commands={[{ id, label, hint?, group?, run }]}`.

export default function CommandPalette({ open, onClose, commands }) {
  const [query, setQuery] = useState('')
  const [activeIdx, setActiveIdx] = useState(0)
  const inputRef = useRef(null)

  // Reset on open
  useEffect(() => {
    if (open) {
      setQuery('')
      setActiveIdx(0)
      // Focus input on next tick so the input is mounted
      const t = setTimeout(() => inputRef.current?.focus(), 0)
      return () => clearTimeout(t)
    }
  }, [open])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return commands
    return commands.filter(c =>
      c.label.toLowerCase().includes(q) ||
      (c.hint && c.hint.toLowerCase().includes(q)) ||
      (c.group && c.group.toLowerCase().includes(q))
    )
  }, [commands, query])

  // Clamp activeIdx into range when filtered shrinks
  useEffect(() => {
    if (activeIdx >= filtered.length) setActiveIdx(Math.max(0, filtered.length - 1))
  }, [filtered.length, activeIdx])

  if (!open) return null

  const fire = (cmd) => {
    if (!cmd) return
    hapticTap()
    cmd.run()
    onClose()
  }

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIdx(i => Math.min(filtered.length - 1, i + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIdx(i => Math.max(0, i - 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      fire(filtered[activeIdx])
    } else if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      className="fixed inset-0 z-[80] bg-black/60 backdrop-blur-sm flex items-start justify-center pt-[15vh] px-4"
      onClick={onClose}
    >
      <div
        className="bg-charcoal-800 rounded-2xl w-full max-w-md shadow-2xl border border-charcoal-600 overflow-hidden cmd-in"
        onClick={e => e.stopPropagation()}
      >
        <div className="border-b border-charcoal-700 px-3 py-2.5 flex items-center gap-2">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4 text-gray-500 flex-shrink-0">
            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => { setQuery(e.target.value); setActiveIdx(0) }}
            onKeyDown={onKeyDown}
            placeholder="Type a command — jump to view, log a habit, switch theme…"
            className="flex-1 bg-transparent text-gray-100 text-sm placeholder-gray-600 focus:outline-none"
            aria-label="Command search"
          />
          <kbd className="hidden sm:inline-block text-[10px] text-gray-500 bg-charcoal-700 border border-charcoal-600 rounded px-1.5 py-0.5">esc</kbd>
        </div>
        <ul role="listbox" className="max-h-[50vh] overflow-y-auto py-1">
          {filtered.length === 0 && (
            <li className="px-4 py-6 text-xs text-gray-500 text-center">No matches.</li>
          )}
          {filtered.map((c, i) => {
            const active = i === activeIdx
            return (
              <li
                key={c.id}
                role="option"
                aria-selected={active}
                onMouseEnter={() => setActiveIdx(i)}
                onClick={() => fire(c)}
                className={`px-3 py-2.5 mx-1 rounded-lg cursor-pointer flex items-center justify-between gap-3 text-sm ${
                  active ? 'bg-charcoal-700 text-gray-100' : 'text-gray-300'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {c.icon && <span className="text-base flex-shrink-0" aria-hidden="true">{c.icon}</span>}
                  <div className="min-w-0">
                    <div className="truncate">{c.label}</div>
                    {c.hint && <div className="text-[10px] text-gray-500 truncate">{c.hint}</div>}
                  </div>
                </div>
                {c.group && (
                  <span className="text-[10px] text-gray-500 uppercase tracking-wider flex-shrink-0">{c.group}</span>
                )}
              </li>
            )
          })}
        </ul>
        <div className="border-t border-charcoal-700 px-3 py-2 flex items-center justify-between text-[10px] text-gray-500">
          <span>↑↓ navigate · ↵ select</span>
          <span>⌘K to toggle</span>
        </div>
      </div>
    </div>
  )
}
