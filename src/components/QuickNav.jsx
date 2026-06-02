// Sticky quick-nav chip strip used by Today and Progress.
// `sections` shape: [{ id, icon, label, done?, total? }]
// `done` / `total` are optional — chips with total === 0 (or omitted) just
// show as a label without progress fraction. Tap dispatches `onOpen(id)`,
// which the caller wires to scroll-to-section.
export default function QuickNav({ sections, openId, onOpen }) {
  return (
    <div className="-mx-4 px-4 overflow-x-auto no-scrollbar" role="navigation" aria-label="Section quick-nav">
      <div className="flex gap-2 pb-1">
        {sections.map(s => {
          const hasProgress = (s.total || 0) > 0
          const complete = hasProgress && Math.abs((s.done || 0) - s.total) < 0.01
          const doneDisplay = Number.isInteger(s.done) ? s.done : Math.round((s.done || 0) * 10) / 10
          const active = openId === s.id
          return (
            <button
              key={s.id}
              onClick={() => onOpen(s.id)}
              aria-label={`Jump to ${s.label}${hasProgress ? ` (${doneDisplay} of ${s.total})` : ''}`}
              aria-current={active ? 'true' : undefined}
              className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition-all duration-150"
              style={{
                transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)',
                background: active
                  ? 'rgba(245, 166, 35, 0.15)'
                  : complete
                    ? 'rgba(34, 197, 94, 0.08)'
                    : 'rgba(255, 255, 255, 0.03)',
                borderColor: active
                  ? 'rgba(245, 166, 35, 0.5)'
                  : complete
                    ? 'rgba(34, 197, 94, 0.3)'
                    : 'rgba(255, 255, 255, 0.06)',
                color: active ? '#fbbf24' : complete ? '#4ade80' : '#d1d5db',
              }}
            >
              <span>{s.icon}</span>
              <span>{s.label}</span>
              {hasProgress && (
                <span className={`tabular-nums ${complete ? 'text-green-400' : 'text-gray-400'}`}>
                  {complete ? '✓' : `${doneDisplay}/${s.total}`}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
