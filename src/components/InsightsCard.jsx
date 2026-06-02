import React, { useState } from 'react'

// ──────────────────────────────────────────────────────────────
// InsightsCard
// Renders the output of `generateInsights()` as a tabbed
// Day / Week / Month narrative with a recommendations list below.
// Feels AI-ish without actually calling a model — all rules-based.
// ──────────────────────────────────────────────────────────────

const TABS = [
  { id: 'day', label: 'Day' },
  { id: 'week', label: 'Week' },
  { id: 'month', label: 'Month' },
]

const PRIORITY_STYLES = {
  1: 'border-red-500/40 bg-red-500/10 text-red-200',
  2: 'border-amber/40 bg-amber/10 text-amber',
  3: 'border-blue-500/30 bg-blue-500/10 text-blue-200',
  4: 'border-green-500/30 bg-green-500/10 text-green-200',
  5: 'border-charcoal-500 bg-charcoal-700/60 text-gray-300',
}

export default function InsightsCard({ insights }) {
  const [tab, setTab] = useState('week')
  if (!insights) return null

  const lines = insights[tab] || []

  return (
    <section className="bg-charcoal-800 rounded-2xl p-4 space-y-4 border border-amber/10">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-amber/15 flex items-center justify-center">
            <svg viewBox="0 0 24 24" fill="none" stroke="rgb(var(--accent-rgb))" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
              <path d="M12 2a7 7 0 0 0-4 12.74V17a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-2.26A7 7 0 0 0 12 2z" />
              <path d="M9 21h6" />
              <path d="M10 17v4" />
              <path d="M14 17v4" />
            </svg>
          </div>
          <div>
            <h3 className="font-heading text-base font-semibold text-gray-100">Insights</h3>
            <p className="text-[10px] text-gray-500 -mt-0.5">Personalized analysis from your data</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1.5 bg-charcoal-900/60 rounded-xl p-1">
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all ${
              tab === t.id
                ? 'bg-amber text-charcoal-900'
                : 'text-gray-400 active:text-gray-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Narrative lines */}
      <div className="space-y-2">
        {lines.length === 0 ? (
          <p className="text-xs text-gray-500 italic">No insights yet — log a few days and check back.</p>
        ) : (
          lines.map((line, i) => (
            <div
              key={i}
              className="flex items-start gap-2.5 bg-charcoal-700/50 rounded-xl px-3 py-2.5"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-amber mt-2 flex-shrink-0" />
              <p className="text-[13px] leading-relaxed text-gray-200">{line}</p>
            </div>
          ))
        )}
      </div>

      {/* Recommendations */}
      {insights.recommendations && insights.recommendations.length > 0 && (
        <div className="space-y-2 pt-1">
          <div className="flex items-center gap-2">
            <svg viewBox="0 0 24 24" fill="none" stroke="rgb(var(--accent-rgb))" strokeWidth="2" className="w-3.5 h-3.5">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
            </svg>
            <p className="text-[10px] uppercase tracking-widest text-amber/80 font-semibold">Focus on this</p>
          </div>
          <div className="space-y-2">
            {insights.recommendations.map((rec, i) => (
              <div
                key={i}
                className={`rounded-xl px-3 py-2.5 border flex items-start gap-2.5 ${PRIORITY_STYLES[rec.priority] || PRIORITY_STYLES[5]}`}
              >
                <span className="text-base leading-none mt-0.5">{rec.icon || '•'}</span>
                <p className="text-[12px] leading-relaxed flex-1">{rec.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <p className="text-[9px] text-gray-600 text-center uppercase tracking-wider">
        Generated locally · No data leaves your device
      </p>
    </section>
  )
}
