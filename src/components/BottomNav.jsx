import React from 'react'
import { tap as hapticTap } from '../utils/haptics'

const tabs = [
  { id: 'today', label: 'Today', icon: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-6 h-6">
      <circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>
    </svg>
  )},
  { id: 'log', label: 'Log', icon: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-6 h-6">
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14,2 14,8 20,8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
    </svg>
  )},
  { id: 'progress', label: 'Progress', icon: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-6 h-6">
      <polyline points="22,12 18,12 15,21 9,3 6,12 2,12"/>
    </svg>
  )},
  { id: 'settings', label: 'Settings', icon: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-6 h-6">
      <circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>
    </svg>
  )},
]

export default function BottomNav({ active, onNavigate, needsBackup = false }) {
  return (
    <nav
      aria-label="Primary"
      className="fixed bottom-0 left-0 right-0 bg-charcoal-800/95 backdrop-blur-lg border-t border-white/5 pb-safe z-50"
    >
      <div className="flex justify-around items-center h-16 max-w-lg mx-auto" role="tablist">
        {tabs.map(tab => {
          const showBadge = tab.id === 'settings' && needsBackup
          const isActive = active === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => { hapticTap(); onNavigate(tab.id) }}
              role="tab"
              aria-selected={isActive}
              aria-current={isActive ? 'page' : undefined}
              aria-label={`${tab.label}${showBadge ? ' (backup recommended)' : ''}`}
              className={`relative flex flex-col items-center gap-0.5 py-1 px-3 transition-all duration-200 ${
                isActive ? 'text-amber' : 'text-gray-500 active:text-gray-300'
              }`}
            >
              {tab.icon}
              <span className="text-[10px] font-medium tracking-wide">{tab.label}</span>
              {showBadge && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 right-2 w-2 h-2 rounded-full bg-amber animate-pulse"
                />
              )}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
