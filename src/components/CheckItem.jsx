import React, { useState, useRef } from 'react'

const playCheckSound = () => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.frequency.setValueAtTime(880, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.08)
    gain.gain.setValueAtTime(0.08, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15)
    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + 0.15)
  } catch {}
}

export default function CheckItem({ label, sublabel, checked, onToggle, className = '' }) {
  const [animating, setAnimating] = useState(false)
  const longPressTimer = useRef(null)
  const didLongPress = useRef(false)

  const handleClick = () => {
    if (didLongPress.current) {
      didLongPress.current = false
      return
    }
    if (!checked) {
      playCheckSound()
      setAnimating(true)
      setTimeout(() => setAnimating(false), 300)
    }
    onToggle()
  }

  const handleTouchStart = () => {
    didLongPress.current = false
    if (checked) {
      longPressTimer.current = setTimeout(() => {
        didLongPress.current = true
        onToggle()
      }, 500)
    }
  }

  const handleTouchEnd = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current)
      longPressTimer.current = null
    }
  }

  return (
    <button
      onClick={handleClick}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      className={`flex items-center gap-3 w-full text-left py-2.5 px-1 group transition-transform duration-150 active:scale-[0.98] ${className}`}
      style={{ transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)' }}
    >
      <div className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
        checked
          ? 'bg-amber border-amber'
          : 'border-gray-600 group-active:border-gray-400'
      } ${animating ? 'check-pop' : ''}`}>
        {checked && (
          <svg viewBox="0 0 24 24" fill="none" stroke="#0f0f0f" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
            <polyline points="20,6 9,17 4,12"/>
          </svg>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <span className={`text-sm transition-all duration-200 ${
          checked ? 'text-gray-500 line-through' : 'text-gray-200'
        }`}>{label}</span>
        {sublabel && (
          <span className={`block text-xs mt-0.5 ${checked ? 'text-gray-600' : 'text-gray-500'}`}>{sublabel}</span>
        )}
      </div>
    </button>
  )
}
