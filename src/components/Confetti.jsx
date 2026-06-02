import React, { useMemo } from 'react'

const COLORS = ['#d4a853', '#8bb96a', '#6366f1', '#f472b6', '#22c55e', '#f87171', '#fcd34d', '#60a5fa']

// Renders N colored pieces that fall + drift + spin to 110vh.
// Re-mounts on key change via the `trigger` prop — when trigger increments,
// React tears down and rebuilds, re-running all the CSS animations.
export default function Confetti({ trigger = 0, pieceCount = 60 }) {
  const pieces = useMemo(() => {
    return Array.from({ length: pieceCount }, (_, i) => {
      const startX = (Math.random() * 100) + 'vw'
      const driftX = (Math.random() * 240 - 120) + 'px'
      const rot = (Math.random() * 720 + 360) * (Math.random() < 0.5 ? -1 : 1) + 'deg'
      const dur = (1.8 + Math.random() * 1.6) + 's'
      const delay = (Math.random() * 0.25) + 's'
      const color = COLORS[i % COLORS.length]
      const w = 6 + Math.random() * 8
      const h = 10 + Math.random() * 8
      const shape = Math.random() < 0.3 ? '50%' : '2px'
      return {
        id: i,
        style: {
          left: startX,
          top: '-20px',
          width: `${w}px`,
          height: `${h}px`,
          backgroundColor: color,
          borderRadius: shape,
          animationDelay: delay,
          ['--cx']: '0px',
          ['--cdx']: driftX,
          ['--crot']: rot,
          ['--cdur']: dur,
        },
      }
    })
    // trigger is part of the dep list so a new burst gets fresh randomness
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trigger, pieceCount])

  if (!trigger) return null

  return (
    <div
      key={trigger}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden"
      style={{ zIndex: 9998 }}
    >
      {pieces.map(p => (
        <span key={p.id} className="confetti-piece" style={p.style} />
      ))}
    </div>
  )
}
