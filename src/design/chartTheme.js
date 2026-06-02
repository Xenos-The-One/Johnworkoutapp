// src/design/chartTheme.js
//
// Shared recharts theming. Centralises axis colors, gridline style, and
// the tooltip wrapper so every chart in Progress reads as one family
// instead of recharts defaults.

import React from 'react'

export const chartColors = {
  axis:      '#525252',
  gridline:  'rgba(255,255,255,0.05)',
  primary:   '#d4a853', // amber
  success:   '#22c55e',
  danger:    '#ef4444',
  info:      '#6366f1',
}

export const axisTickProps = {
  tick: { fontSize: 10, fill: chartColors.axis },
  axisLine: false,
  tickLine: false,
}

export const gridProps = {
  stroke: chartColors.gridline,
  strokeDasharray: '3 3',
  vertical: false,
}

export const lineProps = {
  strokeWidth: 2,
  dot: false,
  isAnimationActive: false,
}

// Drop-in tooltip wrapper matching the Card primitive: rounded, dark
// surface, amber accent on the active series value.
export const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-charcoal-700 border border-charcoal-500 rounded-lg px-3 py-2 text-xs shadow-lg">
      {label != null && <p className="text-gray-400 mb-1">{label}</p>}
      {payload.map((p, i) => (
        <p key={i} className="font-medium" style={{ color: p.color || chartColors.primary }}>
          {p.name}: <span className="text-gray-100">{p.value}</span>
        </p>
      ))}
    </div>
  )
}
