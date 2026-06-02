import React from 'react'

const PHASE_LABELS = {
  1: 'Phase 1 — Downregulate',
  2: 'Phase 2 — Rebuild',
  3: 'Phase 3 — Consolidate',
}

export default function PhaseBadge({ phase, weeks }) {
  return (
    <div className="inline-flex items-center gap-2 bg-amber/10 border border-amber/20 rounded-full px-4 py-1.5">
      <div className="w-2 h-2 rounded-full bg-amber" />
      <span className="text-xs font-medium text-amber tracking-wide">
        {PHASE_LABELS[phase] || PHASE_LABELS[1]}
      </span>
      {weeks > 0 && (
        <span className="text-xs text-amber/60">Week {weeks}</span>
      )}
    </div>
  )
}
