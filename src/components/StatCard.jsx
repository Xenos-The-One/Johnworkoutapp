import React from 'react'

export default function StatCard({ label, value, sublabel, highlight }) {
  return (
    <div className={`bg-charcoal-700 rounded-2xl p-4 ${highlight ? 'ring-1 ring-amber/30' : ''}`}>
      <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">{label}</p>
      <p className={`text-2xl font-heading font-bold ${highlight ? 'text-amber' : 'text-gray-100'}`}>{value}</p>
      {sublabel && <p className="text-xs text-gray-500 mt-1">{sublabel}</p>}
    </div>
  )
}
